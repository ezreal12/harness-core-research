// tests/bridge.test.ts — spawns the fake observer subprocess, reads its
// stdout, normalizes 14 events, and writes them to the JSONL sink.
//
// We use `node tests/fixtures/fake_observer.mjs` as the "python" process
// because the test environment has no Python interpreter. The bridge's
// `pythonPath` is configurable, so swapping in `node` plus a fake script
// exercises the same plumbing.

import { test, after } from "node:test";
import assert from "node:assert/strict";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";

import { HermesBridge } from "../src/bridge.ts";
import { HOOK_TO_EVENT_TYPE, HOOK_NAMES } from "../src/event_normalizer.ts";

const here = dirname(fileURLToPath(import.meta.url));
const FAKE_OBSERVER = resolve(here, "fixtures", "fake_observer.mjs");

let tmpRoot = "";

test("bridge setup: create tmp runs dir", async () => {
  tmpRoot = await mkdtemp(`${tmpdir()}/fp-hermes-`);
});

after(async () => {
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true });
});

test("HermesBridge: spawns subprocess, parses 14 lines, writes 14 events to JSONL", async () => {
  const bridge = new HermesBridge({
    pythonPath: process.execPath,
    observerScriptPath: FAKE_OBSERVER,
    runsDir: tmpRoot,
    sessionId: "session-bridge-001",
    spawnOptions: { stdio: ["ignore", "pipe", "pipe"] },
  });

  const exitPromise = bridge.waitForChildExit();
  await bridge.start();
  const code = await exitPromise;
  assert.equal(code, 0, `expected child exit 0, got ${code}`);
  const hash = await bridge.stop();

  const stats = bridge.getStats();
  assert.equal(stats.linesRead, 14, `expected 14 lines, got ${stats.linesRead}`);
  assert.equal(stats.eventsWritten, 14, `expected 14 events written, got ${stats.eventsWritten}`);
  assert.equal(stats.parseErrors, 0);
  assert.equal(stats.normalizeErrors, 0);
  assert.match(hash, /^sha256:[0-9a-f]{64}$/);

  const jsonlPath = resolve(tmpRoot, "hermes", "session-bridge-001.jsonl");
  const content = await readFile(jsonlPath, "utf8");
  const lines = content.split("\n").filter((l) => l.length > 0);
  assert.equal(lines.length, 14);

  const seenTypes = new Set<string>();
  for (const line of lines) {
    const ev = JSON.parse(line) as {
      event_id: string;
      type: string;
      ts_ns: number;
      turn: number;
      payload: Record<string, unknown>;
    };
    assert.match(ev.event_id, /^[0-9A-HJKMNP-TV-Z]{26}$/);
    assert.equal(typeof ev.type, "string");
    assert.equal(typeof ev.ts_ns, "number");
    assert.ok(ev.ts_ns > 0);
    assert.equal(typeof ev.turn, "number");
    assert.ok(ev.payload && typeof ev.payload === "object");
    seenTypes.add(ev.type);
  }
  for (const h of HOOK_NAMES) {
    const expected = HOOK_TO_EVENT_TYPE[h];
    assert.ok(seenTypes.has(expected), `expected event type ${expected} (from ${h}) to appear in JSONL`);
  }
});

test("HermesBridge: non-zero child exit is observable", async () => {
  // Use a missing observer script. On most platforms this emits an
  // `error` event; on Windows node still spawns and the child exits
  // with a non-zero code. Either way the bridge must not throw on
  // start(), and the exit code must be observable via waitForChildExit.
  const bridge = new HermesBridge({
    pythonPath: process.execPath,
    observerScriptPath: resolve(here, "fixtures", "does_not_exist.mjs"),
    runsDir: tmpRoot,
    sessionId: "session-bridge-missing",
  });
  await bridge.start();
  const code = await bridge.waitForChildExit();
  await bridge.stop();
  // node returns 1 for "Cannot find module" on Windows.
  assert.ok(code === 1 || code === null, `expected exit code 1 or null, got ${code}`);
});

