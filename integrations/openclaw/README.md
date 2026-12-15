# VOICE.md for OpenClaw

Your OpenClaw agent sends WhatsApp, Signal and iMessage messages, emails and posts as you.
This plugin makes them sound like you: it loads `VOICE.md` from your workspace in your own
chats, so the agent follows how you write when it writes as you, and not in its own replies.

```bash
openclaw plugins install npm:openclaw-voicemd
openclaw plugins enable voicemd
```

Then put your `VOICE.md` in the workspace root (`~/.openclaw/workspace/VOICE.md`), next to
`USER.md`. No file, no change. [Get yours](https://github.com/moshpit-labs/VOICE.md/blob/main/GET-YOURS.md)
by hand, from an interview with any agent, or from a tool that learns how you write.

## What it does

| Session | VOICE.md |
| --- | --- |
| Your own chats (main session, your DMs) | Loaded |
| Group chats and shared channels | Left out, so others cannot make the agent write as you |
| Sub-agents and scheduled jobs | Left out |

- It reads only `VOICE.md` in upper case, never `voice.md`.
- It loads up to 4,000 characters. A longer file is shortened with its Summary, the rules
  you stated and its Always and Never lines kept first, instead of cut in the middle.
- One line tells the agent what the file is for: text sent or posted as you, not its own replies.
- When OpenClaw loads `VOICE.md` itself, the plugin steps aside.

## Settings

```json5
{ plugins: { entries: { voicemd: { config: { maxChars: 4000 } } } } }
```

## Develop

```bash
npm test
```

To try a local copy, install it with `openclaw plugins install ./integrations/openclaw` after
`npm install`; OpenClaw does not load dependencies linked from outside the package folder.
