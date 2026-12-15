// The plugin's logic, kept free of OpenClaw imports so it can be tested on its own.
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fit } from "voicemd";

export const VOICE_FILE = "VOICE.md";
export const DEFAULT_MAX_CHARS = 4000;
const MAX_READ_BYTES = 1024 * 1024;

/** Tells the agent what the file is for. Same wording as the OpenClaw core proposal. */
export const GUIDANCE =
  "VOICE.md: how the user writes. Follow it for text sent or posted as the user, such as messages from their accounts or email drafts; not for your own replies.";

/**
 * True when the run is not the user's own conversation: a sub-agent, a scheduled job, a group
 * or a channel. Mirrors how OpenClaw keeps MEMORY.md out of those sessions: an explicit chat
 * type wins, otherwise the session key decides, and a key it cannot read counts as private.
 */
export function isSharedSession(sessionKey, chatType) {
  const raw = typeof sessionKey === "string" ? sessionKey.trim().toLowerCase() : "";
  const parts = raw.split(":");
  const rest = parts[0] === "agent" && parts.length >= 3 ? parts.slice(2).join(":") : raw;
  if (raw.startsWith("subagent:") || rest.startsWith("subagent:") || rest.startsWith("cron:")) return true;
  const type = chatType ?? chatTypeFromKey(rest);
  return type === "group" || type === "channel";
}

const PEER_KINDS = new Set(["direct", "dm", "group", "channel"]);

// Same reading as OpenClaw's deriveSessionChatTypeFromKey for keys without the agent prefix.
function chatTypeFromKey(key) {
  if (!key) return "unknown";
  const parts = key.split(":");
  const legacy = legacyChatType(key);
  if (parts[0] !== "agent") {
    const shapes = [
      (parts[0] === "direct" || parts[0] === "dm") && Boolean(parts[1]),
      Boolean(parts[0] && PEER_KINDS.has(parts[1]) && parts[2]),
      Boolean(parts[0] && parts[1] && PEER_KINDS.has(parts[2]) && parts[3]),
      Boolean(legacy),
    ];
    // A key that fits more than one shape is ambiguous, and only the legacy reading counts.
    if (shapes.filter(Boolean).length <= 1) {
      const canonical = canonicalChatType(parts);
      if (canonical) return canonical;
    }
  }
  return legacy ?? "unknown";
}

function canonicalChatType(parts) {
  let kind;
  let start;
  if (parts[0] === "direct" || parts[0] === "dm") [kind, start] = [parts[0], 1];
  else if (parts[0] && PEER_KINDS.has(parts[1])) [kind, start] = [parts[1], 2];
  else if (parts[0] && parts[1] && PEER_KINDS.has(parts[2])) [kind, start] = [parts[2], 3];
  if (!kind || !parts[start]) return undefined;
  return kind === "direct" || kind === "dm" ? "direct" : kind;
}

function legacyChatType(key) {
  if (/^group:[^:]+(?::.*)?$/u.test(key)) return "group";
  if (/^channel:[^:]+(?::.*)?$/u.test(key)) return "channel";
  if (/^(?:whatsapp:)?[^:]+@g\.us$/.test(key)) return "group";
  if (/^discord:(?:[^:]+:)?guild-[^:]+:channel-[^:]+$/.test(key)) return "channel";
  return undefined;
}

/**
 * Reads <workspace>/VOICE.md (exact name, never voice.md) and returns the bootstrap file to
 * add, shortened to `maxChars` with the guidance line first. Returns null when there is none.
 */
export async function voiceBootstrapFile(workspaceDir, { maxChars = DEFAULT_MAX_CHARS } = {}) {
  let names;
  try {
    names = await readdir(workspaceDir);
  } catch {
    return null;
  }
  if (!names.includes(VOICE_FILE)) return null;
  const file = path.join(workspaceDir, VOICE_FILE);
  try {
    const info = await stat(file);
    if (!info.isFile() || info.size > MAX_READ_BYTES) return null;
  } catch {
    return null;
  }
  const text = await readFile(file, "utf8");
  if (!text.trim()) return null;
  const room = Math.max(200, maxChars - GUIDANCE.length - 2);
  const body = fit(text, { maxChars: room }).text.trimEnd();
  return { name: VOICE_FILE, path: file, content: `${GUIDANCE}\n\n${body}`, missing: false };
}

/** The agent:bootstrap hook. Adds VOICE.md in the user's own chats when the host does not. */
export function createBootstrapHook(getConfig = () => ({})) {
  return async (event) => {
    const context = event?.context;
    if (!context?.workspaceDir || !Array.isArray(context.bootstrapFiles)) return;
    if (context.bootstrapFiles.some((file) => file?.name === VOICE_FILE && !file.missing)) return;
    if (isSharedSession(context.sessionKey, context.chatType)) return;
    const config = getConfig() ?? {};
    const voice = await voiceBootstrapFile(context.workspaceDir, { maxChars: config.maxChars });
    if (!voice) return;
    context.bootstrapFiles = [...context.bootstrapFiles.filter((file) => file?.name !== VOICE_FILE), voice];
  };
}