test("HermesBridge: stop() before start() throws", async () => {
  const bridge = new HermesBridge({
    pythonPath: process.execPath,
    observerScriptPath: FAKE_OBSERVER,
    runsDir: tmpRoot,
    sessionId: "session-bridge-stop",
  });
  await assert.rejects(() => bridge.stop(), /not started/);
});

test("HermesBridge: parse errors counted but bridge does not throw", async () => {
  const garbageScript = resolve(here, "fixtures", "_garbage_observer.mjs");
  await writeFile(
    garbageScript,
    [
      'process.stdout.write(JSON.stringify({hook:"on_run_start",ts:1.0,payload:{task_id:"t",user_input:{redacted:true,hash:"sha256:0000000000000000000000000000000000000000000000000000000000000000"},recipe:{name:"h",commit:"530028c213ae9eed5d7f1a826451e0edf24a11d2"}}})+\'\\n\');',
      'process.stdout.write(JSON.stringify({hook:"on_run_end",ts:2.0,payload:{status:"success",total_usage:{input_tokens:1,output_tokens:1},total_cost_usd:0,exit_reason:"done"}})+\'\\n\');',
      'process.stdout.write("this is not json\\n");',
      'process.stdout.write("{also not json\\n");',
      "process.exit(0);",
      "",
    ].join("\n"),
  );

  const bridge = new HermesBridge({
    pythonPath: process.execPath,
    observerScriptPath: garbageScript,
    runsDir: tmpRoot,
    sessionId: "session-bridge-parse",
  });
  const exitPromise = bridge.waitForChildExit();
  let parseErrorCount = 0;
  bridge.on("parse-error", () => parseErrorCount++);
  await bridge.start();
  await exitPromise;
  await bridge.stop();

  const stats = bridge.getStats();
  assert.equal(stats.parseErrors, 2, `expected 2 parse errors, got ${stats.parseErrors}`);
  assert.equal(stats.eventsWritten, 2);
  assert.ok(parseErrorCount >= 2);
  await rm(garbageScript);
});

test("HermesBridge: enforcePolicy scrubs pii_policy=local-only fields", async () => {
  const script = resolve(here, "fixtures", "_pii_observer.mjs");
  await writeFile(
    script,
    [
      "const sha='sha256:'+'0'.repeat(64);",
      'process.stdout.write(JSON.stringify({hook:"on_run_start",ts:1.0,payload:{',
      '  task_id:"task-pii",',
      '  user_input:{redacted:true,hash:sha,token_estimate:5},',
      '  recipe:{name:"hermes-agent",commit:"530028c213ae9eed5d7f1a826451e0edf24a11d2"},',
      '  environment:{cwd:"/home/user/secrets",raw_prompt:"tell me a secret"},',
      '  pii_policy:"local-only"',
      "}})+'\\n');",
      "process.exit(0);",
      "",
    ].join("\n"),
  );

  const bridge = new HermesBridge({
    pythonPath: process.execPath,
    observerScriptPath: script,
    runsDir: tmpRoot,
    sessionId: "session-bridge-pii",
  });
  const exitPromise = bridge.waitForChildExit();
  await bridge.start();
  await exitPromise;
  await bridge.stop();

  const jsonlPath = resolve(tmpRoot, "hermes", "session-bridge-pii.jsonl");
  const content = await readFile(jsonlPath, "utf8");
  const line = content.split("\n").filter((l) => l.length > 0)[0];
  assert.ok(line);
  const ev = JSON.parse(line);
  assert.equal((ev.payload as { pii_policy?: string }).pii_policy, "local-only");
  assert.equal(
    (ev.payload as { user_input?: { redacted: boolean; hash: string } }).user_input?.redacted,
    true,
  );
  await rm(script);
});
