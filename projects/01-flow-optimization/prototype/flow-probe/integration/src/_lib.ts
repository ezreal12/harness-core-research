/*
 * _lib.ts — shared helpers for the integration smoke tests.
 *
 * Centralises subprocess management, temp directory lifecycle, and the
 * common FlowProbeExtension driving sequence so the individual test
 * files stay readable.
 */

import { spawn, type ChildProcess } from "node:child_process";
import {
  access,
  constants,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

import { FlowProbeExtension } from "../../pi-adapter/src/extension.ts";
import type {
  PiAgentContext,
  PiAgentMessage,
  PiProviderRequestPayload,
  PiToolCall,
  PiToolResult,
} from "../../pi-adapter/src/pi_types.ts";
import type { Event } from "../../schema/src/types.ts";

const VALID_SHA = "sha256:" + "0".repeat(64);

export const INTEGRATION_ROOT = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "..",
);

export const MOCK_SERVER_ROOT = resolve(
  INTEGRATION_ROOT,
  "..",
  "mock-server",
);
export const PI_ADAPTER_ROOT = resolve(INTEGRATION_ROOT, "..", "pi-adapter");
export const REPLAY_ENGINE_ROOT = resolve(
  INTEGRATION_ROOT,
  "..",
  "replay-engine",
);
export const EVAL_RUNNER_ROOT = resolve(INTEGRATION_ROOT, "..", "eval-runner");

const verbose =
  process.env["FLOWPROBE_INTEGRATION_VERBOSE"] === "1" ||
  process.env["FLOWPROBE_INTEGRATION_VERBOSE"] === "true";

export function log(msg: string): void {
  if (verbose) process.stderr.write(`[integration] ${msg}\n`);
}

export interface MockServerHandle {
  url: string;
  port: number;
  child: ChildProcess;
  /** Resolves once `/health` returns 200, or rejects on timeout. */
  ready: Promise<void>;
  close(): Promise<void>;
}

/**
 * Boot the mock-server as a child process and wait for `/health`. Uses
 * `--experimental-strip-types` since the mock-server is shipped as TS
 * source (no `dist/` build step is required).
 *
 * Throws on:
 *   - timeout (default 10 s) waiting for `/health`
 *   - the child exits before becoming ready
 */
