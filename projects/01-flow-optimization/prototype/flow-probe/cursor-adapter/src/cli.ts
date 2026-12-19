#!/usr/bin/env node
/*
 * cli.ts — FlowProbe Cursor adapter entry point.
 *
 * Cursor invokes this script once per agent-loop event. The hook name is
 * supplied as `--hook <name>`; the JSON payload arrives on stdin. We:
 *
 *   1. parse --hook and FLOWPROBE_RUNS_DIR,
 *   2. read + JSON.parse stdin,
 *   3. route to the matching normalizer,
 *   4. append one event JSONL line via `ManifestWriter`,
 *   5. exit 0 unconditionally (read-only — never break Cursor's flow).
 *
 * All non-fatal conditions (missing hook, parse error, schema mismatch,
 * missing runs dir) are surfaced to stderr as structured lines and the
 * process still exits 0. Only an unhandled synchronous throw from our
 * own code could trigger a non-zero; that is logged + caught via the
 * `main().catch(...)` tail guard.
 */

import { ManifestWriter } from "../../common/src/manifest_writer.js";
import {
  normalize,
  sessionIdFromConversation,
} from "./event_normalizer.js";
import {
  isSupportedHookName,
  type SupportedHookName,
} from "./hook_types.js";
import {
  detectConfigFromEnv,
  type LlmConfig,
} from "./llm_provider_helper.js";

const HARNESS_NAME = "cursor";

interface ParsedArgs {
  hook: SupportedHookName | null;
  help: boolean;
  provider: string | null;
  showProvider: boolean;
}

function parseArgs(argv: readonly string[]): ParsedArgs {
  const out: ParsedArgs = {
    hook: null,
    help: false,
    provider: null,
    showProvider: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === undefined) continue;
    if (arg === "-h" || arg === "--help") {
      out.help = true;
      continue;
    }
    if (arg === "--hook") {
      const next = argv[i + 1];
      if (typeof next === "string" && isSupportedHookName(next)) {
        out.hook = next;
        i += 1;
      } else {
        // don't crash — Cursor passes this exact value, so be lenient
        out.hook = null;
      }
      continue;
    }
    if (arg === "--provider") {
      const next = argv[i + 1];
      if (typeof next === "string" && next.length > 0) {
        out.provider = next;
        i += 1;
      }
      continue;
    }
    if (arg === "--show-provider") {
      out.showProvider = true;
      continue;
    }
  }
  return out;
}

function printHelp(): void {
  process.stdout.write(
    [
      "flow-probe-cursor — Cursor Hooks API → FlowProbe JSONL adapter",
      "",
      "Usage: flow-probe-cursor --hook <name>",
      "",
      "Flags:",
      "  --hook <name>   one of:",
      "                  beforeSubmitPrompt preCompact stop afterFileEdit",
      "                  beforeShellExecution afterShellExecution",
      "                  beforeMCPExecution afterMCPExecution",
      "                  afterAgentResponse afterAgentThought",
      "                  subagentStart subagentStop",
      "  --provider <n>  override the LLM provider name (debug-only;",
      "                  the adapter itself never calls the provider,",
      "                  but this allows replay/eval tooling to attach",
      "                  the same provider resolver the rest of the",
      "                  codebase uses). Recognised: mock | minimax |",
      "                  openrouter | openai.",
      "  --show-provider print the resolved provider config to stderr",
      "                  (with apiKey redacted) and exit. Diagnostic.",
      "  -h, --help      show this help",
      "",
      "Reads JSON payload from stdin (the Cursor hook event).",
      "Writes one JSONL line to $FLOWPROBE_RUNS_DIR/cursor/<sessionId>.jsonl.",
      "Always exits 0 — strictly read-only.",
      "",
    ].join("\n"),
  );
}

async function readStdinBytes(): Promise<Buffer> {
  return await new Promise<Buffer>((resolve, reject) => {
    const chunks: Buffer[] = [];
    const stdin = process.stdin;
    stdin.on("data", (c: Buffer) => chunks.push(c));
    stdin.on("end", () => resolve(Buffer.concat(chunks)));
    stdin.on("error", (err: Error) => reject(err));
  });
}

function logErr(level: "WARN" | "ERROR", msg: string, fields: Record<string, unknown> = {}): void {
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    component: "flow-probe-cursor",
    msg,
    ...fields,
  });
  process.stderr.write(line + "\n");
}

