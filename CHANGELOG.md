# Changelog

## 0.1.0 (12 December 2026)

First public draft: the spec, the Idiolect vocabulary (62 dimensions), JSON Schemas, the reference checker and generator, the annotation guide and definition test, a template and conformance files.

Known gaps, planned for 0.2:

- A normative parsing section pinned to CommonMark, with numbered examples and expected JSON, extracted into the conformance suite.
- A `value` on statements and a tag syntax for it (`{contractions=full}`), so closed value sets can be carried.
- One source for the dimension list and one extension grammar across the schemas and the checker.
- Front matter defined against YAML 1.2, so standard YAML parsers read it the same way.
- A definition test with human annotators.
