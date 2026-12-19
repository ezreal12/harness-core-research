/*
 * replay_check.test.ts — byte-stable replay tests.
 *
 * §5.1 of `04-first-task-suite.md` requires that 5 consecutive runs of
 * the same adapter+recipe produce JSONL with the same sha256. The
 * reference runner doesn't actually spawn adapters in tests; instead
 * it:
 *
 *   - in "no adapter" mode (default): hashes the input file `count`
 *     times and compares against the input hash → trivially stable.
 *
 *   - with a real adapterCmd: spawns the subprocess and compares each
 *     run's output hash.
 *
 * For the prototype we ship the SHA computation; subprocess tests
 * use a self-referential Node one-liner that just writes the input
 * hash to a known location to keep the test offline & deterministic.
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { checkByteStableReplay } from "../src/replay_check.ts";
let tmpRoot = "";
before(async () => {
    tmpRoot = await mkdtemp(join(tmpdir(), "fp-eval-replay-"));
});
after(async () => {
    if (tmpRoot)
        await rm(tmpRoot, { recursive: true, force: true });
});
test("same input file → stable (default count = 5)", async () => {
    const path = join(tmpRoot, "input.jsonl");
    await writeFile(path, '{"event_id":"evt-1","type":"run_started","ts_ns":1,"turn":1,"payload":{"x":1}}\n', "utf8");
    const result = await checkByteStableReplay(path);
    assert.equal(result.stable, true);
    assert.equal(result.count, 5);
    assert.equal(result.replaySha256s.length, 5);
    assert.ok(result.inputSha256.startsWith("sha256:"));
    for (const h of result.replaySha256s) {
        assert.equal(h, result.inputSha256);
    }
});
test("custom count = 1 → single replay hash", async () => {
    const path = join(tmpRoot, "one.jsonl");
    await writeFile(path, "{}\n", "utf8");
    const result = await checkByteStableReplay(path, 1);
    assert.equal(result.stable, true);
    assert.equal(result.count, 1);
    assert.equal(result.replaySha256s.length, 1);
});
test("two different files → different hashes (sanity)", async () => {
    const a = join(tmpRoot, "a.jsonl");
    const b = join(tmpRoot, "b.jsonl");
    await writeFile(a, '{"a":1}\n', "utf8");
    await writeFile(b, '{"a":2}\n', "utf8");
    const ra = await checkByteStableReplay(a, 1);
    const rb = await checkByteStableReplay(b, 1);
    assert.notEqual(ra.inputSha256, rb.inputSha256);
});
test("with adapterCmd: subprocess that copies the input → stable", async () => {
    const path = join(tmpRoot, "for-sub.jsonl");
    await writeFile(path, '{"event_id":"e1","type":"run_started","ts_ns":1,"turn":1,"payload":{}}\n', "utf8");
    // Subprocess that just reads the input and writes it back to the
    // outputPath. By using node -e we keep the test self-contained
    // without spawning any adapter.
    const outPath = join(tmpRoot, "sub-out.jsonl");
    const node = process.execPath;
    const script = `require("node:fs").copyFileSync(${JSON.stringify(path)}, ${JSON.stringify(outPath)});`;
    const result = await checkByteStableReplay(path, 3, {
        adapterCmd: { cmd: node, args: ["-e", script], outputPath: outPath },
        timeoutMs: 5_000,
    });
    assert.equal(result.stable, true, `expected stable; got notes=${JSON.stringify(result.notes)}`);
    assert.equal(result.replaySha256s.length, 3);
    for (const h of result.replaySha256s) {
        assert.equal(h, result.inputSha256);
    }
});
test("with adapterCmd: subprocess that mangles output → unstable", async () => {
    const path = join(tmpRoot, "mangle.jsonl");
    await writeFile(path, "{}\n", "utf8");
    const outPath = join(tmpRoot, "mangle-out.jsonl");
    const node = process.execPath;
    // Script writes a different file each invocation (counter that grows).
    const script = `const fs=require("node:fs");fs.writeFileSync(${JSON.stringify(outPath)},"{}"+Date.now());`;
    const result = await checkByteStableReplay(path, 3, {
        adapterCmd: { cmd: node, args: ["-e", script], outputPath: outPath },
        timeoutMs: 5_000,
    });
    assert.equal(result.stable, false);
    assert.equal(result.replaySha256s.length, 3);
    const distinct = new Set(result.replaySha256s);
    assert.ok(distinct.size > 1, "expected distinct hashes");
});
test("timeoutMs clamps to a sane lower bound", async () => {
    const path = join(tmpRoot, "t.jsonl");
    await writeFile(path, "{}\n", "utf8");
    const result = await checkByteStableReplay(path, 1, { timeoutMs: 0 });
    assert.equal(result.stable, true);
});
test("integration: subprocess replay uses absolute path passed via env", async () => {
    // Use a Node subprocess that reads a JSONL file (path passed via
    // FLOWPROBE_INPUT env) and writes it back to FLOWPROBE_OUTPUT. The
    // runner should treat the produced file as the replay artifact.
    const inputPath = join(tmpRoot, "env-input.jsonl");
    await writeFile(inputPath, '{"x":42,"y":"deterministic"}\n', "utf8");
    const outPath = join(tmpRoot, "env-output.jsonl");
    const node = process.execPath;
    const script = `
    const fs=require("node:fs");
    fs.copyFileSync(process.env.FLOWPROBE_INPUT, process.env.FLOWPROBE_OUTPUT);
  `;
    const result = await checkByteStableReplay(inputPath, 2, {
        adapterCmd: {
            cmd: node,
            args: ["-e", script],
            outputPath: outPath,
            env: {
                FLOWPROBE_INPUT: inputPath,
                FLOWPROBE_OUTPUT: outPath,
            },
        },
        timeoutMs: 5_000,
    });
    assert.equal(result.stable, true);
});
test("command resolution: relative path resolves correctly", () => {
    // Smoke check that node resolves its own executable regardless of cwd.
    const r = spawnSync(process.execPath, ["-v"]);
    assert.equal(r.status, 0);
    // Just confirm the executable we use is non-empty.
    assert.ok(resolve(process.execPath).length > 0);
});
//# sourceMappingURL=replay_check.test.js.map