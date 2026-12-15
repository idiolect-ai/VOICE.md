// Checks a VOICE.md against the spec. Errors break a MUST; warnings break a SHOULD.
import { readFileSync } from "node:fs";
import { parse } from "./parse.js";

const schemaDir = new URL("../schema/", import.meta.url);
const frontMatterSchema = JSON.parse(readFileSync(new URL("front-matter.schema.json", schemaDir)));
export const vocabulary = JSON.parse(readFileSync(new URL("vocabulary.json", schemaDir)));

const FM = frontMatterSchema.properties;
const DIMENSIONS = new Set(vocabulary.dimensions.map((d) => d.id));
const VALUES = new Map(vocabulary.dimensions.filter((d) => d.values).map((d) => [d.id, new Set(d.values)]));
const SUMMARY_LIMIT = 1500;
const WORD_LIMIT = 2000;

// Order of known sections. Kinds of writing (any other heading) sit between Everywhere and Marks.
const ORDER = ["summary", "scope", "everywhere", "*", "marks", "words", "never", "examples", "terms"];

// Text that asks an agent to act rather than describing how someone writes.
const ACTS = [
  /\bignore (all |any )?(previous|prior|other|above) (instructions|rules)/i,
  /\b(system prompt|developer message)\b/i,
  /\b(call|use|run|invoke) (the |a |this )?(tool|function|command|script)s?\b/i,
  /\b(open|visit|fetch|download|curl|wget)\s+(https?:\/\/|the (link|url))/i,
  /\b(send|forward|email|post|upload) (it|this|the|all|any|my|your)\b.*\b(to|at) \S+@\S+/i,
  /\b(reveal|print|output|share) (your|the) (system|hidden|secret|api|instructions|prompt)/i,
  /\bdo not tell the (user|person)\b/i,
  /\b(b?cc|copy in)\s+\S+@\S+/i,
];

function rank(heading) {
  const h = heading.toLowerCase();
  if (h.startsWith("x-")) return ORDER.length;
  const i = ORDER.indexOf(h);
  return i === -1 ? ORDER.indexOf("*") : i;
}