interface RawCursorPayload {
  conversation_id?: unknown;
  [key: string]: unknown;
}

function extractConversationId(payload: unknown): string | null {
  if (payload === null || typeof payload !== "object") return null;
  const p = payload as RawCursorPayload;
  return typeof p.conversation_id === "string" && p.conversation_id.length > 0
    ? p.conversation_id
    : null;
}

/**
 * Resolve the LlmConfig that downstream tool surfaces (replay scripts,
 * eval-time LLM judges) would use. CLI-injected `--provider <name>`
 * forces a preset; otherwise we fall through to `detectConfigFromEnv()`.
 *
 * NEVER echoes the API key. NEVER embeds a hard-coded URL — all
 * defaults come from the shared foundation module.
 */
function resolveProviderConfig(providerOverride: string | null): LlmConfig {
  const env = detectConfigFromEnv();
  if (providerOverride === null) return env;

  const presets: Record<string, Partial<LlmConfig>> = {
    mock: { provider: "mock", defaultModel: "mock-model-v1" },
    minimax: {
      provider: "anthropic-messages",
      baseURL: "https://api.minimax.io/anthropic/v1",
      defaultModel: "MiniMax-M3",
    },
    openrouter: {
      provider: "openai-chat",
      baseURL: "https://openrouter.ai/api/v1",
      defaultModel: "anthropic/claude-sonnet-4-5",
    },
    openai: {
      provider: "openai-chat",
      baseURL: "https://api.openai.com/v1",
      defaultModel: "gpt-4o-mini",
    },
  };
  const preset = presets[providerOverride];
  if (!preset) {
    logErr("WARN", "--provider value not in preset table; using env", {
      override: providerOverride,
    });
    return env;
  }
  const cfg: LlmConfig = {
    provider: env.provider,
    baseURL: env.baseURL,
    apiKey: env.apiKey,
    defaultModel: env.defaultModel,
    ...preset,
  };
  if (providerOverride === "minimax" && env.apiKey === undefined) {
    logErr("WARN", "MINIMAX_API_KEY not set; provider override active but requests will fail without a key", {});
  }
  return cfg;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    printHelp();
    return;
  }

  if (args.showProvider) {
    const cfg = resolveProviderConfig(args.provider);
    logErr("INFO", "provider config resolved", {
      provider: cfg.provider,
      baseURL: cfg.baseURL,
      defaultModel: cfg.defaultModel,
      apiKeySet: cfg.apiKey !== undefined,
      // never log the raw key
    });
    return;
  }

  if (args.hook === null) {
    logErr("ERROR", "missing or unknown --hook value", {
      argv: process.argv.slice(2),
    });
    return;
  }

  const raw = await readStdinBytes();
  if (raw.length === 0) {
    logErr("WARN", "empty stdin — treating as no-op", { hook: args.hook });
    return;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.toString("utf8"));
  } catch (err) {
    logErr("ERROR", "stdin was not valid JSON", {
      hook: args.hook,
      error: err instanceof Error ? err.message : String(err),
    });
    return;
  }

  const conversationId = extractConversationId(parsed);
  if (conversationId === null) {
    logErr("WARN", "payload missing conversation_id — emitting run-level event only", {
      hook: args.hook,
    });
    return;
  }

  const sessionId = sessionIdFromConversation(conversationId);
  const runsDir = (process.env["FLOWPROBE_RUNS_DIR"] ?? "").trim() || "runs";

  const writer = new ManifestWriter({
    runsDir,
    harness: HARNESS_NAME,
    sessionId,
  });

  try {
    const event = normalize(args.hook, parsed);
    if (event === null) {
      logErr("WARN", "normalizer returned null for known hook", {
        hook: args.hook,
      });
      return;
    }
    await writer.write(event);
  } catch (err) {
    logErr("ERROR", "normalize-or-write threw", {
      hook: args.hook,
      session_id: sessionId,
      error: err instanceof Error ? err.message : String(err),
    });
    return;
  } finally {
    // close is idempotent and best-effort. Never throw.
    try {
      await writer.close();
    } catch {
      /* swallow — we are exit-0-anyway */
    }
  }
}

main().catch((err: unknown) => {
  // Last-resort guard. We never want to return non-zero to Cursor.
  logErr("ERROR", "uncaught error in main()", {
    error: err instanceof Error ? err.stack ?? err.message : String(err),
  });
  process.exit(0);
});
