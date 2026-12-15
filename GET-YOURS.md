# Get your VOICE.md

Three ways, from ten minutes by hand to one message to your agent.

## 1. From Idiolect AI (it already knows how you write)

If Idiolect AI is connected to your agent (Claude, ChatGPT, Cowork, Claude Code), paste this:

```text
Using Idiolect AI, read my Writing Profile: call view_writing_profile, then call it again
for each part (core_voice, convention, mark, never, polish). Then write my VOICE.md
following the spec at https://github.com/moshpit-labs/VOICE.md/blob/v0.1.0/SPEC.md:

- Start each line with Always, Usually, Sometimes or Never. Mark rules I stated myself (said).
- Merge lines that say the same thing. When two lines conflict, keep the more specific one.
- Put kinds of writing in their own sections (## Email, ## Chat, ...) and situations in ###.
- Keep ## Summary under 1,500 characters and the whole file under 2,000 words.
- Leave out habits marked "not sure yet" unless the rest of the profile backs them.
- Leave out my example pieces and anything that names another person.

Show me the file, then save it as ~/VOICE.md when I say yes.
```

Then add one line to your `CLAUDE.md` or `AGENTS.md`:

```markdown
When you write anything I will send as myself, follow ~/VOICE.md.
```

If your agent loads VOICE.md from its own workspace with a size cap, give it a copy that fits
whole, Summary and rules first:

```bash
npx voicemd fit ~/VOICE.md --max-chars 4000 > path/to/workspace/VOICE.md
```

Your Writing Profile keeps learning as you write; ask again any time for a fresh copy.

## 2. Let any agent interview you

```text
Interview me about how I write, one question at a time: how I open and close emails and
chat messages, how I ask for things, say no, apologise and disagree, my punctuation and
spelling, words I use a lot and words I never use. Ask me to paste two or three things I
wrote. Then write my VOICE.md following https://github.com/moshpit-labs/VOICE.md/blob/v0.1.0/SPEC.md,
marking what I told you (said).
```

## 3. By hand

Copy [templates/VOICE.md](templates/VOICE.md), fill in what is true, delete the rest.

## Check it

```bash
npx voicemd check ~/VOICE.md
```
