#!/usr/bin/env node
/*
 * cli.ts — FlowProbe Claude Code adapter entry point.
 *
 * Claude Code invokes this script once per agent-loop event. Claude Code
 * does NOT supply a separate `--hook` flag — the `hook_event_name` field
 * on the JSON payload IS the hook identifier, so we route from there.
 * We:
 *
 *   1. read + JSON.parse stdin,
 *   2. verify `hook_event_name` is supported,
 *   3. route to the matching normalizer,
 *   4. append one event JSONL line via `ManifestWriter`,
 *   5. exit 0 unconditionally (read-only — never break the agent loop).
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
  sessionIdFromClaude,
} from "./event_normalizer.js";
import {
  isSupportedHookName,
  type SupportedHookName,
} from "./hook_types.js";

const HARNESS_NAME = "claude-code";

interface ParsedArgs {
  hook: SupportedHookName | null;
  help: boolean;
}

function parseArgs(argv: readonly string[]): ParsedArgs {
  const out: ParsedArgs = { hook: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === undefined) continue;
    if (arg === "-h" || arg === "--help") {
      out.help = true;
      continue;
    }
    if (arg === "--hook") {
      // Claude Code does not pass --hook — but we accept it for parity
      // with cursor-adapter and for manual testing via shell pipelines.
      const next = argv[i + 1];
      if (typeof next === "string" && isSupportedHookName(next)) {
        out.hook = next;
        i += 1;
      } else {
        out.hook = null;
      }
      continue;
    }
  }
  return out;
}

function printHelp(): void {
  process.stdout.write(
    [
      "flow-probe-claude-code — Claude Code Hooks → FlowProbe JSONL adapter",
      "",
      "Usage: flow-probe-claude-code [<--hook name>]",
      "",
      "Reads a Claude Code hook payload (JSON) from stdin. The",
      "`hook_event_name` field selects which FlowProbe event type to emit.",
      "An optional `--hook <name>` is accepted (overrides payload)",
      "for manual testing via shell pipelines.",
      "",
      "Supported hooks:",
      "  SessionStart, UserPromptSubmit, PreToolUse, PostToolUse,",
      "  PostToolUseFailure, PreCompact, SessionEnd, Notification,",
      "  Stop, SubagentStop",
      "",
      "Writes one JSONL line to",
      "  $FLOWPROBE_RUNS_DIR/claude-code/<sessionId>.jsonl",
      "",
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

function logErr(
  level: "WARN" | "ERROR",
  msg: string,
  fields: Record<string, unknown> = {},
): void {
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    component: "flow-probe-claude-code",
    msg,
    ...fields,
  });
  process.stderr.write(line + "\n");
}

interface RawClaudeCodePayload {
  session_id?: unknown;
  hook_event_name?: unknown;
  [key: string]: unknown;
}

function extractSessionId(payload: unknown): string | null {
  if (payload === null || typeof payload !== "object") return null;
  const p = payload as RawClaudeCodePayload;
  return typeof p.session_id === "string" && p.session_id.length > 0
    ? p.session_id
    : null;
}

function extractHookName(payload: unknown): SupportedHookName | null {
  if (payload === null || typeof payload !== "object") return null;
  const p = payload as RawClaudeCodePayload;
  if (typeof p.hook_event_name !== "string") return null;
  return isSupportedHookName(p.hook_event_name) ? p.hook_event_name : null;
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) {
    printHelp();
    return;
  }

  const raw = await readStdinBytes();
  if (raw.length === 0) {
    logErr("WARN", "empty stdin — treating as no-op", {});
    return;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.toString("utf8"));
  } catch (err) {
    logErr("ERROR", "stdin was not valid JSON", {
      error: err instanceof Error ? err.message : String(err),
    });
    return;
  }

  // Resolve hook from CLI flag first, else from payload.
  const hookFromCli = args.hook;
  const hookFromPayload = extractHookName(parsed);
  const hookName: SupportedHookName | null = hookFromCli ?? hookFromPayload;
  if (hookName === null) {
    logErr("ERROR", "missing or unknown hook_event_name", {
      argv: process.argv.slice(2),
    });
    return;
  }
  // When --hook is provided we treat it as authoritative and patch the
  // payload so the normalizer's discriminator match succeeds regardless of
  // what the upstream JSON said.
  if (hookFromCli !== null && parsed !== null && typeof parsed === "object") {
    (parsed as Record<string, unknown>)["hook_event_name"] = hookFromCli;
  }
  const sessionIdRaw = extractSessionId(parsed);
  if (sessionIdRaw === null) {
    logErr(
      "WARN",
      "payload missing session_id — emitting run-level event only",
      { hook: hookName },
    );
    return;
  }

  const sessionId = sessionIdFromClaude(sessionIdRaw);
  const runsDir =
    (process.env["FLOWPROBE_RUNS_DIR"] ?? "").trim() || "runs";

  const writer = new ManifestWriter({
    runsDir,
    harness: HARNESS_NAME,
    sessionId,
  });

  try {
    const event = normalize(hookName, parsed);
    if (event === null) {
      logErr("WARN", "normalizer returned null for known hook", {
        hook: hookName,
      });
      return;
    }
    await writer.write(event);
  } catch (err) {
    logErr("ERROR", "normalize-or-write threw", {
      hook: hookName,
      session_id: sessionId,
      error: err instanceof Error ? err.message : String(err),
    });
    return;
  } finally {
    try {
      await writer.close();
    } catch {
      /* swallow — we are exit-0-anyway */
    }
  }
}

main().catch((err: unknown) => {
  // Last-resort guard. We never want to return non-zero to Claude Code.
  logErr("ERROR", "uncaught error in main()", {
    error: err instanceof Error ? err.stack ?? err.message : String(err),
  });
  process.exit(0);
});
