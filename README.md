# VOICE.md

**The open format for how a person writes, for AI agents that write as them.**

An agent that drafts your email, your Slack reply or your PR description should sound like you. VOICE.md is one plain Markdown file that tells it how: your rules, your habits, your words, and the things you never write. Any agent can read it. You own it.

```markdown
# Priya's voice

Use this whenever you write something Priya will send as herself.

## Summary
- **Always** puts the answer or the ask in the first line.
- **Never** exclamation marks in email. (said)

## Email
### To people I don't know
- **Always** opens with "Hello <first name>," and signs off "Best, Priya".
```

**[Get yours](GET-YOURS.md)**: from Idiolect AI in one message, by letting any agent interview you, or by hand from the [template](templates/VOICE.md). Then add one line to your `AGENTS.md` or `CLAUDE.md`:

```markdown
When you write anything I will send as myself, follow ~/VOICE.md.
```

## What is in this repository

| Path | What it is |
| --- | --- |
| [`SPEC.md`](SPEC.md) | The spec: the file, discovery, how agents apply it, safety and consent |
| [`schema/vocabulary.json`](schema/vocabulary.json) | The Idiolect vocabulary: 62 named dimensions of how a person writes, with how many of 5,329 real writing profiles use each |
| [`schema/idiolect.schema.json`](schema/idiolect.schema.json) | The Idiolect document: the JSON form tools exchange |
| [`schema/front-matter.schema.json`](schema/front-matter.schema.json) | The front matter fields |
| [`examples/`](examples) | A personal and a team file |
| [`src/`](src), [`bin/`](bin) | A reader, checker and generator with no dependencies |
| [`adapters/`](adapters) | Exporters from tools that learn a voice to the Idiolect document |
| [`test/conformance/`](test/conformance) | Files every checker must accept and reject |
| [`ANNOTATION.md`](ANNOTATION.md), [`research/`](research) | The guide that defines each dimension, and the test that two annotators apply it the same way (kappa 0.93) |

## The tool

```bash
npx github:moshpit-labs/VOICE.md check VOICE.md            # check a file against the spec
npx github:moshpit-labs/VOICE.md summary VOICE.md          # print the Summary, for slots with a size cap
npx github:moshpit-labs/VOICE.md json VOICE.md             # read a file into an Idiolect document
npx github:moshpit-labs/VOICE.md render idiolect.json      # write a VOICE.md from an Idiolect document
npx github:moshpit-labs/VOICE.md find                      # show which VOICE.md files apply here
```

As a library (Node 18+, no dependencies): `npm install github:moshpit-labs/VOICE.md`, then `import { find, parse, check, render } from "voicemd"`.

## Why strength words

Hand-written voice files mix hard rules ("never use em dashes") with loose habits ("I tend to be dry"), and agents cannot tell them apart. VOICE.md starts each line with **Always**, **Usually**, **Sometimes** or **Never**, and marks the lines the person stated themselves `(said)`. Real hand-written voice files already pass the checker unchanged; strength words are how they get better.

## Status

Version 0.1, draft. Changes come as pull requests with a rationale and at least one real file or coverage figure that needs them. The spec text is CC BY 4.0 ([LICENSE-SPEC](LICENSE-SPEC)); the code is Apache-2.0 ([LICENSE](LICENSE)). Started by [Idiolect AI](https://idiolect.app); anyone may write, read or generate VOICE.md files.
