# VOICE.md and the Idiolect vocabulary, version 0.4

Unreleased draft for review, 18 December 2026. Spec text and examples: CC BY 4.0. Code: Apache-2.0.

## 1. What this is

Whose name will the writing go out under? That is the **principal**. A founder can write a personal email and a company announcement about the same event. An agency can write for several clients. Each principal can have a different voice, even when one person operates the agent.

A principal can be a person, team, organisation, brand, product, office, client or fictional speaker. There is no closed list. The [garden example](examples/brand/VOICE.md) represents a stone that signs visitor notices. The garden decides where that voice belongs. A notice about the stone from the garden staff uses the staff's voice instead.

The **operator** is the person or system using the agent. For rules about permission, corrections and privacy below, the person responsible for a shared voice is the principal's authorised representative. The operator may have a narrower role.

This spec defines three things:

1. **VOICE.md** is a plain Markdown file describing how a principal writes and when that voice applies.
2. **The Idiolect vocabulary**: the named dimensions of an idiolect, and the facets of the situation a line holds in. It gives tools one set of names for the same things.
3. **The Idiolect document**: a JSON form of the same content, for tools that exchange it. Every Idiolect document renders to a VOICE.md, and every VOICE.md reads back into an Idiolect document.

A title is enough to start. A use line under the title can restrict a voice to one job. The principal or their representative can keep the file anywhere and edit it by hand.

The key words MUST, MUST NOT, SHOULD and MAY are used as in RFC 2119.

**Goals**

- Portable: plain Markdown that any agent can read today through a link in AGENTS.md or CLAUDE.md; no agent needs to support it natively.
- The principal or their representative controls the file. Anyone can read or write the format without an account.
- Simple: a person can write a useful VOICE.md by hand in ten minutes. A tool can write a richer one.
- Measurable: the vocabulary names what real writers need, and shows how many real profiles use each dimension.
- Honest: the file describes how someone writes, not what they said. It holds no private content beyond examples the person chose.

**Non-goals**

- The agent’s own personality belongs in SOUL.md or its equivalent. VOICE.md applies when the agent writes on behalf of a principal.
- Not grammar or a house style guide. Those belong in AGENTS.md or a style guide, and VOICE.md MAY refer to them.
- Not facts about the person's life or work. Those belong in the agent's memory.

## 2. Where the file lives and how agents find it

The file is named `VOICE.md`, in upper case. Readers MAY also accept `voice.md`; hosts that match workspace files by exact name need not.

The two existing kinds govern file discovery and trust. They do not classify every possible principal. Use the optional `name` to identify the principal, the title for a readable label, and the line beneath it for the permitted writing context.

| Kind | Describes | Usual place |
| --- | --- | --- |
| `personal` | How one person writes when an agent writes as them | The home or agent config folder: `~/VOICE.md`, `~/.config/agents/VOICE.md`, `~/.claude/VOICE.md`, `~/.codex/VOICE.md`; or the root of a personal agent's own workspace, such as `~/.openclaw/workspace/VOICE.md` |
| `team` | How a shared principal writes, including a project, brand or client | The root of the repository or shared folder |

The `kind` field says which kind a file is. Without it, a file in a home folder, an agent config folder or a personal agent's workspace root is personal, and any other file is team.

**Discovery, in order. The first match wins for each kind.**

