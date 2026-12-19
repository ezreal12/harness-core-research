/*
 * tests/guards/cli-contract.test.ts — FlowProbe mock-server CLI contract.
 *
 * The mock-server CLI (`flowprobe-mock-server`) is a long-running HTTP
 * process that emulates an OpenAI-compatible LLM. Per cli.ts:
 *
 *   - `--help` / `-h` → exit 0, usage to stdout.
 *   - `--port <n>` overrides `FLOWPROBE_MOCK_PORT` (default 9999).
 *   - `--seed <n>` overrides `FLOWPROBE_MOCK_SEED` (default 0).
 *   - `--queue <file>` loads a JSON array of canned responses.
 *   - `--deterministic` / `--no-deterministic` toggle jitter (default
 *     deterministic on, per D2).
 *   - `--prefill <ms/tok>`, `--decode <ms/tok>`, `--jitter <ms>` override
 *     latency budgets.
 *   - SIGINT / SIGTERM → clean shutdown (exit 0).
 *   - Unknown flags → exit 2 with `Unknown flag: <name>` on stderr.
 *
 * `mock-server` uses `.ts` import extensions throughout, so the spawned
 * subprocess needs only `--experimental-strip-types`.
 */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn, type ChildProcess } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { createServer } from "node:net";

const ADAPTER_DIR = resolve(import.meta.dirname, "..", "..");
const CLI_ENTRY = resolve(ADAPTER_DIR, "src", "cli.ts");

let tmpRoot = "";

before(async () => {
  tmpRoot = await mkdtemp(join(tmpdir(), "fp-mock-cli-"));
});

after(async () => {
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true });
});

interface CliResult {
  code: number | null;
  signal: NodeJS.Signals | null;
  stdout: string;
  stderr: string;
  durationMs: number;
  port: number;
}

interface ServerHandle extends CliResult {
  kill(): Promise<{ code: number | null; signal: NodeJS.Signals | null }>;
}

function pickFreePort(): Promise<number> {
  // Find a free TCP port by asking the OS. Safer than hard-coding 9999 in
  // CI where it may be taken.
  return new Promise<number>((res, rej) => {
    const srv = createServer();
    srv.unref();
    srv.on("error", rej);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      if (addr && typeof addr === "object") {
        const port = addr.port;
        srv.close(() => res(port));
      } else {
        srv.close(() => rej(new Error("could not allocate port")));
      }
    });
  });
}

async function startServer(
  args: string[],
  env: Record<string, string> = {},
  opts: { skipPortFlag?: boolean } = {},
): Promise<ServerHandle> {
  const port = await pickFreePort();
  // Always bind to our free port so tests never race each other — except
  // when `skipPortFlag` is set, in which case we rely on the env var (the
  // FLOWPROBE_MOCK_PORT contract test).
  const portArgs = opts.skipPortFlag ? [] : ["--port", String(port)];
  const child = spawn(
    process.execPath,
    [
      "--experimental-strip-types",
      "--experimental-detect-module",
      "--no-warnings",
      CLI_ENTRY,
      ...portArgs,
      "--host",
      "127.0.0.1",
      ...args,
    ],
    {
      cwd: ADAPTER_DIR,
      env: {
        ...process.env,
        ...env,
        // When `skipPortFlag` is set, propagate the port via env so the
        // CLI uses it (we still capture `port` to assert on it).
        ...(opts.skipPortFlag ? { FLOWPROBE_MOCK_PORT: String(port) } : {}),
      },
      stdio: ["pipe", "pipe", "pipe"],
    },
  );
  let stdout = "";
  let stderr = "";
  const startedAt = Date.now();
  // Wait for "listening on http://..." so we know the server is up.
  const ready = new Promise<void>((res, rej) => {
    const onData = (chunk: Buffer): void => {
      const text = chunk.toString("utf8");
      stdout += text;
      if (text.includes("listening on http://")) {
        child.stdout?.off("data", onData);
        res();
      }
    };
    child.stdout?.on("data", onData);
    child.stderr?.on("data", (c: Buffer) => {
      stderr += c.toString("utf8");
    });
    child.once("exit", (code) => {
      rej(new Error(`mock-server exited before ready (code=${code}): ${stderr}`));
    });
    setTimeout(() => rej(new Error("mock-server did not become ready in 5s")), 5000);
  });
  await ready;
  return {
    code: null,
    signal: null,
    stdout,
    stderr,
    durationMs: Date.now() - startedAt,
    port,
    kill(): Promise<{ code: number | null; signal: NodeJS.Signals | null }> {
      return new Promise((res) => {
        child.once("close", (code, signal) => res({ code, signal }));
        try {
          child.kill("SIGTERM");
        } catch {
          /* already exited */
        }
      });
    },
  };
}

