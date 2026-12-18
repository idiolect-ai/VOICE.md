// Shortens a VOICE.md to fit a host's size cap, keeping the lines that matter most.
import { parse } from "./parse.js";

// Order to keep sections in when space runs out. Kinds of writing and other sections come next,
// in file order; examples and terms go last.
const KEEP_FIRST = ["summary", "never", "everywhere", "marks", "words"];
const KEEP_LAST = ["examples"];
// Within a section: rules the person stated, then rules, then tendencies, then other text.
const LINE_RANK = { said: 0, always: 1, never: 1, usually: 2, prefer: 2, sometimes: 3, text: 4 };

function sectionRank(heading, index) {
  const h = heading.toLowerCase();
  const first = KEEP_FIRST.indexOf(h);
  if (first !== -1) return first;
  const last = KEEP_LAST.indexOf(h);
  if (last !== -1) return 1000 + last;
  return 100 + index;
}

/**
 * Splits a block of raw lines into units that are kept or dropped whole: one list item (with
 * its indented continuation lines), one paragraph, or one fenced code block.
 */
function unitsOf(rawLines, firstLine, heading) {
  const units = [];
  let i = 0;
  while (i < rawLines.length) {
    const raw = rawLines[i];
    if (!raw.trim()) {
      i++;
      continue;
    }
    const start = i;
    const fence = raw.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      i++;
      while (i < rawLines.length && !rawLines[i].trimStart().startsWith(fence[1])) i++;
      i++;
    } else if (/^\s*[-*+]\s+/.test(raw)) {
      i++;
      while (i < rawLines.length && /^\s{2,}\S/.test(rawLines[i])) i++;
    } else {
      i++;
      while (i < rawLines.length && rawLines[i].trim() && !/^\s*[-*+]\s+/.test(rawLines[i]) && !/^\s*(`{3,}|~{3,})/.test(rawLines[i])) i++;
    }
    const lines = rawLines.slice(start, Math.min(i, rawLines.length));
    units.push({ line: firstLine + start, lines, rank: unitRank(lines[0], heading) });
  }
  return units;
}

// One passage, kept or dropped as a whole.
function wholeUnit(units) {
  if (units.length < 2) return units;
  return [{ line: units[0].line, rank: units[0].rank, lines: joinUnits(units).split("\n") }];
}

const isItem = (unit) => /^\s*[-*+]\s+/.test(unit.lines[0]);

/** List items sit on consecutive lines; paragraphs and code blocks get a blank line around them. */
function joinUnits(units) {
  return units
    .map((u, i) => (i === 0 ? "" : isItem(units[i - 1]) && isItem(u) ? "\n" : "\n\n") + u.lines.join("\n"))
    .join("");
}

function unitRank(first, heading) {
  const m = first.match(/^\s*[-*+]\s+(?:\*\*|__)?(Always|Usually|Sometimes|Never|Prefer)\b/i);
  if (!m) return /^\s*[-*+]\s+/.test(first) && heading === "never" ? LINE_RANK.never : LINE_RANK.text;
  if (/\(said\)\s*(\{[a-z0-9-]+\}\s*)?$/i.test(first)) return LINE_RANK.said;
  return LINE_RANK[m[1].toLowerCase()];
}

/**
 * Returns `{ text, fitted, chars, original }`. A file within `maxChars` comes back unchanged.
 * A longer one keeps its front matter, title, use line, scope and terms, then whole sections and
 * lines in priority order while they fit, written back in file order. Lengths count UTF-16 code
 * units. If the required context alone exceeds the cap, text is empty.
 */
export function fit(source, { maxChars = 4000 } = {}) {
  const text = source.replace(/\r\n?/g, "\n").replace(/^﻿/, "");
  if (text.length <= maxChars) return { text, fitted: false, chars: text.length, original: text.length };

  const doc = parse(text);
  const all = text.split("\n");
  const at = (n) => all[n - 1];
  const firstSection = doc.sections[0]?.line ?? all.length + 1;

  const head = all.slice(0, firstSection - 1).join("\n").trim();

  const blocks = [];
  // Scope and terms constrain the entire file. Keep them intact or omit the voice.
  doc.sections.forEach((s, index) => {
    const end = (doc.sections[index + 1]?.line ?? all.length + 1) - 1;
    const ownEnd = (s.subsections[0]?.line ?? end + 1) - 1;
    const heading = s.heading.toLowerCase();
    if (heading === "scope" || heading === "terms") {
      blocks.push({ required: all.slice(s.line - 1, end).join("\n").trimEnd() });
      return;
    }
    const section = {
      heading: at(s.line),
      rank: sectionRank(s.heading, index),
      units: unitsOf(all.slice(s.line, ownEnd), s.line + 1, heading),
      subs: s.subsections.map((sub, j) => {
        const subEnd = (s.subsections[j + 1]?.line ?? end + 1) - 1;
        const units = unitsOf(all.slice(sub.line, subEnd), sub.line + 1, heading);
        return { heading: at(sub.line), units: heading === "examples" ? wholeUnit(units) : units };
      }),
    };
    blocks.push(section);
  });

  const kept = new Set();
  const render = () => {
    const out = [head];
    for (const b of blocks) {
      if (b.required) {
        out.push(b.required);
        continue;
      }
      const own = b.units.filter((u) => kept.has(u));
      const subs = b.subs.filter((sub) => sub.units.some((u) => kept.has(u)));
      if (!own.length && !subs.length) continue;
      out.push(b.heading, joinUnits(own));
      for (const sub of subs) out.push(sub.heading, joinUnits(sub.units.filter((u) => kept.has(u))));
    }
    return `${out.filter(Boolean).join("\n\n")}\n`;
  };

  if (render().length > maxChars) {
    return { text: "", fitted: true, chars: 0, original: text.length };
  }
  const ordered = blocks.filter((block) => !block.required).sort((a, b) => a.rank - b.rank);
  for (const b of ordered) {
    const groups = [b.units, ...b.subs.map((sub) => sub.units)];
    const whole = groups.flat();
    whole.forEach((u) => kept.add(u));
    if (render().length <= maxChars) continue;
    whole.forEach((u) => kept.delete(u));
    for (const units of groups) {
      for (const u of [...units].sort((x, y) => x.rank - y.rank || x.line - y.line)) {
        kept.add(u);
        if (render().length > maxChars) kept.delete(u);
      }
    }
  }

  const result = render();
  return { text: result, fitted: true, chars: result.length, original: text.length };
}
