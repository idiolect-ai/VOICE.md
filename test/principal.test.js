import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { check, fit, parse, render, toIdiolect } from "../src/index.js";

const example = (kind) => readFileSync(new URL(`../examples/${kind}/VOICE.md`, import.meta.url), "utf8");
const brand = example("brand");

test("a principal can be a character represented by a team", () => {
  const doc = toIdiolect(brand);
  assert.equal(doc.idiolect, "0.4");
  assert.equal(doc.kind, "team");
  assert.equal(doc.name, "Pebble");
  assert.equal(doc.title, "Pebble, the garden stone");
  assert.match(doc.use, /only for visitor notices/);
  assert.deepEqual(doc.scope.covers, ["visitor notices at the gate", "garden updates signed by Pebble"]);
  assert.deepEqual(doc.scope.excludes, ["staff messages, even about the garden", "other clients of the same agency"]);
  assert.match(doc.termsText, /editorial team/);
  const output = render(doc);
  assert.deepEqual(check(output).errors, []);
  assert.doesNotMatch(output, /anything this project publishes/);
  for (const key of ["title", "use", "name", "kind", "scope", "terms", "termsText"]) {
    assert.deepEqual(toIdiolect(output)[key], doc[key]);
  }
});

test("existing personal and team files retain their original identity and use", () => {
  for (const kind of ["personal", "team"]) {
    const source = example(kind);
    const output = render(toIdiolect(source));
    assert.equal(parse(output).use, parse(source).use);
    assert.equal(parse(output).frontMatter.voice, parse(source).frontMatter.voice);
    assert.equal(parse(output).frontMatter.kind, kind);
  }
  assert.match(render({ statements: [] }), /^voice: 0\.4$/m);
});

test("a title alone identifies the principal, and free-form scope survives conversion", () => {
  const source = "# Studio 17\r\n\r\n## Scope\r\n\r\nFor the newsletter.\r\n### Exceptions\r\nNever for sales.";
  const doc = toIdiolect(source);
  assert.equal(doc.scope.text, "For the newsletter.\n### Exceptions\nNever for sales.");
  const output = render(doc);
  assert.match(output, /# Studio 17/);
  assert.equal(parse(output).use, "");
  assert.deepEqual(toIdiolect(output).scope, doc.scope);
});

test("a constrained slot keeps the complete voice boundary or emits nothing", () => {
  for (const cap of [1, 80, 250, 510, 600, 750]) {
    const { text } = fit(brand, { maxChars: cap });
    assert.ok(text.length <= cap);
    if (cap < 250) assert.equal(text, "");
    if (cap >= 600) assert.ok(text);
    if (!text) continue;
    const doc = toIdiolect(text);
    for (const key of ["title", "use", "kind", "name", "terms", "termsText", "scope"]) {
      assert.deepEqual(doc[key], toIdiolect(brand)[key]);
    }
  }
});

test("quoted names and mixed structured and free-form limits survive together", () => {
  const doc = {
    name: 'Studio "Blue" #2',
    kind: "team",
    scope: { covers: ["invoices"], excludes: ["receipts"], text: "### Limits\nOnly for this client." },
    statements: [],
  };
  const back = toIdiolect(render(doc));
  assert.equal(back.name, doc.name);
  assert.deepEqual(back.scope, doc.scope);
});
