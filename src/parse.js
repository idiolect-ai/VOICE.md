// Reads a VOICE.md into front matter, title and sections. No dependencies.

export const STRENGTHS = ["always", "usually", "sometimes", "never"];

const LINE = /^\s*[-*+]\s+(?:\*\*|__)?(Always|Usually|Sometimes|Never|Prefer)(?:\*\*|__)?(?=[\s:.,]|$)[:\s]*(.*)$/i;
const BULLET = /^\s*[-*+]\s+(.*)$/;
const SAID = /\s*\(said\)\s*$/i;
// {dimension} or {dimension=value}: the value is one of the dimension's closed set.
const DIMENSION = /\s*\{([a-z][a-z0-9-]*)(?:=([^{}=]+))?\}\s*$/;

/** The spec version this library reads and writes. */
export const VERSION = "0.4";

/** Parses the small YAML subset front matter uses: `key: value`, `[a, b]`, `{k: v}`, comments. */
export function parseFrontMatter(block) {
  const data = {};
  const errors = [];
  block.split("\n").forEach((raw, i) => {
    const line = stripComment(raw).trimEnd();
    if (!line.trim()) return;
    const m = line.match(/^([A-Za-z][\w-]*)\s*:\s*(.*)$/);
    if (!m) {
      errors.push(`front matter line ${i + 2} is not "key: value": ${raw.trim()}`);
      return;
    }
    const value = parseValue(m[2].trim());
    // Spec fields are text (and languages a list of text) whatever YAML would resolve them to;
    // other fields, such as x- extensions, keep their YAML 1.2 core types.
    data[m[1]] = TEXT_FIELDS.has(m[1]) ? asText(value) : value;
  });
  return { data, errors };
}

const TEXT_FIELDS = new Set(["voice", "kind", "name", "languages", "updated", "source", "refresh", "edit", "terms"]);
const asText = (v) => (Array.isArray(v) ? v.map(asText) : v === null ? "" : String(v));

/** A plain scalar under the YAML 1.2 core schema: null, booleans, integers and floats; else text. */
function scalar(raw) {
  if (/^(null|Null|NULL|~)?$/.test(raw)) return null;
  if (/^(true|True|TRUE)$/.test(raw)) return true;
  if (/^(false|False|FALSE)$/.test(raw)) return false;
  if (/^[-+]?[0-9]+$/.test(raw)) return Number.parseInt(raw, 10);
  if (/^0o[0-7]+$/.test(raw)) return Number.parseInt(raw.slice(2), 8);
  if (/^0x[0-9a-fA-F]+$/.test(raw)) return Number.parseInt(raw.slice(2), 16);
  if (/^[-+]?(\.[0-9]+|[0-9]+(\.[0-9]*)?)([eE][-+]?[0-9]+)?$/.test(raw)) return Number.parseFloat(raw);
  if (/^[-+]?\.(inf|Inf|INF)$/.test(raw)) return raw.startsWith("-") ? -Infinity : Infinity;
  if (/^\.(nan|NaN|NAN)$/.test(raw)) return Number.NaN;
  return raw;
}

function stripComment(line) {
  let quote = null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (quote === '"' && c === "\\") i++;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === "#" && (i === 0 || /\s/.test(line[i - 1]))) return line.slice(0, i);
  }
  return line;
}

function parseValue(v) {
  if (v.startsWith("[") && v.endsWith("]")) {
    const inner = v.slice(1, -1).trim();
    return inner ? splitTop(inner).map((x) => parseValue(x.trim())) : [];
  }
  if (v.startsWith("{") && v.endsWith("}")) {
    const obj = {};
    for (const pair of splitTop(v.slice(1, -1))) {
      const k = pair.indexOf(":");
      if (k > 0) obj[pair.slice(0, k).trim()] = parseValue(pair.slice(k + 1).trim());
    }
    return obj;
  }
  const quoted = v.length >= 2 && (v[0] === '"' || v[0] === "'") && v.at(-1) === v[0];
  return quoted ? unquote(v) : scalar(v);
}

