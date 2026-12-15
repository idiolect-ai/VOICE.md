# Get your VOICE.md

Three ways, from ten minutes by hand to one message to your agent.

## 1. From Idiolect AI (it already knows how you write)

If Idiolect AI is connected to your agent (Claude, ChatGPT, Cowork, Claude Code), paste this:

```text
Using Idiolect AI, get my VOICE.md: call view_writing_profile with format voice_md.
Show me the file, then save it as ~/VOICE.md when I say yes.
```

Idiolect AI writes the file itself, at the current spec version, from the profile it keeps.

Then add one line to your `CLAUDE.md` or `AGENTS.md`:

```markdown
When you write anything I will send as myself, follow ~/VOICE.md.
```

If your agent loads VOICE.md from its own workspace with a size cap, give it a copy that fits
whole, Summary and rules first:

```bash
npx voicemd fit ~/VOICE.md --max-chars 4000 > path/to/workspace/VOICE.md
```

A saved file stops where you saved it. Your Writing Profile keeps learning as you write, and
Idiolect AI writes each file at the current spec version, so the profile is the copy that stays
current. To use it that way instead of a saved file:

- **An agent with Idiolect AI connected** can read the current file each time it writes: tell it
  to call `view_writing_profile` with `format: voice_md` instead of reading ~/VOICE.md.
- **A tool that can fetch** can get the current file from the `refresh` link in the file's front
  matter, with an Idiolect AI API key ([SPEC §3.5](SPEC.md#35-refresh)). If you turn on Public
  for your Voice Card in Idiolect AI, the same link works without a key, for anyone who has it.

## 2. Let any agent interview you

```text
Interview me about how I write, one question at a time: how I open and close emails and
chat messages, how I ask for things, say no, apologise and disagree, my punctuation and
spelling, words I use a lot and words I never use. Ask me to paste two or three things I
wrote. Then write my VOICE.md following https://github.com/moshpit-labs/VOICE.md/blob/v0.3.0/SPEC.md,
marking what I told you (said).
```

## 3. By hand

Copy [templates/VOICE.md](templates/VOICE.md), fill in what is true, delete the rest.

## Check it

```bash
npx voicemd check ~/VOICE.md
```
