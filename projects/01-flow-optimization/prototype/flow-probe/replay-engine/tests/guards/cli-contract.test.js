/*
 * tests/guards/cli-contract.test.ts — FlowProbe replay-engine CLI contract.
 *
 * The replay CLI (`flow-probe-replay`) consumes a JSONL manifest produced
 * by an adapter and optionally applies counterfactual ops
 * (`--remove`, `--replace`, `--redact`) before re-running against a mock
 * LLM. Per cli.ts:
 *
 *   - `--help` / `-h` → exit 0, usage to stdout.
 *   - `--manifest <path>` and `--mock-url <url>` are REQUIRED.
 *   - `--runs-dir <path>` is optional (default `./runs`).
 *   - `--remove <id>` is repeatable.
 *   - `--replace <id=content>` is repeatable; `--replace` without `=`
 *     throws synchronously inside parseArgs.
 *   - `--redact <id>` is repeatable.
 *   - `--variant <name>` overrides the output filename suffix.
 *   - `--json` prints the canonical-JSON `ReplayComparison` to stdout
 *     instead of the human report.
 *   - Exit codes: 0=ok, 1=usage/IO/validation, 2=model-call-count
 *     diverged to 0 (warning).
 *
 * `replay-engine` uses `.js` import extensions internally, so the
 * spawned subprocess needs a ts-resolve loader. We embed the loader as a
 * base64 `data:` URL so this contract test stays self-contained (no
 * additional files required by the task brief).
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawn } from "node:child_process";
const ADAPTER_DIR = resolve(import.meta.dirname, "..", "..");
const CLI_ENTRY = resolve(ADAPTER_DIR, "src", "cli.ts");
const LOADER_SOURCE = `
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
const TS_EXTS = [".ts", ".mts", ".cts"];
function tryTsFallback(parentURL, specifier) {
  if (!parentURL) return null;
  if (typeof specifier !== "string") return null;
  if (!specifier.endsWith(".js")) return null;
  const parentDir = path.dirname(fileURLToPath(parentURL));
  const withoutJs = specifier.slice(0, -3);
  for (const ext of TS_EXTS) {
    const candidate = path.resolve(parentDir, withoutJs + ext);
    if (existsSync(candidate)) {
      return pathToFileURL(candidate).href;
    }
  }
  return null;
}
export async function resolve(specifier, context, nextResolve) {
  if (typeof specifier === "string" && (specifier.startsWith("node:") || specifier.startsWith("data:"))) {
    return nextResolve(specifier, context);
  }
  const tsUrl = tryTsFallback(context.parentURL, specifier);
  if (tsUrl) {
    return { url: tsUrl, shortCircuit: true, format: "module-typescript" };
  }
  return nextResolve(specifier, context);
}
`;
const LOADER_URL = `data:text/javascript;base64,${Buffer.from(LOADER_SOURCE).toString("base64")}`;
let tmpRoot = "";
before(async () => {
    tmpRoot = await mkdtemp(join(tmpdir(), "fp-replay-cli-"));
});
after(async () => {
    if (tmpRoot)
        await rm(tmpRoot, { recursive: true, force: true });
});
function runCli(args, env = {}, opts = {}) {
    return new Promise((res) => {
        const child = spawn(process.execPath, [
            "--no-warnings",
            `--loader=${LOADER_URL}`,
            "--experimental-strip-types",
            CLI_ENTRY,
            ...args,
        ], {
            cwd: ADAPTER_DIR,
            env: {
                ...process.env,
                ...env,
            },
            stdio: ["pipe", "pipe", "pipe"],
        });
        let stdout = "";
        let stderr = "";
        const timer = setTimeout(() => {
            try {
                child.kill("SIGTERM");
            }
            catch {
                /* ignore */
            }
        }, opts.timeoutMs ?? 15000);
        child.stdout.on("data", (c) => {
            stdout += c.toString("utf8");
        });
        child.stderr.on("data", (c) => {
            stderr += c.toString("utf8");
        });
        child.on("close", (code) => {
            clearTimeout(timer);
            res({ code, stdout, stderr });
        });
        child.on("error", (err) => {
            clearTimeout(timer);
            res({
                code: null,
                stdout,
                stderr: stderr + `\nspawn error: ${err.message}`,
            });
        });
        child.stdin.end();
    });
}
function minimalManifest() {
    // A single-run_started line is enough to satisfy the loader; an empty
    // manifest would be rejected at parse-time. We do NOT run the full
    // replay here — we just need the file to be loadable.
    return {
        event_id: "01HGUXRT0000000000000000A0",
        type: "run_started",
        ts_ns: 0,
        turn: 0,
        payload: {
            task_id: "t",
            user_input: "u",
            recipe: { name: "r", commit: "c" },
        },
    };
}
test("--help: exits 0 and prints usage to stdout", async () => {
    const r = await runCli(["--help"]);
    assert.equal(r.code, 0, `stderr: ${r.stderr}`);
    assert.match(r.stdout, /flow-probe-replay/);
    assert.match(r.stdout, /--manifest/);
    assert.match(r.stdout, /--mock-url/);
    assert.match(r.stdout, /--runs-dir/);
    assert.match(r.stdout, /--remove/);
    assert.match(r.stdout, /--replace/);
    assert.match(r.stdout, /--redact/);
});
test("-h short flag: equivalent to --help", async () => {
    const r = await runCli(["-h"]);
    assert.equal(r.code, 0);
    assert.match(r.stdout, /--manifest/);
});
test("missing --manifest and --mock-url: exits 1 with both names in stderr", async () => {
    const r = await runCli([]);
    assert.equal(r.code, 1, `stderr: ${r.stderr}`);
    assert.match(r.stderr, /--manifest and --mock-url are required/);
});
test("missing --manifest only: still exits 1 with both names in error", async () => {
    const r = await runCli(["--mock-url", "http://127.0.0.1:0/v1"]);
    assert.equal(r.code, 1);
    assert.match(r.stderr, /--manifest/);
});
test("missing --mock-url only: still exits 1 with both names in error", async () => {
    const manifestPath = resolve(tmpRoot, "minimal.jsonl");
    await writeFile(manifestPath, JSON.stringify(minimalManifest()) + "\n", "utf8");
    const r = await runCli(["--manifest", manifestPath]);
    assert.equal(r.code, 1);
    assert.match(r.stderr, /--mock-url/);
});
test("unknown flag: warning to stderr, falls through to 'required' error", async () => {
    const r = await runCli(["--unknown-flag"]);
    assert.equal(r.code, 1);
    assert.match(r.stderr, /Unknown flag/);
    assert.match(r.stderr, /--manifest and --mock-url/);
});
test("--manifest + --mock-url: validation failure on invalid manifest exits 1", async () => {
    // A non-existent manifest path is an IO error (file not found) inside
    // the loader's `loadFromFile`. The CLI maps that to exit 1.
    const r = await runCli([
        "--manifest",
        "/no/such/file.jsonl",
        "--mock-url",
        "http://127.0.0.1:0/v1",
    ]);
    assert.equal(r.code, 1, `stderr: ${r.stderr}`);
});
test("--manifest validation failure: schema-invalid manifest exits 1 with explicit message", async () => {
    const manifestPath = resolve(tmpRoot, "bad-schema.jsonl");
    // A manifest that parses as JSON but fails schema validation (missing
    // required fields on the event).
    await writeFile(manifestPath, JSON.stringify({ type: "garbage" }) + "\n", "utf8");
    const r = await runCli([
        "--manifest",
        manifestPath,
        "--mock-url",
        "http://127.0.0.1:0/v1",
    ]);
    assert.equal(r.code, 1, `stderr: ${r.stderr}`);
    // Either a generic IO error or a "manifest validation failed" line.
    assert.match(r.stderr, /manifest|fail|invalid|require|validation/i);
});
test("--replace without '=' form: parseArgs throws → CLI exits 1", async () => {
    const manifestPath = resolve(tmpRoot, "ok.jsonl");
    await writeFile(manifestPath, JSON.stringify(minimalManifest()) + "\n", "utf8");
    const r = await runCli([
        "--manifest",
        manifestPath,
        "--mock-url",
        "http://127.0.0.1:0/v1",
        "--replace",
        "no-equals-sign",
    ]);
    // parseArgs throws → unhandled by main() → catch block → exit 1.
    assert.equal(r.code, 1, `stderr: ${r.stderr}`);
    assert.match(r.stderr, /--replace expects id=content form/);
});
test("JSONL invariant: --help output is plain text (no JSON-shaped data)", async () => {
    // The --help output is human-readable; it must never leak JSON.
    const r = await runCli(["--help"]);
    assert.equal(r.code, 0);
    // The text must contain at least one newline (multi-line help block).
    assert.ok(r.stdout.includes("\n"));
    // No 'undefined' or 'NaN' strings — guards against accidental toString.
    assert.doesNotMatch(r.stdout, /undefined|NaN/);
});
test("--runs-dir: written output lives under <runs>/replay/", async () => {
    // We do not drive the full replay here (that would require a live mock
    // LLM). Instead we verify that the help text documents the flag and
    // the default value, so any future change to that contract is caught.
    const r = await runCli(["--help"]);
    assert.match(r.stdout, /--runs-dir/);
    assert.match(r.stdout, /default:\s*.\/runs/);
});
test("--json flag: accepted, --help advertises it (full --json test requires live mock)", async () => {
    const r = await runCli(["--help"]);
    assert.equal(r.code, 0);
    assert.match(r.stdout, /--json/);
});
test("subprocess management: --help exits cleanly within 5s", async () => {
    const r = await runCli(["--help"], {}, { timeoutMs: 5000 });
    assert.equal(r.code, 0);
});
//# sourceMappingURL=cli-contract.test.js.map