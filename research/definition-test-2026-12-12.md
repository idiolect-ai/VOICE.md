# Definition test, 12 December 2026

Can two annotators, working apart, tag the same real lines with the same dimension? A
dimension they cannot apply the same way is not well defined. This is the inter-annotator
agreement method used to build schemas such as Universal Dependencies.

## Method

- **Lines (323).** 129 rule lines from five public hand-written VOICE.md files (lorisleiva,
  carloscuesta, auscaster, NousResearch autonovel, Jakeschincariol). 92 rules that people stated
  to Idiolect AI, one per person, sampled from recent profiles. 102 observed habits from Idiolect AI
  profiles, two per engine dimension. The annotators saw only an id and the text, shuffled.
- **Annotators.** Two independent model annotators (Claude Opus and Claude Sonnet), with the
  annotation guide (ANNOTATION.md) and no other context. One label per line: a dimension,
  `rule` (a style rule no dimension fits), or `not-style`.
- **Score.** Cohen's kappa. 0.8 or above is the usual bar for a usable category scheme.

## Results, round 1 (57 dimensions)

| Lines | n | Agreement | Kappa |
| --- | --- | --- | --- |
| All | 323 | 0.93 | 0.93 |
| Hand-written files | 129 | 0.90 | 0.89 |
| Stated rules | 92 | 0.93 | 0.93 |
| Observed habits | 102 | 0.98 | 0.98 |

- The annotators matched the engine's own dimension on 98 and 96 of the 102 observed habits.
- 13 lines fitted no dimension for both annotators (4%). Six of those were about not sounding
  machine-written; others were active voice, grammar, positive phrasing and jargon.
- Weak dimensions (one-vs-rest kappa): engagement 0.00, ask-form 0.57, uses-examples 0.66,
  content 0.76. Engagement and ask-form overlapped on questions to the reader. Content
  overlapped with not-style on subjects the person avoids.

## Changes

- Added five dimensions: `topics`, `figurative-language`, `syntax` (voice); `jargon`,
  `ai-tells` (words). 62 dimensions in all.
- Sharpened three boundaries: a request to act is `ask-form`; a question inviting a view or
  a choice is `engagement`; which subjects someone writes about is `topics`, not `content`.

## Results, round 2 (62 dimensions)

The 34 lines that were disputed or fitted nothing were tagged again, blind, by fresh
annotators with the revised guide.

- 22 of 34 now agree. Lines that fit no dimension fell from 13 to 0 agreed cases (2 single
  votes left, 0.6%).
- With the re-tagged lines substituted, agreement on the full set is 0.96 (kappa 0.96). This is
  an upper estimate: the lines both annotators agreed on in round 1 were not re-tagged.
- Still blurred: `ask-form` against `opening-move` and `engagement`; `content` against
  `closing-move`. Each has one or two cases.

## Limits

- Both annotators are Claude models, so they may share blind spots and agree more than two
  people would. The next round should use human annotators or a model from another vendor.
- Most dimensions appear only two to six times in 323 lines, so per-dimension kappa is a rough
  signal. A larger sample would test the rare ones.
- The five new dimensions have no profile coverage yet; they come only from these lines.
