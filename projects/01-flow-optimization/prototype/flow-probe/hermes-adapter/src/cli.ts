/*
 * cli.ts — entry point for the FlowProbe Hermes bridge.
 *
 * Usage:
 *   flowprobe-hermes --observer python/observer.py --runs-dir ./runs
 *   node dist/cli.js --observer python/observer.py --runs-dir ./runs
 *
 * Reads FLOWPROBE_RUNS_DIR from env when --runs-dir is not given. Generates
 * a fresh session_id ULID on each invocation. Spawns the observer, drains
 * stdout, and prints the closing sha256 hash of the produced JSONL.
 */

import { randomBytes } from "node:crypto";
import { HermesBridge } from "./bridge.ts";

interface CliArgs {
  observer?: string;
  runsDir?: string;
  pythonPath?: string;
  sessionId?: string;
  harness?: string;
  recipeName?: string;
  recipeCommit?: string;
  help: boolean;
}

function parseArgs(argv: readonly string[]): CliArgs {
  const out: CliArgs = { help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") {
      out.help = true;
      continue;
    }
    const next = argv[i + 1];
    switch (a) {
      case "--observer":
        if (next !== undefined) {
          out.observer = next;
          i++;
        }
        break;
      case "--runs-dir":
        if (next !== undefined) {
          out.runsDir = next;
          i++;
        }
        break;
      case "--python":
        if (next !== undefined) {
          out.pythonPath = next;
          i++;
        }
        break;
      case "--session-id":
        if (next !== undefined) {
          out.sessionId = next;
          i++;
        }
        break;
      case "--harness":
        if (next !== undefined) {
          out.harness = next;
          i++;
        }
        break;
      case "--recipe-name":
        if (next !== undefined) {
          out.recipeName = next;
          i++;
        }
        break;
      case "--recipe-commit":
        if (next !== undefined) {
          out.recipeCommit = next;
          i++;
        }
        break;
      default:
        break;
    }
  }
  return out;
}

function printHelp(): void {
  process.stdout.write(
    [
      "flowprobe-hermes — TypeScript bridge for the FlowProbe Hermes adapter.",
      "",
      "USAGE",
      "  flowprobe-hermes --observer <observer.py> [--runs-dir <dir>]",
      "",
      "OPTIONS",
      "  --observer <path>       Path to python/observer.py (required).",
      "  --runs-dir <dir>        Override FLOWPROBE_RUNS_DIR (default: env var).",
      "  --python <path>         Override the Python interpreter (default: 'python').",
      "  --session-id <id>       Override the session ULID (default: random 26-char).",
      "  --harness <name>        Override the harness label (default: 'hermes').",
      "  --recipe-name <name>    Override recipe name (default: 'hermes-agent').",
      "  --recipe-commit <sha>   Override recipe commit (default: pinned 530028c).",
      "  -h, --help              Print this message.",
      "",
      "ENV",
      "  FLOWPROBE_RUNS_DIR      Default runs directory (default: cwd).",
      "  HERMES_RECIPE           Forwarded to observer.py as recipe (read by observer only).",
      "  HERMES_USER_INPUT       Forwarded to observer.py (read by observer only).",
      "",
    ].join("\n"),
  );
}

function genSessionId(): string {
  // Crockford base32 26-char ULID (matches common's ulid() output).
  // Time portion encodes ms-since-epoch; randomness fills the 80-bit suffix.
  const alphabet = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  let now = Date.now();
  let time = "";
  for (let i = 9; i >= 0; i--) {
    const mod = now % 32;
    time = alphabet[mod] + time;
    now = (now - mod) / 32;
    if (now === 0 && i <= 4) {
      for (let j = i - 1; j >= 0; j--) time = "0" + time;
      break;
    }
  }
  time = time.slice(0, 10);
  const buf = randomBytes(16);
  let rand = "";
  for (let i = 0; i < 16; i++) {
    rand += alphabet[(buf[i] ?? 0) % 32];
  }
  return time + rand;
}

async function main(argv: readonly string[]): Promise<number> {
  const args = parseArgs(argv);
  if (args.help) {
    printHelp();
    return 0;
  }
  if (!args.observer) {
    // Issue 17 fix: name the canonical observer path (`python/observer.py`)
    // so operators know where the bridge expects to find it. The path is
    // printed in --help as the example value, so this keeps the two in sync.
    process.stderr.write(
      "flowprobe-hermes: --observer is required (path to python/observer.py, try --help)\n",
    );
    return 2;
  }
  const runsDir = args.runsDir ?? process.env["FLOWPROBE_RUNS_DIR"] ?? ".";
  const sessionId = args.sessionId ?? genSessionId();

  const bridge = new HermesBridge({
    pythonPath: args.pythonPath ?? "python",
    observerScriptPath: args.observer,
    runsDir,
    sessionId,
    ...(args.harness !== undefined ? { harness: args.harness } : {}),
    ...(args.recipeName !== undefined ? { recipeName: args.recipeName } : {}),
    ...(args.recipeCommit !== undefined ? { recipeCommit: args.recipeCommit } : {}),
  });

  bridge.on("event", () => {
    // Quiet by default; eval-runner reads the JSONL, not stdout chatter.
  });
  bridge.on("parse-error", (e) => {
    process.stderr.write(`flowprobe-hermes: ${e.message}\n`);
  });
  bridge.on("stderr", (chunk) => {
    process.stderr.write(`[observer] ${chunk}`);
  });

  await bridge.start();
  await bridge.waitForChildExit();
  const hash = await bridge.stop();
  process.stdout.write(`${hash}\n`);
  return 0;
}

const isMain = (() => {
  if (typeof process === "undefined") return false;
  const argv1 = process.argv[1];
  if (!argv1) return false;
  return import.meta.url === `file:///${argv1.replace(/\\/g, "/")}`;
})();

if (isMain) {
  main(process.argv.slice(2)).then(
    (code) => {
      process.exit(code);
    },
    (err) => {
      process.stderr.write(`flowprobe-hermes: ${(err as Error).message}\n`);
      process.exit(1);
    },
  );
}

export { main, parseArgs, printHelp };
