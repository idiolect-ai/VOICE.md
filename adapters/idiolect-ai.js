// Maps an Idiolect AI Writing Profile export (its profile statements) to an Idiolect document.
// Other tools can write an adapter like this one: the output is all the spec needs.

const DIMENSION = {
  told_rule: "rule",
  mark_rate: "mark-rate",
  pet_word: "pet-word",
  own_term: "own-term",
  avoided_word: "avoided-word",
};
const KEEP_WHERE = ["exchange", "planning", "reach", "visibility", "power", "contact", "purpose", "languages", "when"];
const LEAD = /^(always|usually|often|sometimes|never)\s+/i;
const NEGATIVE = /^(do not|don't|never|avoid|no)\s+/i;
const PROPER = /^(I|I'm|Idiolect|UK|US|British|American|PS|P\.S\.)\b/;

function lowerFirst(text) {
  if (PROPER.test(text) || /^["“'‘(]/.test(text)) return text;
  const word = text.split(/\s/)[0];
  if (word.length > 1 && word === word.toUpperCase()) return text;
  return text[0].toLowerCase() + text.slice(1);
}

/** Reads one statement's strength and text, so the strength word is never said twice. */
export function strengthAndText(row) {
  let text = (row.what ?? "").trim();
  let strength = row.part === "never" ? "never" : (row.form ?? "usually");
  const lead = text.match(LEAD);
  if (lead) {
    const w = lead[1].toLowerCase();
    strength = w === "often" ? "usually" : w;
    text = text.slice(lead[0].length);
  } else if (NEGATIVE.test(text)) {
    strength = "never";
    text = text.replace(NEGATIVE, "").replace(/^(the (word|phrase|term)s?\b)/i, "use $1");
  } else if (/^rarely\s+/i.test(text)) {
    strength = row.part === "never" ? "never" : "sometimes";
    text = text.replace(/^rarely\s+/i, "");
  }
  text = text.replace(/^(varies|mixes these|mixes):\s*/i, "").replace(/^sometimes\s+/i, "").replace(/\s+typically\b/, "");
  return { strength, text: lowerFirst(text) };
}

/**
 * rows: statements as stored (part, dimension, scope, form, what, own_words, strength).
 * Keeps every stated rule and every observed habit the engine is sure of. Leaves out example
 * pieces (the person's own messages) unless `examples` lists ones they chose, and anything
 * scoped to named people or one piece.
 */
export function toIdiolect(rows, { name, kind = "personal", updated, refresh, examples = [] } = {}) {
  const statements = [];
  const languages = new Set();
  for (const row of rows) {
    if (row.part === "exemplar") continue;
    const scope = row.scope ?? {};
    if (scope.kind === "named_people" || scope.kind === "this_piece") continue;
    const said = row.dimension === "told_rule";
    if (!said && row.strength !== "firm") continue;
    const { strength, text } = strengthAndText(row);
    if (!text) continue;
    const where = {};
    if (scope.writing_type) where.writing = scope.writing_type;
    for (const k of KEEP_WHERE) {
      const v = scope[k];
      if (v == null || (Array.isArray(v) && !v.length)) continue;
      where[k] = k === "purpose" && !Array.isArray(v) ? [v] : v;
    }
    for (const l of scope.languages ?? []) languages.add(l);
    if (/\b(british|uk) (spelling|english)\b/i.test(text)) languages.add("en-GB");
    const st = { strength, text, dimension: DIMENSION[row.dimension] ?? row.dimension.replace(/_/g, "-") };
    if (said) st.said = true;
    if (Object.keys(where).length) st.where = where;
    if (row.id) st.id = String(row.id);
    statements.push(st);
  }
  const doc = { idiolect: "0.3", kind };
  if (name) doc.name = name;
  if (languages.size) doc.languages = [...languages];
  doc.updated = updated ?? new Date().toISOString().slice(0, 10);
  doc.source = "Idiolect AI";
  if (refresh) doc.refresh = refresh;
  doc.terms = "prompt-only";
  doc.statements = statements;
  if (examples.length) doc.examples = examples;
  return doc;
}
