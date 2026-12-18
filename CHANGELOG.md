# Changelog

## 0.4.0 (18 December 2026)

The principal is whoever the writing represents. A founder, company, client or fictional speaker can each have a distinct voice. Existing personal and team files still work.

- The Markdown and JSON converter now preserves the title, use instructions, scope and terms. Older converters may lose these restrictions.
- Shortened copies keep the identity and restrictions together. When these alone exceed the limit, `fit` returns empty text and the CLI exits with status 1. Hosts should omit the voice or link to the full file.
- The new garden example shows how to restrict a shared voice to visitor notices. A file never grants permission to speak for someone.

## 0.3.0 (15 December 2026)

Evidence, refresh and forward compatibility: what a tool that keeps a file current needs, without asking more of a hand-written file. Every 0.2 file stays valid.

- **Evidence apart from strength** (section 7). Statements gain `evidence` (pieces checked, support, against), `measure` (a rate with its unit and spread) and `confirmed` (observed, then agreed by the person). Strength says how to apply a line; evidence says how much writing it rests on. Counts, never a tool's own confidence score, so files from different tools compare; a tool gives only the counts it made.
- **Closed values** (sections 3.3, 6, 7): `{contractions=full}` in Markdown and `value` in JSON. The checker warns about a value outside the vocabulary's set. Planned in 0.1.
- **Refresh is a protocol** (section 3.5): GET answers `text/markdown` with an `ETag`; optional Bearer token, never in the file; `410 Gone` means stop using the copy. The JSON form is served from the same URL with `Accept: application/json`.
- **A file is a snapshot** (section 3.5): an agent that needs the current voice SHOULD read it from `refresh` rather than keep a copy it never updates, since both the person's writing and this spec change. The README and GET-YOURS say the same to people.
- **`edit`** front matter field: where the person sees, edits and deletes every line, and where corrections go (sections 4 and 5).
- **Forward compatible schemas** (section 9). The JSON Schemas no longer reject unknown fields, as the spec already said readers must ignore them; the checker warns instead. Schema `$id`s are https URLs pinned to the release tag. `where` and statements are shared `$defs`.
- **One source for dimensions** (section 6). The document schema accepts any well-formed id; the list lives only in `vocabulary.json`. Planned in 0.1.
- **Any schema.org CreativeWork type** for `writing`, such as TechArticle for team docs; the vocabulary lists the common ones.
- **YAML 1.2** (section 3.1). Front matter is read with the YAML 1.2 core schema: `voice: 0.3` may arrive as a number and is read as text. Planned in 0.1.
- **Errata.** The spec's own example (section 10), the personal and team examples, the template and the README wrote lines as descriptions ("**Always** puts…", "**Never** exclamation marks"); they are now instructions, as section 3.3 asks. Writers emit `voice: 0.3`.
- **Validity, named** (section 6): agreement between annotators shows the dimensions are reliable, not that a file works.

Still open:

- A validity test: does an agent that follows a person's file write text that the person, and an authorship-verification model, take as theirs more often than without it?
- A reference scorer that checks a piece against a file's `measure` lines.
- A definition test with human annotators, and with lines from more than one tool.
- A normative parsing section pinned to CommonMark, with numbered examples in the conformance suite.
- Before 1.0: two independent writers and readers that interoperate, and registering `/.well-known/voice.md` with IANA (RFC 8615).

## 0.2.0 (15 December 2026)

For hosts that load VOICE.md from an agent's own workspace, such as OpenClaw.

- An agent's own workspace root is a personal place (section 2). Walking up from a folder still never yields a personal file, except at those places.
- Hosts that load VOICE.md themselves read it from their workspace; the link-from-`USER.md` advice is for hosts that do not (sections 2 and 8).
- Hosts MAY load only part of a long file; tools SHOULD give such hosts a version that fits whole (section 3.4). New: `voicemd fit`, `--max-chars` on `voicemd render`, and `fit()` in the library.
- A host MUST NOT apply a personal file in group chats or shared channels unless the person turns that on (section 5).
- `voice.md` in lower case: readers MAY accept it (was SHOULD).
- Lines are instructions to the writer; the third-person example is fixed; readers read **Prefer** as *Usually* (section 3.3).
- A correction replaces the line it overrides instead of adding a conflicting one (section 4).

Not in this release: the known gaps that the 0.1.0 notes planned for 0.2. They are still open.

## 0.1.0 (12 December 2026)

First public draft: the spec, the Idiolect vocabulary (62 dimensions), JSON Schemas, the reference checker and generator, the annotation guide and definition test, a template and conformance files.

Known gaps, planned for 0.2:

- A normative parsing section pinned to CommonMark, with numbered examples and expected JSON, extracted into the conformance suite.
- A `value` on statements and a tag syntax for it (`{contractions=full}`), so closed value sets can be carried.
- One source for the dimension list and one extension grammar across the schemas and the checker.
- Front matter defined against YAML 1.2, so standard YAML parsers read it the same way.
- A definition test with human annotators.