function splitTop(s) {
  const out = [];
  let depth = 0;
  let quote = null;
  let cur = "";
  for (const c of s) {
    if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") quote = c;
    else if (c === "[" || c === "{") depth++;
    else if (c === "]" || c === "}") depth--;
    else if (c === "," && depth === 0) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += c;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

function unquote(v) {
  if (v.startsWith('"')) {
    try {
      return JSON.parse(v);
    } catch {
      // Keep accepting legacy quoted strings outside the JSON subset.
    }
  }
  if (v.length >= 2 && (v[0] === '"' || v[0] === "'") && v.at(-1) === v[0]) return v.slice(1, -1);
  return v;
}

/** Reads one bullet line: its strength word, text, (said) marker and {dimension=value} tag. */
export function parseLine(raw) {
  const strong = raw.match(LINE);
  const bullet = raw.match(BULLET);
  if (!strong && !bullet) return null;
  let text = strong ? strong[2] : bullet[1];
  const explicit = Boolean(strong);
  // "Prefer", the word some hosts' profile files use, reads as Usually.
  const strength = strong ? strong[1].toLowerCase().replace("prefer", "usually") : "usually";
  if (strong && /^\s*[-*+]\s+(\*\*|__)/.test(raw) && !/^\s*[-*+]\s+(\*\*|__)\w+(\*\*|__)/.test(raw)) {
    text = text.replace(/\*\*|__/, ""); // **Never use** x: the bold runs past the strength word
  }
  let dimension = null;
  let value = null;
  let said = false;
  // (said) and {dimension} sit at the end, in either order.
  for (let i = 0; i < 2; i++) {
    const d = text.match(DIMENSION);
    if (d && !dimension) {
      dimension = d[1];
      value = d[2]?.trim() || null;
      text = text.replace(DIMENSION, "");
    }
    if (SAID.test(text)) {
      said = true;
      text = text.replace(SAID, "");
    }
  }
  text = text.trim();
  const line = { strength, explicit, text, said, dimension };
  if (value) line.value = value;
  return line;
}

/**
 * Parses a whole file. Returns front matter, the title, the use line, and sections with their
 * sub-sections. Fenced code blocks are kept as text, never read as headings or lines.
 */
export function parse(source) {
  const text = source.replace(/\r\n?/g, "\n").replace(/^﻿/, "");
  const result = {
    frontMatter: null,
    frontMatterErrors: [],
    title: null,
    titleLine: null,
    use: "",
    sections: [],
    words: countWords(text),
  };
  let body = text;
  let offset = 0;
  if (text.startsWith("---\n")) {
    const end = text.indexOf("\n---", 4);
    if (end === -1) {
      result.frontMatterErrors.push("front matter starts with --- but never closes");
    } else {
      const fm = parseFrontMatter(text.slice(4, end));
      result.frontMatter = fm.data;
      result.frontMatterErrors = fm.errors;
      const after = text.indexOf("\n", end + 4);
      body = after === -1 ? "" : text.slice(after + 1);
      offset = text.slice(0, text.length - body.length).split("\n").length - 1;
    }
  }
  let section = null;
  let sub = null;
  let fenced = false;
  body.split("\n").forEach((raw, i) => {
    const lineNo = offset + i + 1;
    const fence = raw.match(/^\s*(`{3,}|~{3,})/);
    if (fence && (!fenced || fence[1][0] === fenced[0] && fence[1].length >= fenced.length)) fenced = fenced ? false : fence[1];
    const h = !fenced && raw.match(/^(#{1,3})\s+(.+?)\s*#*\s*$/);
    if (h && h[1].length === 1 && result.title === null) {
      result.title = h[2];
      result.titleLine = lineNo;
      return;
    }
    if (h && h[1].length === 2) {
      section = { heading: h[2], line: lineNo, text: "", lines: [], subsections: [] };
      sub = null;
      result.sections.push(section);
      return;
    }
    if (h && h[1].length === 3 && section) {
      sub = { heading: h[2], line: lineNo, text: "", lines: [] };
      section.subsections.push(sub);
      return;
    }
    const target = sub ?? section;
    if (!target) {
      if (result.title !== null) result.use += `${raw}\n`;
      return;
    }
    target.text += `${raw}\n`;
    if (!fenced) {
      const parsed = parseLine(raw);
      if (parsed) {
        // A bare line under ## Never means Never, not Usually.
        if (!parsed.explicit && section.heading.toLowerCase() === "never") parsed.strength = "never";
        target.lines.push({ ...parsed, line: lineNo });
      }
    }
  });
  result.use = result.use.trim();
  return result;
}

export function countWords(text) {
  return (text.match(/\S+/g) ?? []).length;
}

/** The text of `## Summary`, for slots with a size cap. */
export function summaryOf(parsed) {
  const s = parsed.sections.find((x) => x.heading.toLowerCase() === "summary");
  return s ? s.text.trim() : null;
}