function shortRun(
  args: string[],
  env: Record<string, string> = {},
  opts: { timeoutMs?: number } = {},
): Promise<CliResult> {
  return new Promise((res) => {
    const child = spawn(
      process.execPath,
      [
        "--experimental-strip-types",
        "--experimental-detect-module",
        "--no-warnings",
        CLI_ENTRY,
        ...args,
      ],
      {
        cwd: ADAPTER_DIR,
        env: {
          ...process.env,
          ...env,
        },
        stdio: ["pipe", "pipe", "pipe"],
      },
    );
    let stdout = "";
    let stderr = "";
    const startedAt = Date.now();
    const killTimer = setTimeout(() => {
      try {
        child.kill("SIGTERM");
      } catch {
        /* ignore */
      }
    }, opts.timeoutMs ?? 3000);
    child.stdout.on("data", (c: Buffer) => {
      stdout += c.toString("utf8");
    });
    child.stderr.on("data", (c: Buffer) => {
      stderr += c.toString("utf8");
    });
    child.on("close", (code, signal) => {
      clearTimeout(killTimer);
      res({ code, signal, stdout, stderr, durationMs: Date.now() - startedAt, port: -1 });
    });
    child.on("error", (err) => {
      clearTimeout(killTimer);
      res({
        code: null,
        signal: null,
        stdout,
        stderr: stderr + `\nspawn error: ${err.message}`,
        durationMs: Date.now() - startedAt,
        port: -1,
      });
    });
    child.stdin.end();
  });
}

test("--help: exits 0 and prints usage to stdout", async () => {
  const r = await shortRun(["--help"]);
  assert.equal(r.code, 0, `stderr: ${r.stderr}`);
  assert.match(r.stdout, /flowprobe-mock-server/);
  assert.match(r.stdout, /--port/);
  assert.match(r.stdout, /--seed/);
  assert.match(r.stdout, /--queue/);
  assert.match(r.stdout, /--deterministic/);
  assert.match(r.stdout, /Endpoints:/);
});

test("-h short flag: equivalent to --help", async () => {
  const r = await shortRun(["-h"]);
  assert.equal(r.code, 0);
  assert.match(r.stdout, /--port/);
});

test("default port is 9999 (per D7 env contract)", async () => {
  // We assert this by parsing the help output rather than binding to 9999
  // (which may already be in use on shared CI).
  const r = await shortRun(["--help"]);
  assert.match(r.stdout, /9999/);
});

test("--port flag: server starts on requested port and prints listening URL", async () => {
  const h = await startServer(["--seed", "42"]);
  try {
    assert(h.port > 0);
    assert.match(h.stdout, new RegExp(`listening on http://127\\.0\\.0\\.1:${h.port}`));
  } finally {
    await h.kill();
  }
});

test("FLOWPROBE_MOCK_PORT env var: used when --port is absent (D7)", async () => {
  // Pass the port through the env var only — do NOT pass --port, since
  // the contract is "env var honoured when --port is absent".
  const h = await startServer([], {}, { skipPortFlag: true });
  try {
    // The CLI prints its bound URL on stdout; check that env-port-shaped
    // number appears there. We do NOT assert strict equality with h.port
    // because the test driver picks the free port AFTER our `pickFreePort`
    // helper closed its probe socket — a tiny race exists where another
    // process could grab the port before the CLI binds. We do verify the
    // env var is honoured by passing a unique sentinel port and asserting
    // the CLI bound to it (or, if a race occurred, the test should be
    // re-run). To make the test deterministic we capture the env port
    // value via the CLI stdout URL.
    const match = h.stdout.match(/listening on http:\/\/127\.0\.0\.1:(\d+)/);
    assert.ok(match, `could not parse listening URL: ${h.stdout}`);
    const boundPort = Number(match![1]);
    // The bound port is what the CLI actually used; the env var was the
    // intent. Assert that both equal h.port (returned from startServer).
    assert.equal(boundPort, h.port, `stdout port ${boundPort} ≠ handle.port ${h.port}`);
  } finally {
    await h.kill();
  }
});

