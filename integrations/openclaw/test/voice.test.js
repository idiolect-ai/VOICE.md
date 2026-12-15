import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import plugin from "../index.js";
import { GUIDANCE, VOICE_FILE, createBootstrapHook, isSharedSession, voiceBootstrapFile } from "../voice.js";

const voice = (lines = 3) =>
  `# Priya's voice\n\nUse this whenever you write something Priya will send as herself.\n\n## Summary\n\n${"- **Always** lead with the point. (said)\n".repeat(lines)}`;

function workspace(files) {
  const dir = mkdtempSync(join(tmpdir(), "voicemd-openclaw-"));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  return dir;
}

async function run(context, config) {
  const event = { type: "agent", action: "bootstrap", context: { bootstrapFiles: [], ...context } };
  await createBootstrapHook(() => config)(event);
  return event.context.bootstrapFiles;
}

test("the user's own chats are private; groups, channels, sub-agents and cron are not", () => {
  const own = ["agent:main:main", "agent:main:whatsapp:direct:+4477", "agent:main:telegram:acct:dm:42", "main", undefined];
  const shared = [
    "agent:main:whatsapp:group:120363@g.us",
    "agent:main:discord:channel:99",
    "agent:main:slack:acct:channel:C1",
    "agent:main:subagent:abc",
    "subagent:abc",
    "agent:main:cron:daily",
    "agent:main:group:family",
    "agent:main:120363@g.us",
    "agent:main:discord:guild-1:channel-2",
  ];
  for (const key of own) assert.equal(isSharedSession(key), false, String(key));
  for (const key of shared) assert.equal(isSharedSession(key), true, key);
  assert.equal(isSharedSession("agent:main:main", "group"), true, "an explicit chat type wins");
  assert.equal(isSharedSession("agent:main:whatsapp:group:1", "direct"), false);
  assert.equal(isSharedSession("agent:main:dm:group:x"), false, "ambiguous keys read as unknown, like OpenClaw");
});

test("adds VOICE.md with the guidance line in the user's own chat", async () => {
  const dir = workspace({ [VOICE_FILE]: voice() });
  const files = await run({ workspaceDir: dir, sessionKey: "agent:main:main" });
  assert.equal(files.length, 1);
  assert.equal(files[0].name, VOICE_FILE);
  assert.equal(files[0].path, join(dir, VOICE_FILE));
  assert.ok(files[0].content.startsWith(`${GUIDANCE}\n\n# Priya's voice`));
});

test("leaves VOICE.md out of groups, sub-agents and cron", async () => {
  const dir = workspace({ [VOICE_FILE]: voice() });
  for (const sessionKey of ["agent:main:whatsapp:group:1@g.us", "agent:main:subagent:x", "agent:main:cron:y"]) {
    assert.deepEqual(await run({ workspaceDir: dir, sessionKey }), [], sessionKey);
  }
});

test("shortens a long file to the cap, Summary first", async () => {
  const dir = workspace({ [VOICE_FILE]: `${voice(2)}\n## Email\n\n${"- **Sometimes** a long habit line that takes room.\n".repeat(400)}` });
  const [file] = await run({ workspaceDir: dir, sessionKey: "agent:main:main" }, { maxChars: 1000 });
  assert.ok(file.content.length <= 1000, `${file.content.length}`);
  assert.match(file.content, /## Summary/);
});

test("does nothing when the host already loads VOICE.md, or there is no exact-name file", async () => {
  const native = { name: VOICE_FILE, path: "/w/VOICE.md", content: "native", missing: false };
  const dir = workspace({ [VOICE_FILE]: voice() });
  assert.deepEqual(await run({ workspaceDir: dir, sessionKey: "agent:main:main", bootstrapFiles: [native] }), [native]);
  const lower = workspace({ "voice.md": voice() });
  assert.deepEqual(await run({ workspaceDir: lower, sessionKey: "agent:main:main" }), []);
  assert.equal(await voiceBootstrapFile(workspace({})), null);
  assert.equal(await voiceBootstrapFile(workspace({ [VOICE_FILE]: "  \n" })), null);
});

test("registers one agent:bootstrap hook", () => {
  const calls = [];
  plugin.register({ pluginConfig: {}, registerHook: (...args) => calls.push(args) });
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], "agent:bootstrap");
  assert.equal(typeof calls[0][1], "function");
  assert.equal(calls[0][2].name, "voicemd-workspace-file");
});
