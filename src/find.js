// Finds the VOICE.md files that apply to a folder, in the spec's discovery order.
import { existsSync, readFileSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { parse } from "./parse.js";

const NAMES = ["VOICE.md", "voice.md"];
const LINKS = ["AGENTS.md", "CLAUDE.md"];

function fileIn(dir) {
  for (const n of NAMES) {
    const p = join(dir, n);
    if (existsSync(p) && statSync(p).isFile()) return p;
  }
  return null;
}

function kindOf(path, fallback) {
  try {
    const k = parse(readFileSync(path, "utf8")).frontMatter?.kind;
    return k === "personal" || k === "team" ? k : fallback;
  } catch {
    return fallback;
  }
}

/** A VOICE.md path an instructions file links to, e.g. "follow ~/VOICE.md". */
export function linkedFrom(instructionsPath, home = homedir()) {
  const text = readFileSync(instructionsPath, "utf8");
  const m = text.match(/(?:^|[\s(`"'])((?:~|\.{1,2})?\/?[\w./-]*\b(?:VOICE|voice)\.md)\b/);
  if (!m) return null;
  const raw = m[1];
  const p = raw.startsWith("~") ? join(home, raw.slice(1)) : resolve(dirname(instructionsPath), raw);
  return existsSync(p) ? p : null;
}

/**
 * Returns { team, personal }: the paths an agent working in `cwd` should use, or null.
 * Order: a file linked from AGENTS.md or CLAUDE.md; the nearest VOICE.md walking up from cwd;
 * then the home and agent config folders. The first match wins for each kind.
 */
export function find(cwd = process.cwd(), { home = homedir() } = {}) {
  const found = { team: null, personal: null };
  const take = (path, fallback) => {
    if (!path) return;
    const kind = kindOf(path, fallback);
    if (!found[kind]) found[kind] = path;
  };
  let dir = resolve(cwd);
  const homeDir = resolve(home);
  const stops = [];
  while (true) {
    stops.push(dir);
    if (dir === homeDir) break;
    const up = dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  for (const d of stops) {
    for (const n of LINKS) {
      const p = join(d, n);
      if (existsSync(p)) take(linkedFrom(p, home), d === homeDir ? "personal" : "team");
    }
  }
  for (const d of stops) if (d !== homeDir) take(fileIn(d), "team");
  for (const d of [homeDir, join(homeDir, ".config", "agents"), join(homeDir, ".claude"), join(homeDir, ".codex")]) {
    take(fileIn(d), "personal");
  }
  return found;
}
