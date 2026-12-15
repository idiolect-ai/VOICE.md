# Changelog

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
