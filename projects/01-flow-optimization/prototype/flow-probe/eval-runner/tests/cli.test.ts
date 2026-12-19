/*
 * cli.test.ts — CLI argument parsing + exit code tests.
 *
 * The CLI is invoked via `main(argv)` which returns an exit code
 * (0 pass, 1 fail, 2 invocation error). Tests use `child_process.spawn`
 * to drive the actual CLI through `node --experimental-strip-types`.
 */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

import { canonicalize } from "../../common/src/canonical_json.ts";
import { makeFullManifest, makeMinimalManifest } from "./_fixtures.ts";
import type { Manifest } from "../../schema/src/types.ts";

let tmpRoot = "";
let fullPath = "";
let minimalPath = "";

before(async () => {
  tmpRoot = await mkdtemp(join(tmpdir(), "fp-eval-cli-"));
  fullPath = await writeManifest(makeFullManifest(), "full");
  minimalPath = await writeManifest(makeMinimalManifest(), "minimal");
});

after(async () => {
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true });
});

async function writeManifest(
  manifest: Manifest,
  suffix: string,
): Promise<string> {
  const path = join(tmpRoot, `${manifest.session_id}-${suffix}.jsonl`);
  const { events, ...envelope } = manifest;
  void events;
  void envelope;
  const lines = [canonicalize(envelope)];
  for (const evt of manifest.events) lines.push(canonicalize(evt));
  await writeFile(path, lines.join("\n") + "\n", "utf8");
  return path;
}

function runCli(args: string[]): {
  status: number;
  stdout: string;
  stderr: string;
} {
  // Resolve relative to this test file's directory so the subprocess
  // finds cli.ts regardless of process.cwd().
  const cliPath = resolve(
    new URL(".", import.meta.url).pathname.replace(/^\//, ""),
    "../src/cli.ts",
  );
  const r = spawnSync(
    process.execPath,
    [
      "--experimental-strip-types",
      "--experimental-detect-module",
      cliPath,
      ...args,
    ],
    { encoding: "utf8" },
  );
  return {
    status: r.status ?? 0,
    stdout: r.stdout ?? "",
    stderr: r.stderr ?? "",
  };
}

test("--help returns 0 and prints usage", () => {
  const r = runCli(["--help"]);
  assert.equal(r.status, 0, `stderr: ${r.stderr}; stdout: ${r.stdout}`);
  assert.match(r.stdout, /flow-probe-eval/);
  assert.match(r.stdout, /Usage:/);
});

test("missing --jsonl returns exit 2 and prints usage to stderr", () => {
  const r = runCli([]);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /--jsonl is required/);
});

test("unknown argument returns exit 2", () => {
  const r = runCli(["--bogus"]);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /unknown argument/);
});

test("valid manifest returns 0 with text format", () => {
  const r = runCli(["--jsonl", fullPath, "--format", "text"]);
  assert.equal(r.status, 0, `stderr: ${r.stderr}; stdout: ${r.stdout}`);
  assert.match(r.stdout, /overall: PASS/);
});

test("minimal manifest returns 1 (coverage fail) with text format", () => {
  const r = runCli(["--jsonl", minimalPath, "--format", "text"]);
  assert.equal(r.status, 1, `expected fail; stderr: ${r.stderr}; stdout: ${r.stdout}`);
  assert.match(r.stdout, /overall: FAIL/);
});

test("--format json produces parseable JSON", () => {
  const r = runCli(["--jsonl", fullPath, "--format", "json"]);
  assert.equal(r.status, 0);
  const parsed = JSON.parse(r.stdout);
  assert.equal(parsed.pass, true);
  assert.ok(parsed.results);
});

test("--format markdown produces a markdown table", () => {
  const r = runCli(["--jsonl", fullPath, "--format", "markdown"]);
  assert.equal(r.status, 0);
  assert.match(r.stdout, /\| check \| result \|/);
});

test("--replay-count 1 returns 0", () => {
  const r = runCli(["--jsonl", fullPath, "--replay-count", "1"]);
  assert.equal(r.status, 0);
});