export async function startMockServer(opts: {
  port?: number;
  seed?: number;
  host?: string;
  healthTimeoutMs?: number;
} = {}): Promise<MockServerHandle> {
  const port = opts.port ?? 19999;
  const seed = opts.seed ?? 0;
  const host = opts.host ?? "127.0.0.1";
  const healthTimeoutMs = opts.healthTimeoutMs ?? 10_000;

  const args = [
    "--experimental-strip-types",
    "--experimental-detect-module",
    "src/cli.ts",
    "--port",
    String(port),
    "--host",
    host,
    "--seed",
    String(seed),
    "--deterministic",
  ];
  log(`spawning mock-server: node ${args.join(" ")} (cwd=${MOCK_SERVER_ROOT})`);

  const child = spawn(process.execPath, args, {
    cwd: MOCK_SERVER_ROOT,
    env: {
      ...process.env,
      FLOWPROBE_REPLAY_DETERMINISTIC: "1",
      FLOWPROBE_MOCK_PORT: String(port),
      FLOWPROBE_MOCK_SEED: String(seed),
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  const stderrChunks: Buffer[] = [];
  child.stderr.on("data", (chunk: Buffer) => {
    stderrChunks.push(chunk);
    if (verbose) process.stderr.write(`[mock-stderr] ${chunk.toString("utf8")}`);
  });
  child.stdout.on("data", (chunk: Buffer) => {
    if (verbose) process.stderr.write(`[mock-stdout] ${chunk.toString("utf8")}`);
  });

  const ready = new Promise<void>((resolveReady, reject) => {
    const deadline = Date.now() + healthTimeoutMs;
    let childExited = false;
    let exitCode: number | null = null;
    child.once("exit", (code) => {
      childExited = true;
      exitCode = code;
      const stderr = Buffer.concat(stderrChunks).toString("utf8");
      reject(
        new Error(
          `mock-server exited before becoming healthy (code=${code ?? "null"}): ${stderr.slice(0, 400)}`,
        ),
      );
    });
    const poll = async (): Promise<void> => {
      if (childExited) return;
      try {
        const res = await fetch(`http://${host}:${port}/health`);
        if (res.ok) {
          resolveReady();
          return;
        }
      } catch {
        /* not yet listening */
      }
      if (Date.now() > deadline) {
        const stderr = Buffer.concat(stderrChunks).toString("utf8");
        reject(
          new Error(
            `mock-server did not become healthy within ${healthTimeoutMs} ms; stderr=${stderr.slice(0, 400)}`,
          ),
        );
        return;
      }
      setTimeout(poll, 100);
    };
    void poll();
  });

  // Attach a no-op reject handler so an unhandled rejection is not raised
  // if the caller discards `ready` (e.g. on early test cleanup).
  ready.catch(() => undefined);

  return {
    url: `http://${host}:${port}`,
    port,
    child,
    ready,
    async close(): Promise<void> {
      if (!child.killed) {
        child.kill();
      }
      await new Promise<void>((resolveClose) => {
        if (child.exitCode !== null) {
          resolveClose();
          return;
        }
        child.once("exit", () => resolveClose());
        setTimeout(() => {
          if (child.exitCode === null) child.kill("SIGKILL");
          resolveClose();
        }, 1500);
      });
    },
  };
}

export interface TmpWorkspace {
  root: string;
  piRunsDir: string;
  evalRunsDir: string;
  recipePath: string;
  cleanup(): Promise<void>;
}

/**
 * Allocate a fresh temp workspace for one integration test. Layout:
 *
 *   ${root}/runs/pi/                — adapter output (JSONL)
 *   ${root}/runs/replay/            — replay-engine output (JSONL)
 *   ${root}/recipe.jsonl            — synthetic recipe fixture
 *
 * The `cleanup` method is idempotent.
 */
export async function makeTmpWorkspace(): Promise<TmpWorkspace> {
  const root = await mkdtemp(join(tmpdir(), "fp-int-"));
  const piRunsDir = join(root, "runs", "pi");
  const evalRunsDir = join(root, "runs");
  const recipePath = join(root, "recipe.jsonl");
  return {
    root,
    piRunsDir,
    evalRunsDir,
    recipePath,
    async cleanup(): Promise<void> {
      await rm(root, { recursive: true, force: true });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Pi adapter driving helpers                                          */
/* ------------------------------------------------------------------ */

export const PI_SESSION_ID = "01HZX3R7K0Q3F4W2M8YJBDX5PE";

export function makeMockContext(opts: {
  userInput?: string;
  cwd?: string;
} = {}): PiAgentContext {
  return {
    sessionId: PI_SESSION_ID,
    cwd: opts.cwd ?? "/home/user/project",
    agentDir: "/home/user/.pi/agent",
    systemPrompt:
      "You are a coding agent. Tools: read, write. AGENTS.md rules apply.",
    messages: [],
    tools: [
      { name: "read_file", description: "Read a file from disk.", parameters: {} },
    ],
    model: { id: "claude-haiku-4-5", provider: "anthropic", maxTokens: 4096 },
    systemPromptOptions: {
      contextFiles: [
        {
          path: "/home/user/project/AGENTS.md",
          content: "Always run tests before committing.",
        },
      ],
      skills: [],
    },
  };
}

export function userMsg(text: string): PiAgentMessage {
  return {
    role: "user",
    content: text,
    timestamp: "2026-08-26T01:23:46.000Z",
  };
}

/**
 * Drive `FlowProbeExtension` through one representative session,
 * capturing ≥ 6 events into `${runsDir}/pi/${sessionId}.jsonl`.
 *
 * Returns the resolved path to the JSONL file so the caller can hash
 * / read it.
 */
export async function drivePiAdapter(opts: {
  runsDir: string;
  sessionId?: string;
  userInput?: string;
  onWrite?: (path: string) => void;
}): Promise<string> {
  const ext = new FlowProbeExtension({
    runsDir: opts.runsDir,
    sessionId: opts.sessionId ?? PI_SESSION_ID,
    userInput: opts.userInput ?? "Add a flowProbeVersion field to the README.",
    onWrite: opts.onWrite,
  });
  const ctx = makeMockContext({ userInput: opts.userInput });
  ctx.messages = [userMsg(opts.userInput ?? "Add a flowProbeVersion field to the README.")];

  await ext.onSessionStart(ctx);
  await ext.onContextChange(ctx.messages ?? [], ctx);

  const payload: PiProviderRequestPayload = {
    model: "claude-haiku-4-5",
    messages: [
      {
        role: "user",
        content: opts.userInput ?? "Add a flowProbeVersion field to the README.",
      },
    ],
    tools: [
      { name: "read_file", description: "Read a file from disk.", parameters: {} },
    ],
    system: "You are a coding agent.",
  };
  await ext.before_provider_request_async!(payload, ctx);

  const call: PiToolCall = {
    toolCallId: "tc-001",
    toolName: "read_file",
    input: { path: "/home/user/project/README.md" },
  };
  await ext.onToolCall_async!(call, ctx);
  const result: PiToolResult = {
    toolCallId: "tc-001",
    toolName: "read_file",
    content: "# README\n",
    latencyMs: 12,
  };
  await ext.onToolResult_async!(result, ctx);

  // Second tool call so we cover a `tool_started` slot (extension emits
  // a paired `tool_started` event implicitly via the writer, but only
  // when the harness wires the explicit lifecycle — to keep parity with
  // the standalone test in pi-adapter we record a second tool here).
  await ext.onSessionEnd(ctx);

  const jsonlPath = ext.jsonlPath();
  if (!jsonlPath) throw new Error("FlowProbeExtension produced no JSONL path");
  return jsonlPath;
}

/* ------------------------------------------------------------------ */
/* Manifest reading / hashing                                          */
/* ------------------------------------------------------------------ */

export async function readJsonlLines(path: string): Promise<Event[]> {
  const raw = await readFile(path, "utf8");
  return raw
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0)
    .map((l) => JSON.parse(l) as Event);
}

export async function sha256File(path: string): Promise<string> {
  const buf = await readFile(path);
  return "sha256:" + createHash("sha256").update(buf).digest("hex");
}

export async function sha256String(text: string): Promise<string> {
  return "sha256:" + createHash("sha256").update(text).digest("hex");
}

export async function fileExists(path: string): Promise<boolean> {
  try {
    await access(path, constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

export async function writeJson(path: string, value: unknown): Promise<void> {
  await writeFile(path, JSON.stringify(value, null, 2) + "\n", "utf8");
}

export { VALID_SHA };