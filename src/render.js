// Turns an Idiolect document (schema/idiolect.schema.json) into a VOICE.md, and a VOICE.md back
// into an Idiolect document.
import { vocabulary } from "./check.js";
import { parse, VERSION } from "./parse.js";

export const SECTION_FOR = {
  EmailMessage: "Email",
  Message: "Chat",
  SocialMediaPosting: "Posts",
  BlogPosting: "Blog posts",
  DiscussionForumPosting: "Forum posts",
  Comment: "Comments",
  Article: "Articles",
  NewsArticle: "News and press",
  Report: "Reports",
  ScholarlyArticle: "Papers",
  Review: "Reviews",
  Recipe: "Recipes",
  HowTo: "Guides",
  Book: "Books",
  Chapter: "Chapters",
  Thesis: "Theses",
  Legislation: "Legal texts",
};
const WRITING_FOR = Object.fromEntries(Object.entries(SECTION_FOR).map(([k, v]) => [v.toLowerCase(), k]));
const KIND_NAME = /^[A-Z][A-Za-z]+$/;
const SECTIONS = new Set(["summary", "scope", "everywhere", "marks", "words", "never", "examples", "terms"]);

const FACET_WORDS = {
  contact: { close: "to people I know well", occasional: "to people I deal with now and then", distant: "to people I rarely deal with" },
  power: { up: "to someone senior", across: "to a peer", down: "to someone junior" },
  reach: { one: "to one reader", many: "to many readers" },
  exchange: { live: "in a reply or chat", standalone: "starting a conversation" },
  visibility: { private: "in private", public: "in public" },
  planning: { spontaneous: "dashed off", planned: "planned and revised" },
  purpose: {
    narrative: "telling a story",
    informational_description: "explaining",
    opinion: "giving an opinion",
    how_to: "giving instructions",
    informational_persuasion: "persuading",
    lyrical: "lyrical writing",
  },
};
const FACET_ORDER = ["exchange", "contact", "reach", "purpose", "power", "visibility", "planning"];
const STRENGTH_ORDER = { always: 0, never: 1, usually: 2, sometimes: 3 };
const FAMILY = Object.fromEntries(vocabulary.dimensions.map((d) => [d.id, d.family]));
const SUMMARY_LIMIT = 1500;

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** The ### heading for a line's situation, beyond its kind of writing. Empty when it has none. */
export function situationHeading(where = {}) {
  const parts = [];
  if (where.when) {
    const w = where.when.trim().replace(/[.:]$/, "");
    parts.push(/^(when|in|on|to|for|with|after|before|during|if)\b/i.test(w) ? w.replace(/^\w/, (c) => c.toLowerCase()) : `for ${w}`);
  }
  // A heading names the occasion, or at most the two facets that matter most: a reader needs a
  // place to look, not the full situation. The Idiolect document keeps every facet.
  const facets = [];
  for (const f of FACET_ORDER) {
    const v = where[f];
    if (v == null) continue;
    for (const one of Array.isArray(v) ? v : [v]) {
      const word = FACET_WORDS[f]?.[one];
      if (word) facets.push(word);
    }
  }
  if (where.languages?.length) facets.push(`in ${where.languages.join(" or ")}`);
  if (parts.length) {
    if (where.exchange && !/repl|thread|chat/i.test(parts[0])) parts.push(FACET_WORDS.exchange[where.exchange]);
  } else parts.push(...facets.slice(0, 2));
  return cap(parts.join(", "));
}

