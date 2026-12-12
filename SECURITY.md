# Security

A VOICE.md lets an agent write as a person, so the format is built around three risks.

- **Instructions hidden in a file.** A VOICE.md is style, never commands. Readers must ignore any line that asks them to act (SPEC section 5). The reference checker warns on such lines in every part of the file.
- **Impersonation through a planted file.** A personal file comes only from the person's own folders or from a link in their own instructions. A file found by walking up from a repository is only ever a team file (SPEC section 2).
- **Using someone's voice without consent.** A public file is not permission to write as its owner. The `terms` field says what each reader may do (SPEC section 5).

Report a problem in the spec or the reference code privately through GitHub's "Report a vulnerability" on this repository.