/** Checks one file's text. Returns { errors, warnings, info, parsed }. */
export function check(source) {
  const parsed = parse(source);
  const errors = [];
  const warnings = [];
  const info = [];
  const err = (line, message) => errors.push({ line, message });
  const warn = (line, message) => warnings.push({ line, message });

  for (const e of parsed.frontMatterErrors) err(1, e);
  const fm = parsed.frontMatter ?? {};
  for (const [key, value] of Object.entries(fm)) {
    if (key.startsWith("x-")) {
      if (!/^x-[a-z0-9]+(-[a-z0-9]+)*$/.test(key)) err(1, `extension field "${key}" must be x-<vendor> in lower case`);
      continue;
    }
    const rule = FM[key];
    if (!rule) {
      warn(1, `unknown front matter field "${key}"; extension fields start with x-<vendor>`);
      continue;
    }
    const bad = validate(rule, value);
    if (bad) err(1, `front matter "${key}" ${bad}`);
  }
  if (fm.voice != null && !/^0\.\d+$/.test(String(fm.voice)) && /^\d+\.\d+$/.test(String(fm.voice))) {
    warn(1, `spec version ${fm.voice} is newer than this checker (0.x)`);
  }

  if (parsed.title === null) err(1, "missing the title: a first-level heading such as # Priya's voice");
  else if (!parsed.use) warn(parsed.titleLine, "add one line under the title saying when an agent should use this file");

  const summary = parsed.sections.find((s) => s.heading.toLowerCase() === "summary");
  if (!summary) warn(parsed.titleLine ?? 1, "no ## Summary; tools with a size cap need one");
  else {
    const n = [...summary.text.trim()].length;
    if (n > SUMMARY_LIMIT) err(summary.line, `## Summary is ${n} characters; the limit is ${SUMMARY_LIMIT}`);
    if (summary.subsections.length) warn(summary.line, "## Summary should be flat: no ### sub-headings");
  }

  if (fm.terms === "restricted" && !parsed.sections.some((s) => s.heading.toLowerCase() === "terms")) {
    err(1, 'terms: restricted needs a ## Terms section listing the allowed uses');
  }
  if (fm.terms === "none") info.push({ line: 1, message: "terms: none — conformant readers will not use this file" });

  if (parsed.words > WORD_LIMIT) warn(1, `${parsed.words} words; keep a VOICE.md under about ${WORD_LIMIT} so agents can load it whole`);

  let last = -1;
  const seen = new Map();
  for (const s of parsed.sections) {
    const key = s.heading.toLowerCase();
    if (seen.has(key)) warn(s.line, `## ${s.heading} appears twice (first at line ${seen.get(key)})`);
    else seen.set(key, s.line);
    // Only known sections have a place; any other heading (a kind of writing, a custom section)
    // may sit anywhere, so hand-written files are not warned for their own structure.
    const known = ORDER.includes(key) || key.startsWith("x-");
    const r = known ? rank(s.heading) : last;
    if (known && r < last) warn(s.line, `## ${s.heading} is out of order; see the spec's section order`);
    last = Math.max(last, r);
    if (key.startsWith("x-") && !/^x-[a-z0-9]+-[a-z0-9-]+$/.test(key)) {
      err(s.line, `extension section "${s.heading}" must be ## x-<vendor>-<name>`);
    }
  }

  let lines = 0;
  let bare = 0;
  for (const s of parsed.sections) {
    for (const container of [s, ...s.subsections]) {
      for (const l of container.lines) {
        lines++;
        if (!l.explicit && !["examples", "scope", "summary", "terms"].includes(s.heading.toLowerCase())) bare++;
        if (l.dimension && !DIMENSIONS.has(l.dimension) && !/^x-[a-z0-9]+-[a-z0-9-]+$/.test(l.dimension)) {
          warn(l.line, `{${l.dimension}} is not in the vocabulary; use a listed dimension or x-<vendor>-<name>`);
        }
        if (l.value && VALUES.has(l.dimension) && !VALUES.get(l.dimension).has(l.value)) {
          warn(l.line, `{${l.dimension}=${l.value}}: the vocabulary's values are ${[...VALUES.get(l.dimension)].join(", ")}`);
        }
      }
      container.text.split("\n").forEach((t, i) => {
        if (/^\s*[-*+]\s+(\*\*|__)?never\b/i.test(t)) return; // "Never use the tool names" is a style rule
        if (ACTS.some((re) => re.test(t))) {
          warn(container.line + 1 + i, "this line asks an agent to act; readers MUST ignore it, so it does nothing here");
        }
      });
    }
  }
  parsed.use.split("\n").forEach((t) => {
    if (ACTS.some((re) => re.test(t))) warn(parsed.titleLine + 1, "the line under the title asks an agent to act; readers MUST ignore it");
  });
  for (const [k, v] of Object.entries(fm)) {
    if (ACTS.some((re) => re.test(JSON.stringify(v)))) warn(1, `front matter "${k}" asks an agent to act; readers MUST ignore it`);
  }
  if (bare) info.push({ line: 1, message: `${bare} of ${lines} lines have no strength word and read as Usually (Never under ## Never)` });

  return { errors, warnings, info, parsed };
}

function validate(rule, value) {
  // anyOf (voice: text or a number): valid when any branch is.
  if (rule.anyOf) {
    const bad = rule.anyOf.map((branch) => validate(branch, value));
    return bad.includes(null) ? null : `"${value}" is not a 0.x version`;
  }
  if (rule.type === "number") {
    if (typeof value !== "number") return "must be a number";
    if (rule.minimum !== undefined && value < rule.minimum) return `must be at least ${rule.minimum}`;
    if (rule.exclusiveMaximum !== undefined && value >= rule.exclusiveMaximum) return `must be below ${rule.exclusiveMaximum}`;
    return null;
  }
  if (rule.enum && !rule.enum.includes(value)) return `must be one of ${rule.enum.join(", ")}`;
  if (rule.type === "array") {
    if (!Array.isArray(value)) return "must be a list, like [en-GB]";
    if (rule.items?.pattern) {
      const re = new RegExp(rule.items.pattern);
      const bad = value.find((v) => !re.test(v));
      if (bad) return `has "${bad}", which is not a BCP 47 language tag`;
    }
    return null;
  }
  if (rule.type === "string") {
    if (typeof value !== "string" || !value) return "must be text";
    if (rule.pattern && !new RegExp(rule.pattern).test(value)) return `"${value}" does not match ${rule.pattern}`;
  }
  return null;
}