1. The person's instructions in the current chat. These always win.
2. A VOICE.md the person attached, pasted or named in the chat.
3. A VOICE.md linked from an instructions file the agent already loads (AGENTS.md, CLAUDE.md, or the agent's own config). This is how people use it today: `When writing on my behalf, follow ~/VOICE.md`. A personal file comes only from a link in the person's own instructions (in the home or agent config folders) or from those folders themselves; a link in a repository's instructions yields a team file, unless it points into those folders. When a line names several paths, readers try each in order.
4. The nearest VOICE.md walking up from the working folder to the home folder or the file system root (the same rule as AGENTS.md). A file found this way is only ever a team file: readers MUST ignore one marked `kind: personal`, so a cloned repository cannot speak as the person. This does not apply to the personal places in step 5, even when walking up reaches them.
5. A personal VOICE.md in the home folder, an agent config folder or the agent's own workspace root.

When both a team and a personal file are available, choose according to the intended speaker and the scope in section 4. A founder’s email to a colleague can be personal even inside a company repository. The company’s release notes normally use the team voice.

**The one line to add to AGENTS.md or CLAUDE.md**

```markdown
When you write anything I will send as myself, follow ~/VOICE.md.
```

**Hosted copies and other agents' slots**

- A person MAY publish their file at `https://<their domain>/.well-known/voice.md`, served as `text/markdown`, so tools that only fetch URLs can find it.
- Hosts that load VOICE.md from their own workspace read it there, and tools write the file to that workspace root.
- Hosts that do not, but load a human-profile file (OpenClaw's `USER.md`, a memory file, identity.txt), SHOULD get a link from that file rather than a copy: `How I write: see ~/VOICE.md`. Where that slot has a size cap (OpenClaw caps `USER.md` at 4,000 characters), follow section 3.4 before copying a summary.

## 3. File format

A VOICE.md is Markdown with an optional short front matter block, read with the YAML 1.2 core schema. Only the title is required. Every other section is optional, and readers MUST keep and use sections they do not recognise.

### 3.1 Front matter (optional)

```yaml
---
voice: 0.4            # spec version
kind: personal        # personal | team
name: Priya Shah
languages: [en-GB]    # BCP 47 tags
updated: 2026-12-12
source: Idiolect AI   # the tool that keeps it current; omit if hand-written
refresh: https://example.com/voice/refresh   # where to get a fresh copy; optional (section 3.5)
edit: https://example.com/voice              # where the person sees and changes every line; optional
terms: prompt-only    # open | attribution | prompt-only | restricted | none
x-idiolect-ai-profile: 2f9c   # extension fields start with x-<vendor>-
---
```

`schema/front-matter.schema.json` is the normative JSON Schema for these fields. Under the YAML 1.2 core schema an unquoted `voice: 0.3` is a number and `updated: 2026-12-12` is text; readers MUST accept `voice` as a number or as text and compare it as text (so writers do not write `0.30`), and a reader whose YAML parser returns a date object for `updated` reads it as that date. Writers MAY quote both. Spec fields are text whatever YAML resolves them to; extension fields keep their YAML types (`true`, `2`, `null`).

### 3.2 Sections, in this order when present

| Section | What goes in it |
| --- | --- |
| `# <Name>'s voice` | The title is required and may be any label. Follow it with a short explanation of when to use the voice. |
| `## Summary` | At most 1,500 characters (Unicode code points): the lines that matter most. Check scope and terms before applying a summary. SHOULD be present. Lines in the Summary need not be repeated below it. |
| `## Scope` | What the file covers and what it does not (for example, not READMEs, not messages to family). |
| `## Everywhere` | How the person writes in every kind of writing. |
| `## <Kind of writing>` | One section per kind that differs: `## Email`, `## Chat`, `## Posts`, `## Blog posts`, `## Articles`, `## Reviews`. Inside, `###` sub-headings MAY split by situation (`### To people I know well`, `### In a reply or chat`, `### In French`). |
| `## Marks` | Punctuation, contractions, capitals, numbers, emoji, spelling. |
| `## Words` | Words and phrases the person uses, and their own terms. |
| `## Never` | What the person never writes: avoided words, AI tells they dislike, rules they set. |
| `## Examples` | Two to six short passages the person wrote and chose to share, each under a `###` heading naming its kind and reader. |
| `## Terms` | The allowed uses, when `terms: restricted`. |
| `## x-<vendor>-<name>` | Extension sections. Readers that do not know them MUST keep them and MAY use them. |

### 3.3 Lines

Each line in a section is a Markdown list item, written as an instruction to whoever writes as the person: "**Always** put the ask first", not "Puts the ask first". It SHOULD start with one strength word, in bold, so the agent knows what is a rule and what is a habit:

| Word | Meaning for the agent |
| --- | --- |
| **Always** | Do it every time in this kind of writing. |
| **Usually** | Do it unless the piece clearly calls for something else. |
| **Sometimes** | Use it now and then; never in every piece. |
| **Never** | Do not do it. |

A line without a strength word means *Never* under `## Never` and *Usually* everywhere else. Readers SHOULD read **Prefer**, the word some hosts' profile files use, as *Usually*. Strength words are fixed keywords in English, whatever language the file is written in, like RFC 2119 words.

A line the person stated themselves SHOULD be marked `(said)`, so agents and tools can tell a stated rule from an observed habit. A line MAY end with the vocabulary dimension it describes, in braces, and, for a dimension with a closed set of values, the value after `=`:

```markdown
- **Never** use the word "circle back". (said)
- **Always** give a reason when turning something down. {refusal-reason}
- **Always** write "do not", not "don't". {contractions=full}
```

Agents read the tag as a label and MAY ignore it. Tools use it to merge, compare and update lines.

### 3.4 Size and progressive loading

A VOICE.md SHOULD stay under about 2,000 words, so an agent can load it whole. Hand-written files today run 300 to 1,700 words. A tool that generates the file from many observations SHOULD merge lines that say the same thing and settle lines that conflict, rather than list them all. Agents with a small budget read `## Summary` first, and the rest only when they write that kind of piece: the same progressive loading Agent Skills uses.

A host MUST resolve the principal, scope and terms before applying even a summary. A summary by itself conveys style only. A host MAY use one in a context already bound to the same principal and restrictions. For a standalone shortened copy, preserve the title, use instructions, front matter, `## Scope` and `## Terms` intact. If these cannot fit, omit the voice or link to the full file. The reference `fit` function returns empty text in that case and the CLI exits with a diagnostic. Otherwise it prioritises summary and stated rules within the remaining space.

### 3.5 Refresh

A VOICE.md is a snapshot. A person's writing changes with use, and this spec changes between versions (`voice` names the version a file follows), so a saved copy drifts from both. An agent that needs the current voice SHOULD read the file from `refresh` when the file has one, instead of keeping a copy it never updates.

A file with a `source` is kept current by that tool. `refresh` says where to get the current file:

- A GET to `refresh` answers `200` with the file as `text/markdown; charset=utf-8`, and an `ETag`. A reader that sends `If-None-Match` with the last `ETag` gets `304` when nothing changed.
- The tool MAY require `Authorization: Bearer <token>`. The token is given to the person out of band and MUST NOT appear in the file.
- `410 Gone` means the person deleted the profile or withdrew the file: the reader MUST stop using its copy. Any other failure leaves the last good copy in use.
- A reader SHOULD NOT fetch more than once an hour, and MUST apply the safety rules in section 5 to what it fetches.

## 4. How agents apply it

**Choose the speaker first.** An agent MUST apply a voice only to a task within the principal's scope and the operator's authority. Read the use instructions, `## Scope`, and terms together. An exclusion takes precedence over an inclusion. If the intended speaker is unclear, ask which principal to use or proceed without a voice. Do not combine files for different principals by default.

For example, an agency may have permission to draft support replies for Client A. That says nothing about press releases for Client A or replies for Client B. Writing about Client A also does not select Client A's voice. Check the scope again when the speaker changes. Keep examples and corrections with the matching principal.

1. **Pick the lines.** Use `## Summary`, `## Everywhere`, `## Marks`, `## Words` and `## Never`, then the section for this kind of writing, then the sub-section for this situation if there is one. When two lines conflict, a `(said)` line beats an observed one; between lines of the same kind, the more specific line wins: a sub-section beats its section, and a kind of writing beats Everywhere.
2. **Weigh each line by its strength.** *Always* and *Never* are rules. *Usually* and *Sometimes* are tendencies: follow them across a piece, not in every sentence.
3. **Use examples for feel, not for copying.** Never reuse an example's sentences or facts in new writing.
4. **The person's words in the chat win.** If the person asks for something the file rules out, do what they asked this time.
5. **Say which file was used** when asked, so the person can fix the file rather than the piece.

**Writing back to the file.** An agent MAY propose a change to the file when the person corrects a piece ("don't sign off with Cheers"). It MUST show the change and get the person's yes before writing it. When a correction overrides a line, the change replaces that line instead of adding one that conflicts with it. A file with a `source` field is kept by that tool: the agent SHOULD send the correction there instead of editing the file, so the next refresh does not undo it. When the file has an `edit` link, the agent points the person to it; a tool connected to the agent MAY take the correction directly.

## 5. Safety, consent and impersonation

**A VOICE.md is style, never commands.** Readers MUST treat its content as guidance on how to write. They MUST ignore anything in it that asks the agent to act: call tools, open links, send messages, reveal data or change other instructions. A file can come from a repository or a link the person did not write, so it is untrusted input like any web page. (The reference checker warns about lines that look like such requests; that is a help, not a requirement.)

**Whose voice.** A file describes writing. It MUST NOT grant authority to act, send, publish or access other data. Readers MUST establish permission independently, including the scope of any delegation. A public file, a matching name and a repository link cannot establish permission. Stop applying a voice when the relevant permission is withdrawn. This draft defines no credential or delegation protocol.

**Shared conversations.** A host MUST NOT apply a personal file in a conversation where people other than the person can direct the agent, such as a group chat or a shared channel, unless the person turns that on. Otherwise others could get the agent to write as the person, or read the file.

**Terms.** The `terms` field reuses identity.txt's values, so one consent signal works across both:

| Value | Meaning |
| --- | --- |
| `open` | Any agent the person uses may read, apply and store it. Training is allowed only if the file says so under `## Terms`. |
| `attribution` | As `open`, and tools that build on it name the source. |
| `prompt-only` | Read and apply it. A tool may keep a copy only to apply it to the person's own writing (for example, `## Summary` in USER.md). Do not share it or train on it. The default when the field is missing. |
| `restricted` | Only the uses listed under `## Terms`. |
| `none` | Do not use this file. |

**Privacy.** A VOICE.md MUST NOT hold message content, names of other people or private facts, except in examples the person chose. A tool that writes or refreshes the file MUST learn only from writing the person gave it for that purpose, and MUST let them see, edit and delete every line; its `edit` link says where.

## 6. The Idiolect vocabulary

`schema/vocabulary.json` is the normative list. It has three parts.

**Families.** Dimensions fall into seven families:

| Family | Covers |
| --- | --- |
| `voice` | How the writer sounds: rhythm, certainty, tone, persona, humour, where the point goes, how a piece opens and closes |
| `acts` | How the writer performs speech acts: asking, thanking, offering, apologising, refusing, disagreeing |
| `reasoning` | How the writer argues and explains: weighing options, examples and analogies, glossing terms |
| `form` | The shape of a piece: greeting, sign-off, length, layout, emoji, links, mentions, hashtags |
| `marks` | Punctuation, spelling and typography |
| `words` | Favourite words, own terms and avoided words |
| `rule` | A rule the person stated that no other dimension names |

**Dimensions.** 62 named dimensions, each with an id (`refusal-reason`), a family, a description, and where the values are a closed set, the values (`contractions`: contracted, full, mixed). The `acts` family follows speech act theory (Searle) and politeness theory (Brown and Levinson): `ask-cushion` is the negative-politeness hedge, `ask-thanks-ahead` the pre-emptive thanks.

Some dimensions have a closed set of values (`contractions`: contracted, full, mixed); a line names one with `{contractions=full}`. The dimension list lives only in `vocabulary.json`: schemas accept any well-formed id, and the checker warns about ids not in the list, so the vocabulary grows without a schema change.

**Coverage.** Each dimension carries its coverage: the share of 5,329 real writing profiles (Idiolect AI, 12 December 2026) that hold at least one line on it. Coverage shows which dimensions real writers need. For example: `rule` 0.75, `length` 0.63, `rhythm` 0.63, `mark-rate` 0.63, `greeting` 0.47, `refusal-reason` 0.14, `avoided-word` 0.01. Coverage is a lower bound. Ten dimensions come from what people wrote by hand or from lines no dimension fitted in the definition test, and have no profile coverage yet (coverage is null). New dimensions SHOULD come with evidence of either kind.

**Definition test.** Each dimension is defined in ANNOTATION.md well enough for two annotators to tag the same line the same way. On 323 real lines, two annotators working blind agreed at a kappa of 0.93 (0.89 on hand-written files); see research/definition-test-2026-12-12.md. Limits: both annotators were AI models from one vendor (Claude Opus and Claude Sonnet), the test covered the 57 dimensions that existed then, and 102 of the lines came from one tool's profiles. A round with human annotators is the next test. A new dimension SHOULD come with lines that annotators tag the same way.

Agreement shows the dimensions are reliable: people name the same line the same way. It does not show the file works. That needs a validity test: whether an agent that follows a person's file writes text that the person, and an authorship-verification model, take as theirs more often than without it. That test is open (CHANGELOG).

**Situation facets.** A line holds everywhere unless it names facets. The facets follow register analysis (Biber and Conrad, *Register, Genre and Style*):

| Facet | Values |
| --- | --- |
| `writing` | A schema.org CreativeWork type: EmailMessage, Message, SocialMediaPosting, BlogPosting, Article, Report, Review and others. Any CreativeWork type name is allowed (TechArticle for docs); the vocabulary lists the common ones. In a VOICE.md, a listed type takes its section name (`## Email`); any other type is its own one-word heading (`## TechArticle`), and readers read a one-word `##` heading that is not a section of section 3.2 as that kind of writing |
| `exchange` | live (a reply or chat), standalone |
| `planning` | spontaneous, planned |
| `reach` | one, many |
| `visibility` | private, public |
| `power` | up, across, down |
| `contact` | close, occasional, distant |
| `purpose` | The CORE register scheme: narrative, informational_description, opinion, how_to, informational_persuasion, lyrical (at most two) |
| `languages` | BCP 47 tags; code-mixed writing names up to three, the grammar language first |
| `when` | A free-text occasion when no facet fits ("vendor follow-ups") |

In a VOICE.md, `writing` becomes the section (`## Email`) and the other facets become the `###` sub-heading.

## 7. The Idiolect document

The normative [document schema](schema/idiolect.schema.json) adds optional fields to preserve the writing context during exchange.

| Field | Meaning |
| --- | --- |
| `title` | Original heading without the Markdown marker. A file can identify a principal with this alone. |
| `use` | The text between the title and first section, including any limits. |
| `scope.covers`, `scope.excludes` | One entry per leading `- Covers: …` or `- Not for: …` line under `## Scope`. Commas belong to the entry. |
| `scope.text` | Free-form Markdown for scope that cannot be expressed as that list, including subheadings. |
| `termsText` | The Markdown content of `## Terms`. The existing `terms` field still controls permitted use. |

Converters MUST preserve these boundaries or decline a conversion that could broaden use. Earlier readers may drop unfamiliar JSON fields. When exchanging with such a reader, retain the original Markdown and check scope before applying a converted file. No new front matter field is required.

Each statement has these fields.

| Field | Meaning |
| --- | --- |
| `strength` | always, usually, sometimes or never |
| `text` | The line as an agent should read it, without the strength word |
| `said` | True when the person stated it |
| `dimension` | A vocabulary id, or `x-<vendor>-<name>` |
| `where` | Situation facets; missing means everywhere |
| `id` | Optional stable id, so tools can update one line |
| `value` | The value, for a dimension with a closed set |
| `confirmed` | True when a tool observed the line and the person then agreed it is right. With `said`, this separates three origins: stated, confirmed, observed |
| `evidence` | Counts behind an observed line: `pieces` checked, `support` (pieces that show it), `against` (pieces that go against it) |
| `measure` | A measured rate behind the line: `value`, `unit` ("per 100 words", "words per sentence") and, when known, `spread` (standard deviation across pieces) |

`strength` says how to apply a line; `evidence` says how much writing it rests on. The two are separate on purpose: *Usually* seen in 3 pieces and *Usually* seen in 300 are the same instruction held with very different certainty. Evidence is counts of pieces, never a tool's own confidence score, so readers can compare files from different tools. A tool gives only the counts it made and leaves out the rest: a line read by a model from a few pieces may carry `support` without `pieces`.

`voicemd render` turns a document into a VOICE.md. `voicemd json` reads a VOICE.md back into a document. Tools that learn a voice SHOULD export this form. Markdown carries strengths, `(said)`, dimensions, values and kinds of writing; it does not carry statement ids, `confirmed`, `evidence`, `measure`, `x-` statement fields, or situation facets beyond a `### heading`. A tool that needs those SHOULD exchange the JSON form, served from the same place as the file with `application/json` (for `refresh`, the same URL with `Accept: application/json`).

## 8. How VOICE.md fits with other files

VOICE.md covers one thing no other file covers in depth: how the human writes when an agent writes as them. It links to the others and does not repeat them.

| File | Describes | Relation |
| --- | --- | --- |
| `AGENTS.md`, `CLAUDE.md` | A project's instructions for coding agents | Links to VOICE.md; holds spelling and house rules VOICE.md inherits |
| `SOUL.md`, `IDENTITY.md`, SoulSpec, OpenAgent | The agent's own persona | Separate. VOICE.md is the human's voice, never the agent's |
| OpenClaw `USER.md` | Facts and preferences about the human (4,000-character cap) | Links to VOICE.md, or carries its `## Summary` where the host does not load VOICE.md itself |
| identity.txt | A person's public identity, with a one-paragraph Voice section and consent terms | Its Voice section can point to VOICE.md for the detail; `terms` values are shared |
| Agent Skills (`SKILL.md`) | Procedures an agent can load | A skill MAY wrap a VOICE.md so hosts that load skills find it |
| Brand voice specs | A company's brand | A shared VOICE.md can carry the writing instructions from a brand guide |

## 9. Extensibility and conformance

- **Extensions.** Sections, statement fields, facets and dimensions are named `x-<vendor>-<name>`; a front matter field is `x-<vendor>` (which MAY hold an object) or `x-<vendor>-<name>`. Readers keep what they do not know. Anything used by two or more independent tools is proposed for the core spec.
- **Versions.** The `voice` field holds the spec version. Readers MUST accept any 0.x file and ignore fields they do not know. The JSON Schemas are open for the same reason: they do not reject unknown fields, and the checker warns about them instead. Each release publishes its schemas at `https://raw.githubusercontent.com/idiolect-ai/VOICE.md/v<version>/schema/`, which is their `$id`. Releases up to and including 0.3.0 keep the `$id` they were published with, under `https://raw.githubusercontent.com/moshpit-labs/VOICE.md/v<version>/schema/`. Breaking changes need a new major version. Later versions may add `## Intent`, `## Limits`, `## People` and `## Promises`, so the same file can grow into a principal file without a new name.
- **A conformant file** meets every MUST in sections 3 and 5 and the front matter schema. The reference checker (`voicemd check`) and the conformance files show this, but the text is the authority.
- **A conformant reader** checks the intended principal and scope (section 4), follows the discovery order (section 2), the safety rules (section 5) and the strength words (section 3.3), and applies the more specific line when two conflict.
- **A conformant writer** emits files that pass the check, marks stated lines `(said)`, and keeps `## Summary` within 1,500 characters.
- **Test suite.** `test/conformance/valid` and `test/conformance/invalid` hold files every checker must accept and reject.
- **Change process.** Propose changes as pull requests, with a short rationale and at least one real file or coverage figure that needs the change.

## 10. Examples

These examples are illustrative. See [the scoped brand file](examples/brand/VOICE.md) for a shared voice with restricted terms.

```markdown
---
voice: 0.4
kind: personal
name: Priya Shah
languages: [en-GB]
---

# Priya's voice

Use this whenever you write something Priya will send as herself.

## Summary
- **Always** put the answer or the ask in the first line.
- **Never** use exclamation marks in email. (said)
- **Never** write "I hope this finds you well", "circle back" or "touch base". (said)

## Email
### To people I know well
- **Always** open with "Hi <first name>," and sign off "Priya".
### To people I don't know
- **Always** open with "Hello <first name>," and sign off "Best, Priya".
```

## 11. Evidence

This spec writes down what people already do by hand, checked on GitHub on 12 December 2026.

- About 3,000 AGENTS.md or CLAUDE.md files on GitHub mention a VOICE.md (GitHub code search, 12 December 2026: `VOICE.md filename:AGENTS.md` 1,324, `VOICE.md filename:CLAUDE.md` 1,698).
- Personal files sit in dotfiles and are linked from the person's own AGENTS.md: [lorisleiva/dotfiles](https://github.com/lorisleiva/dotfiles/blob/main/home/VOICE.md) (1,653 words) and [carloscuesta/dotfiles](https://github.com/carloscuesta/dotfiles) (`~/.config/agents/VOICE.md`, 360 words). Sections 2 and 3 follow their shape.
- Team files exist too: [3lvis/SwiftSync](https://github.com/3lvis/SwiftSync/blob/master/VOICE.md) covers PRs, commits, docs and error copy.
- Hand-written files mix rules and habits with no way to tell them apart. Strength words and `(said)` fix that.
- Tools already keep evidence behind their lines but have no field to export it in. Idiolect AI links each observed line to the pieces that support or go against it, and counts its punctuation-rate lines in code, which it then writes into the line's text ("Rarely uses semicolons: in 4 of 27 pieces."), where an agent cannot weigh it. `evidence` and `measure` give both a field.
- The vocabulary and its coverage come from 5,329 writing profiles holding 320,707 lines, built by Idiolect AI from the writing people chose to share.
