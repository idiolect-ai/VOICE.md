#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { check, find, parse, render, summaryOf, toIdiolect } from "../src/index.js";

const [cmd, ...args] = process.argv.slice(2);
const read = (p) => (p === "-" || !p ? readFileSync(0, "utf8") : readFileSync(p, "utf8"));

const help = `voicemd: read, check and write VOICE.md files

  voicemd check <file...>        check files against the spec (exit 1 on errors)
  voicemd summary <file>         print the ## Summary, for slots with a size cap
  voicemd render <idiolect.json> print a VOICE.md from an Idiolect document
                 [--no-tags]     leave out {dimension} tags
  voicemd json <file>            print a VOICE.md as an Idiolect document
  voicemd find [folder]          show which VOICE.md files apply to a folder`;

switch (cmd) {
  case "check": {
    if (!args.length) {
      console.error("voicemd check: give one or more files");
      process.exit(2);
    }
    let failed = false;
    for (const f of args) {
      const r = check(read(f));
      const label = r.errors.length ? "FAIL" : "ok  ";
      console.log(`${label} ${f}  (${r.errors.length} errors, ${r.warnings.length} warnings, ${r.parsed.words} words)`);
      for (const e of r.errors) console.log(`  error   ${f}:${e.line}  ${e.message}`);
      for (const w of r.warnings) console.log(`  warning ${f}:${w.line}  ${w.message}`);
      for (const i of r.info) console.log(`  note    ${i.message}`);
      failed ||= r.errors.length > 0;
    }
    process.exit(failed ? 1 : 0);
  }
  case "summary": {
    const s = summaryOf(parse(read(args[0])));
    if (s == null) {
      console.error("no ## Summary in this file");
      process.exit(1);
    }
    console.log(s);
    break;
  }
  case "render":
    process.stdout.write(render(JSON.parse(read(args.find((a) => !a.startsWith("--")))), { tags: !args.includes("--no-tags") }));
    break;
  case "json":
    console.log(JSON.stringify(toIdiolect(read(args[0])), null, 2));
    break;
  case "find":
    console.log(JSON.stringify(find(args[0] ?? process.cwd()), null, 2));
    break;
  default:
    console.log(help);
    process.exit(cmd && cmd !== "help" && cmd !== "--help" ? 2 : 0);
}