function lineOf(s, { tags }) {
  const word = cap(s.strength);
  let text = s.text.trim();
  if (!/[.!?:)"”'’]$/.test(text)) text += ".";
  let out = `- **${word}** ${text}`;
  if (s.said) out += " (said)";
  // A closed value is data, not a label: it is kept even where labels are left out (the Summary).
  if (s.dimension && s.dimension !== "rule" && (tags || s.value)) out += ` {${s.dimension}${s.value ? `=${s.value}` : ""}}`;
  return out;
}

function sortLines(list) {
  return [...list].sort(
    (a, b) => STRENGTH_ORDER[a.strength] - STRENGTH_ORDER[b.strength] || Number(Boolean(b.said)) - Number(Boolean(a.said)),
  );
}

function home(s) {
  const w = s.where ?? {};
  if (w.writing) return SECTION_FOR[w.writing] ?? w.writing;
  const situated = Object.keys(w).some((k) => k !== "writing");
  if (situated) return "Everywhere";
  if (s.strength === "never") return "Never";
  const family = FAMILY[s.dimension];
  if (family === "marks") return "Marks";
  if (family === "words") return "Words";
  return "Everywhere";
}

function dedupe(statements) {
  const seen = new Set();
  return statements.filter((s) => {
    const key = [s.strength, home(s), situationHeading(s.where), s.text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()].join("|");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// Preserve authored Markdown, including subheadings, without inferring scope
// from natural language. Only the canonical list form has structured entries.
function readBoundaries(source, parsed, doc) {
  if (parsed.title) doc.title = parsed.title;
  if (parsed.use) doc.use = parsed.use;
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  for (const [index, section] of parsed.sections.entries()) {
    const key = section.heading.toLowerCase();
    if (key !== "scope" && key !== "terms") continue;
    const end = parsed.sections[index + 1]?.line ?? lines.length + 1;
    const body = lines.slice(section.line, end - 1).join("\n").trim();
    if (!body) continue;
    if (key === "terms") {
      doc.termsText = [doc.termsText, body].filter(Boolean).join("\n\n");
      continue;
    }
    const scope = (doc.scope ??= {});
    const rest = body.split("\n");
    let count = 0;
    for (const line of rest) {
      const entry = line.match(/^- (Covers|Not for): (.+)$/);
      if (!entry) break;
      const field = entry[1] === "Covers" ? "covers" : "excludes";
      (scope[field] ??= []).push(entry[2]);
      count++;
    }
    const text = rest.slice(count).join("\n").trim();
    if (text) scope.text = [scope.text, text].filter(Boolean).join("\n\n");
  }
}

/** Renders an Idiolect document as VOICE.md text. */
export function render(doc, { tags = true } = {}) {
  const statements = dedupe(doc.statements ?? []);
  const out = [];
  const fm = [`voice: ${doc.idiolect ?? VERSION}`];
  if (doc.kind) fm.push(`kind: ${doc.kind}`);
  if (doc.name) fm.push(`name: ${JSON.stringify(doc.name)}`);
  if (doc.languages?.length) fm.push(`languages: [${doc.languages.join(", ")}]`);
  if (doc.updated) fm.push(`updated: ${doc.updated}`);
  if (doc.source) fm.push(`source: ${doc.source}`);
  if (doc.refresh) fm.push(`refresh: ${doc.refresh}`);
  if (doc.edit) fm.push(`edit: ${doc.edit}`);
  if (doc.terms) fm.push(`terms: ${doc.terms}`);
  for (const [k, v] of Object.entries(doc)) {
    if (k.startsWith("x-")) fm.push(`${k}: ${typeof v === "object" ? JSON.stringify(v) : v}`);
  }
  out.push("---", ...fm, "---", "");

  const team = doc.kind === "team";
  const title = team ? (doc.name ?? "Team") : (doc.name ? `${doc.name}'s` : "My");
  out.push(`# ${doc.title || `${title} voice`}`, "");
  if (doc.use) out.push(doc.use, "");
  else if (!doc.title) {
    const who = doc.name ?? (team ? "this team" : "this person");
    out.push(`Use this only when writing on behalf of ${who} within the stated scope.`, "");
  }

  const summary = sortLines(statements.filter((s) => !s.where || Object.keys(s.where).length === 0))
    .filter((s) => s.strength === "always" || s.strength === "never")
    .sort((a, b) => Number(Boolean(b.said)) - Number(Boolean(a.said)));
  const picked = [];
  let size = 0;
  for (const s of summary) {
    const l = lineOf(s, { tags: false });
    if (size + l.length + 1 > SUMMARY_LIMIT) continue;
    picked.push({ line: l, statement: s });
    size += l.length + 1;
  }
  if (picked.length) out.push("## Summary", "", ...picked.map((p) => p.line), "");
  // Lines in the Summary are not repeated below it: an agent that loads the file reads both.
  const inSummary = new Set(picked.map((p) => p.statement));

  if (doc.scope?.text || doc.scope?.covers?.length || doc.scope?.excludes?.length) {
    out.push("## Scope", "");
    for (const entry of doc.scope.covers ?? []) out.push(`- Covers: ${entry}`);
    for (const entry of doc.scope.excludes ?? []) out.push(`- Not for: ${entry}`);
    if (doc.scope.text) out.push(doc.scope.text);
    out.push("");
  }

  const groups = new Map();
  for (const s of statements) {
    if (inSummary.has(s)) continue;
    const h = home(s);
    if (!groups.has(h)) groups.set(h, []);
    groups.get(h).push(s);
  }
  const kinds = Object.values(SECTION_FOR);
  const order = [
    "Everywhere",
    ...kinds.filter((k) => groups.has(k)),
    ...[...groups.keys()].filter((k) => !kinds.includes(k) && !["Everywhere", "Marks", "Words", "Never"].includes(k)),
    "Marks",
    "Words",
    "Never",
  ];
  for (const name of order) {
    const list = groups.get(name);
    if (!list?.length) continue;
    out.push(`## ${name}`, "");
    const bySub = new Map();
    for (const s of list) {
      const sub = situationHeading(s.where);
      if (!bySub.has(sub)) bySub.set(sub, []);
      bySub.get(sub).push(s);
    }
    const plain = bySub.get("") ?? [];
    for (const s of sortLines(plain)) out.push(lineOf(s, { tags }));
    if (plain.length) out.push("");
    for (const [sub, subList] of bySub) {
      if (!sub) continue;
      out.push(`### ${sub}`, "");
      for (const s of sortLines(subList)) out.push(lineOf(s, { tags }));
      out.push("");
    }
  }

  if (doc.examples?.length) {
    out.push("## Examples", "");
    for (const e of doc.examples) {
      out.push(`### ${e.heading ?? (cap([e.where?.writing && SECTION_FOR[e.where.writing], situationHeading(e.where)].filter(Boolean).join(", ")) || "Example")}`, "", e.text.trim(), "");
    }
  }
  if (doc.termsText) out.push("## Terms", "", doc.termsText, "");
  return `${out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd()}\n`;
}

/** Reads a VOICE.md into an Idiolect document, so hand-written files can be exchanged too. */
export function toIdiolect(source) {
  const p = parse(source);
  const fm = p.frontMatter ?? {};
  const doc = { idiolect: String(fm.voice ?? "0.1") };
  for (const k of ["kind", "name", "languages", "updated", "source", "refresh", "edit", "terms"]) if (fm[k] != null) doc[k] = fm[k];
  for (const [k, v] of Object.entries(fm)) if (k.startsWith("x-")) doc[k] = v;
  readBoundaries(source, p, doc);
  doc.statements = [];
  const examples = [];
  for (const s of p.sections) {
    const key = s.heading.toLowerCase();
    if (["scope", "terms"].includes(key) || key.startsWith("x-")) continue;
    if (key === "examples") {
      for (const sub of s.subsections) examples.push({ heading: sub.heading, text: sub.text.trim() });
      continue;
    }
    // A listed kind (## Email), or any other one-word heading naming a kind (## TechArticle).
    const writing = WRITING_FOR[key] ?? (KIND_NAME.test(s.heading) && !SECTIONS.has(key) ? s.heading : undefined);
    for (const container of [s, ...s.subsections]) {
      const where = {};
      if (writing) where.writing = writing;
      else if (!["summary", "everywhere", "marks", "words", "never"].includes(key)) where.when = s.heading;
      if (container !== s) where.when = where.when ? `${where.when}: ${container.heading}` : container.heading;
      for (const l of container.lines) {
        const st = { strength: l.strength, text: l.text };
        if (l.said) st.said = true;
        if (l.dimension) st.dimension = l.dimension;
        if (l.value) st.value = l.value;
        if (Object.keys(where).length) st.where = { ...where };
        doc.statements.push(st);
      }
    }
  }
  // Summary lines are often repeated below in hand-written files; keep one of each.
  const seen = new Set();
  doc.statements = doc.statements.filter((st) => {
    const key = JSON.stringify([st.strength, st.text.toLowerCase(), st.where ?? {}]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (examples.length) doc.examples = examples;
  return doc;
}
