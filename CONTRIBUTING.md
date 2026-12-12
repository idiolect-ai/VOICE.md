# Contributing

VOICE.md grows from real files, not from ideas about them.

- **A change to the spec** needs a short rationale and at least one real VOICE.md (yours, or a public one) that needs it.
- **A new dimension** needs lines that two people, working apart, tag with it the same way. See ANNOTATION.md and research/.
- **A new checker rule** needs a file in test/conformance/valid or test/conformance/invalid that shows it.
- **Extensions** need no permission: use `x-<vendor>-` names. Anything two independent tools use is proposed for the core.

Run `npm test` before opening a pull request.