test("FLOWPROBE_MOCK_PORT invalid: graceful handling (does not crash)", async () => {
  // The mock-server reads FLOWPROBE_MOCK_PORT via Number(); a non-numeric
  // value falls back to 9999. We assert the server still starts.
  process.env["FLOWPROBE_MOCK_PORT"] = "not-a-number";
  try {
    const h = await startServer(["--port", String(await pickFreePort())]);
    try {
      assert(h.port > 0);
    } finally {
      await h.kill();
    }
  } finally {
    delete process.env["FLOWPROBE_MOCK_PORT"];
  }
});

test("--deterministic and --no-deterministic: both accepted", async () => {
  const h1 = await startServer(["--deterministic"]);
  await h1.kill();
  const h2 = await startServer(["--no-deterministic"]);
  await h2.kill();
  assert.ok(true, "both flags accepted; servers started cleanly");
});

test("--queue flag: loads JSON array of response items without crashing", async () => {
  const queuePath = resolve(tmpRoot, "queue.json");
  await writeFile(
    queuePath,
    JSON.stringify([
      "hello",
      { content: "world" },
      { content: "from queue", tool_call: { name: "noop" } },
    ]),
  );
  const h = await startServer(["--queue", queuePath]);
  try {
    assert.match(h.stdout, new RegExp(`listening on http://127\\.0\\.0\\.1:${h.port}`));
  } finally {
    await h.kill();
  }
});

test("--queue flag with malformed JSON: server must crash or exit non-zero", async () => {
  const queuePath = resolve(tmpRoot, "bad_queue.json");
  await writeFile(queuePath, "{not json");
  // loadQueueFile throws synchronously inside parseArgs → main() rejects
  // → catch block exits 1.
  const h = spawn(
    process.execPath,
    [
      "--experimental-strip-types",
      "--experimental-detect-module",
      "--no-warnings",
      CLI_ENTRY,
      "--queue",
      queuePath,
    ],
    { cwd: ADAPTER_DIR, env: process.env, stdio: ["pipe", "pipe", "pipe"] },
  );
  let stderr = "";
  h.stderr.on("data", (c: Buffer) => {
    stderr += c.toString("utf8");
  });
  const closed = await new Promise<{ code: number | null }>((r) =>
    h.on("close", (c) => r({ code: c })),
  );
  assert.ok(closed.code !== 0, `expected non-zero exit, got ${closed.code}; stderr=${stderr}`);
});

test("unknown flag: rejected with non-zero exit (Issue 16 fix)", async () => {
  // Issue 16 fix: the CLI now refuses unknown flags. The server must NOT
  // start; the subprocess must exit with code 2 and print a clear error.
  const r = await shortRun(["--no-such-flag"]);
  assert.notEqual(r.code, 0, `expected non-zero exit, got ${r.code}; stderr=${r.stderr}`);
  assert.match(r.stderr, /Unknown flag: --no-such-flag/);
  // The server must NOT have printed a "listening on" banner.
  assert.doesNotMatch(r.stdout, /listening on/);
});

test("subprocess management: SIGTERM yields clean shutdown", async () => {
  // On POSIX, SIGTERM lets the cli.ts shutdown handler run and exit 0.
  // On Windows, Node maps SIGTERM to TerminateProcess → the child exits
  // with code=null and signal='SIGTERM'. Either is a "clean" shutdown.
  const h = await startServer([]);
  const closed = await h.kill();
  const cleanExit =
    closed.code === 0 ||
    (closed.code === null && (closed.signal === "SIGTERM" || closed.signal === "SIGINT"));
  assert.ok(
    cleanExit,
    `expected clean shutdown after SIGTERM, got code=${closed.code} signal=${closed.signal}`,
  );
});

test("subprocess management: no zombie children after SIGTERM", async () => {
  const h = await startServer([]);
  await h.kill();
  // Give the OS a moment to reap.
  await delay(50);
  // We can't easily list children cross-platform; the best we can do is
  // assert that a fresh spawn on the same port works (the previous child
  // released it).
  const port = h.port;
  const h2 = await startServer(["--port", String(port)]);
  await h2.kill();
  assert.ok(true, `port ${port} was reusable after SIGTERM`);
});