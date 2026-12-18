# VOICE.md

**One Markdown file for the voice an agent writes in.**

A founder's email, a company announcement and a client's support reply can come from the same desk. Each has its own voice. VOICE.md tells the agent whose voice to use, which writing it covers and which rules to follow.

The person or entity represented is the **principal**. Keep a personal file for your own writing and a team file for a shared voice. A file can describe a product, an office or even [the stone that signs a garden’s notices](examples/brand/VOICE.md). Permission to speak for someone comes separately.

```markdown
# Priya's voice

Use this whenever you write something Priya will send as herself.

## Summary
- **Always** put the answer or the ask in the first line.
- **Never** use exclamation marks in email. (said)

## Email
### To people I don't know
- **Always** open with "Hello <first name>," and sign off "Best, Priya".
```

**[Get yours](GET-YOURS.md)**: from Idiolect AI in one message, by letting any agent interview you, or by hand from the [template](templates/VOICE.md). Then add one line to your `AGENTS.md` or `CLAUDE.md`:

```markdown
When you write anything I will send as myself, follow ~/VOICE.md.
```

A file is a snapshot of how you write on the day it was made. If you want it to change as your writing does, and to follow new versions of this spec, get it from a tool that keeps it current and serves it at a `refresh` link ([SPEC §3.5](SPEC.md#35-refresh)).

## What is in this repository

| Path | What it is |
| --- | --- |
| [`SPEC.md`](SPEC.md) | The spec: the file, discovery, how agents apply it, safety and consent |
| [`schema/vocabulary.json`](schema/vocabulary.json) | The Idiolect vocabulary: 62 named dimensions of how a person writes, with how many of 5,329 real writing profiles use each |
| [`schema/idiolect.schema.json`](schema/idiolect.schema.json) | The Idiolect document: the JSON form tools exchange |
| [`schema/front-matter.schema.json`](schema/front-matter.schema.json) | The front matter fields |
| [`examples/`](examples) | Personal, team and scoped brand examples |
| [`src/`](src), [`bin/`](bin) | A reader, checker and generator with no dependencies |
| [`adapters/`](adapters) | Exporters from tools that learn a voice to the Idiolect document |
| [`test/conformance/`](test/conformance) | Files every checker must accept and reject |
| [`ANNOTATION.md`](ANNOTATION.md), [`research/`](research) | The guide that defines each dimension, and the test that two annotators apply it the same way (kappa 0.93) |

## The tool

```bash
npx voicemd check VOICE.md            # check a file against the spec
npx voicemd summary VOICE.md          # extract style after checking scope and terms
npx voicemd fit VOICE.md              # shorten a file to a host's cap (--max-chars, default 4000)
npx voicemd json VOICE.md             # read a file into an Idiolect document
npx voicemd render idiolect.json      # write a VOICE.md from an Idiolect document
npx voicemd find                      # show which VOICE.md files apply here
```

As a library (Node 18+, no dependencies): `npm install voicemd`, then `import { find, parse, check, render, fit } from "voicemd"`.

## Why strength words

Hand-written voice files mix hard rules ("never use em dashes") with loose habits ("I tend to be dry"), and agents cannot tell them apart. VOICE.md starts each line with **Always**, **Usually**, **Sometimes** or **Never**, and marks the lines the person stated themselves `(said)`. Real hand-written voice files already pass the checker unchanged; strength words are how they get better.

## Status

Version 0.4 is an unreleased draft. Run `node bin/voicemd.js` from this checkout to try it. Changes come as pull requests with a rationale and at least one real file or coverage figure that needs them. The spec text is CC BY 4.0 ([LICENSE-SPEC](LICENSE-SPEC)); the code is Apache-2.0 ([LICENSE](LICENSE)). Started by [Idiolect AI](https://idiolect.app); anyone may write, read or generate VOICE.md files.
