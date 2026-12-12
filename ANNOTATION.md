# Annotation guide: the Idiolect vocabulary v0.1

This guide defines each dimension well enough for two people to tag the same line the same way. It is how the vocabulary is tested (see research/), and how new dimensions are proposed: a new dimension needs lines that annotators agree on.

Each line below comes from a description of how a person writes. Tag each line with the ONE dimension it is mainly about.

Rules:
1. Pick the single dimension the line is mainly about. If it touches two, pick the one an agent would need to look up to follow it.
2. A line about a specific punctuation mark, emoji, or how often a mark appears: use the most specific marks or form dimension (emoji for emoji; mark-rate for how often a mark like !, em dash, ; appears or never appears).
3. A line banning or requiring specific words or phrases: avoided-word if banned, pet-word if favoured, own-term if it fixes how a name or term is written.
4. Use 'rule' only when the line is a style instruction that fits no dimension.
5. Use 'not-style' when the line is not about how the person writes (facts about them, workflow, file usage, what to research).
6. Judge by meaning, not by keywords. Do not explain; just tag.

## Dimensions

### voice: How the writer sounds: rhythm, certainty, tone, where the point goes.
- rhythm: Sentence and paragraph length, and how much they vary.
- certainty: How sure the writer sounds: hedged, plain or firm, and how they separate what is known from what is expected.
- point-position: Where the main point sits: first, or after context and reasons. Values: first, after-context.
- opening-move: How the body starts after any greeting: the point, context, an aside or a joke. Values: point, context, aside, joke, thanks.
- closing-move: How the body ends before any sign-off: a next step, thanks, a feeling or a summary. Values: next-step, thanks, feeling, summary.
- gives-reason: Whether the writer gives a reason for their point.
- tone: Overall tone: warm, dry, blunt, formal, playful, and when it shifts.
- persona: Who the writer speaks as: personally accountable, part of a team, an expert.
- engagement: How the writer brings the reader in, beyond asking them to do something: shared history, questions that invite the reader's view, choices, invitations to reply.
- humour: Whether and how the writer jokes: dry one-liners, self-deprecation, teasing.
- content: What the writer includes or leaves out of a piece in a given situation (a reason, a next step, a personal note). Which subjects they write about at all is topics.
- register-shift: How the writing changes under pressure: escalating a complaint, delivering bad news, being criticised.
- topics: Subjects the person writes about, and subjects they never touch in a given place (politics, clients, numbers they cannot share).
- figurative-language: Metaphor, simile, idiom and other figures: used freely, sparingly or never.
- syntax: Grammar choices: active or passive voice, positive or negative phrasing, strict or loose grammar.

### acts: How the writer performs speech acts: asking, thanking, offering, apologising, refusing, disagreeing.
- ask-form: How a request for the reader to do something is phrased: a direct imperative, a question, or a statement of need. Questions that invite a view or a choice are engagement. Values: imperative, question, statement.
- ask-please: Whether requests carry "please".
- ask-reason: Whether requests come with a reason.
- ask-cushion: Whether requests give the reader an out ("if you have time", "no worries if not").
- ask-thanks-ahead: Whether the writer thanks the reader before they have done what was asked.
- thanks-form: How the writer thanks: briefly, warmly, or for something specific. Values: brief, warm, specific.
- offer-form: How the writer offers help: "I'll send it" or "happy to send it if useful". Values: commit, conditional.
- apology-word: How the writer apologises: "sorry", "apologies", "my bad".
- apology-explains: Whether an apology comes with an explanation.
- refusal-directness: Whether a refusal says "I can't" outright or implies it.
- refusal-reason: Whether a refusal gives a reason.
- refusal-regret: Whether a refusal says sorry or unfortunately.
- refusal-alternative: Whether a refusal offers another option or a later time.
- disagreement-form: How the writer disagrees: directly, softened, or by asking a question. Values: direct, softened, question.
- disagreement-reason: Whether a disagreement comes with a reason.

### reasoning: How the writer argues and explains: weighing options, using examples and analogies, glossing terms.
- weighs-options: Lays out options and trade-offs before landing on a view, or states a view straight.
- uses-examples: Backs claims with concrete examples, analogies or references, or keeps to plain claims.
- glosses-terms: Explains terms inline ("i.e.", "e.g.") or assumes the reader knows them.

### form: The shape of a piece: greeting, sign-off, length, layout and platform conventions.
- greeting: How a piece opens: "Hi <name>,", "Hey", a bare name, or nothing.
- sign-off: How a piece ends: the closing word and the name, or nothing.
- length: Typical length of a piece of this kind.
- formatting: Paragraphing, lists, headings and line breaks.
- emoji: Whether and how often emoji appear.
- links: How links are placed and introduced.
- mentions: How people and accounts are mentioned (@name).
- hashtags: Whether hashtags are used.
- hashtag-place: Where hashtags go: inline or at the end. Values: inline, end.

### marks: Punctuation, spelling and typography.
- spelling: Spelling variety, as a BCP 47 tag (en-GB, en-US).
- contractions: Contractions (don't) or full forms (do not), or a mix. Values: contracted, full, mixed.
- sentence-start: Whether sentences start with a capital letter. Values: capital, lower, mixed.
- first-person-i: Whether the pronoun I is written as a capital. Values: capital, lower.
- message-ending: How a message ends: a full stop, no mark, an emoticon.
- end-mark-repeat: Single or repeated ! and ? ("!!", "??"). Values: single, repeated.
- space-after-end: One or two spaces after a full stop. Values: one, two.
- space-before-mark: Whether a space comes before ! ? : ; (as in French). Values: none, space.
- numbers: Numbers below ten as words or digits. Values: words, digits, mixed.
- apostrophe: Straight (') or curly (’) apostrophes. Values: straight, curly.
- quotation-marks: Which quotation marks: straight or curly, double or single.
- opening-mark: Inverted opening marks (¿ ¡) where the language uses them.
- mark-rate: How often a mark appears (exclamation marks, em dashes, semicolons, brackets, emoticons, ellipses, capitals for emphasis), including never.
- known-slips: Personal slips and typos the writer makes that an agent must not copy.

### words: Vocabulary: the writer's favourite, own and banned words.
- pet-word: Words and phrases the writer uses far more than most people.
- own-term: The writer's own terms, written their way (product names, house words).
- avoided-word: Words the writer never uses.
- jargon: How much technical, corporate or academic vocabulary the writer uses, and which kind.
- ai-tells: Patterns that make writing read as machine-written, which the person rejects: generic phrasing, filler, empty specificity, stock structures.

### rule: Stated rules that fit no named dimension.
- rule: A rule the person stated that no other dimension names. Always marked (said).

- not-style: not about how the person writes.