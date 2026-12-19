#!/usr/bin/env node
/**
 * CLI entry point for the FlowProbe mock LLM server.
 *
 * Usage:
 *   node --import tsx src/cli.ts --port=9999 --seed=0 --deterministic
 *   node --import tsx src/cli.ts --port=9999 --queue ./fixtures/queue.json
 *   node dist/cli.js --port=9999 --seed=0
 *
 * Flags:
 *   --port <number>        TCP port (default: FLOWPROBE_MOCK_PORT or 9999)
 *   --host <string>        Bind host (default: 127.0.0.1)
 *   --seed <number>        Deterministic seed for fallback responses
 *                          (default: FLOWPROBE_MOCK_SEED or 0)
 *   --queue <file>         Load a response queue from a JSON file (array of
 *                          ResponseItem — strings or {content, tool_call})
 *   --deterministic        Force deterministic mode (no jitter). On by default.
 *   --no-deterministic     Disable deterministic mode (allow jitter).
 *   --prefill <ms/tok>     Override FLOWPROBE_MOCK_PREFILL_MS_PER_TOK
 *   --decode <ms/tok>      Override FLOWPROBE_MOCK_DECODE_MS_PER_TOK
 *   --jitter <ms>          Add bounded jitter (ignored if deterministic)
 *   -h, --help             Print this help and exit
 */
import { readFileSync } from "node:fs";
import { startServer, type ServerOptions } from "./server.ts";
import type { ResponseItem } from "./types.ts";

interface CliArgs {
  port?: number;
  host?: string;
  seed?: number;
  queue?: ResponseItem[];
  deterministic?: boolean;
  prefillPerTokMs?: number;
  decodePerTokMs?: number;
  jitterMs?: number;
  help?: boolean;
  unknownFlag?: string;
}

function printHelp(): void {
  process.stdout.write(
    [
      "flowprobe-mock-server — deterministic OpenAI-compatible mock LLM",
      "",
      "Usage: node dist/cli.js [flags]",
      "",
      "Flags:",
      "  --port <number>          port (default FLOWPROBE_MOCK_PORT or 9999)",
      "  --host <string>          bind host (default 127.0.0.1)",
      "  --seed <number>          seed (default FLOWPROBE_MOCK_SEED or 0)",
      "  --queue <file>           load response queue JSON file",
      "  --deterministic          force deterministic mode (default)",
      "  --no-deterministic       disable deterministic mode (allow jitter)",
      "  --prefill <ms/tok>       override prefill latency budget",
      "  --decode <ms/tok>        override decode latency budget",
      "  --jitter <ms>            jitter budget (ignored if deterministic)",
      "  -h, --help               show this help",
      "",
      "Endpoints:",
      "  GET  /health",
      "  POST /v1/chat/completions",
      "  POST /v1/responses",
      "  POST /reset                body: { seed?, queue? }",
      "",
    ].join("\n"),
  );
}

function parseArgs(argv: readonly string[]): CliArgs {
  const out: CliArgs = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === undefined) continue;
    const eq = arg.indexOf("=");
    const head = eq >= 0 ? arg.slice(0, eq) : arg;
    const tail = eq >= 0 ? arg.slice(eq + 1) : argv[i + 1];

    switch (head) {
      case "-h":
      case "--help":
        out.help = true;
        break;
      case "--port":
        out.port = Number(tail);
        if (eq < 0) i++;
        break;
      case "--host":
        out.host = String(tail);
        if (eq < 0) i++;
        break;
      case "--seed":
        out.seed = Number(tail);
        if (eq < 0) i++;
        break;
      case "--queue":
        out.queue = loadQueueFile(String(tail));
        if (eq < 0) i++;
        break;
      case "--deterministic":
        out.deterministic = true;
        break;
      case "--no-deterministic":
        out.deterministic = false;
        break;
      case "--prefill":
        out.prefillPerTokMs = Number(tail);
        if (eq < 0) i++;
        break;
      case "--decode":
        out.decodePerTokMs = Number(tail);
        if (eq < 0) i++;
        break;
      case "--jitter":
        out.jitterMs = Number(tail);
        if (eq < 0) i++;
        break;
      default:
        if (head.startsWith("--")) {
          // Issue 16 fix: capture the unknown flag so main() can exit 1
          // with a clear error instead of silently starting the server.
          out.unknownFlag = head;
          process.stderr.write(`Unknown flag: ${head}\n`);
        }
    }
  }
  return out;
}

function loadQueueFile(path: string): ResponseItem[] {
  const raw = readFileSync(path, "utf8");
  const parsed = JSON.parse(raw) as unknown;
  if (!Array.isArray(parsed)) {
    throw new TypeError(`Queue file ${path} must contain a JSON array`);
  }
  return parsed as ResponseItem[];
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));

  if (args.help === true) {
    printHelp();
    return;
  }

  if (args.unknownFlag !== undefined) {
    // Issue 16 fix: reject unknown flags with a non-zero exit so CI can
    // catch typos. Previously the parser only warned and the server still
    // started, which masked user mistakes.
    process.stderr.write(`flowprobe-mock-server: unknown flag '${args.unknownFlag}' (try --help)\n`);
    process.exit(2);
    return;
  }

  const opts: ServerOptions = {};
  if (args.port !== undefined) opts.port = args.port;
  if (args.host !== undefined) opts.host = args.host;
  if (args.seed !== undefined) opts.seed = args.seed;
  if (args.queue !== undefined) opts.queue = args.queue;
  if (args.deterministic !== undefined) opts.deterministic = args.deterministic;
  if (args.prefillPerTokMs !== undefined) opts.prefillPerTokMs = args.prefillPerTokMs;
  if (args.decodePerTokMs !== undefined) opts.decodePerTokMs = args.decodePerTokMs;
  if (args.jitterMs !== undefined) opts.jitterMs = args.jitterMs;

  const handle = await startServer(opts);

  process.stdout.write(
    `flowprobe-mock-server listening on ${handle.url}\n` +
      `  /health                  GET\n` +
      `  /v1/chat/completions     POST\n` +
      `  /v1/responses            POST\n` +
      `  /reset                   POST\n`,
  );

  const shutdown = (signal: NodeJS.Signals): void => {
    process.stdout.write(`\nReceived ${signal}, shutting down...\n`);
    handle.close().then(
      () => process.exit(0),
      (err: unknown) => {
        process.stderr.write(`Shutdown error: ${formatError(err)}\n`);
        process.exit(1);
      },
    );
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

function formatError(err: unknown): string {
  if (err instanceof Error) return err.message;
  return String(err);
}

main().catch((err: unknown) => {
  process.stderr.write(`Fatal: ${formatError(err)}\n`);
  process.exit(1);
});
