import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ManifestWriter } from "../src/manifest_writer.ts";
let tmpRoot = "";
test("ManifestWriter: setup", async () => {
    tmpRoot = await mkdtemp(join(tmpdir(), "fp-manifest-"));
});
after(async () => {
    if (tmpRoot)
        await rm(tmpRoot, { recursive: true, force: true });
});
test("ManifestWriter: writes three events → file has three lines", async () => {
    const w = new ManifestWriter({
        runsDir: tmpRoot,
        harness: "pi",
        sessionId: "sess-001",
    });
    await w.write({ n: 1 });
    await w.write({ n: 2 });
    await w.write({ n: 3 });
    const hash = await w.close();
    const content = await readFile(w.path(), "utf8");
    const lines = content.split("\n").filter((l) => l.length > 0);
    assert.equal(lines.length, 3);
    assert.deepEqual(lines.map((l) => JSON.parse(l)), [{ n: 1 }, { n: 2 }, { n: 3 }]);
    assert.match(hash, /^sha256:[0-9a-f]{64}$/);
});
test("ManifestWriter: path() returns absolute path under runsDir/harness/", async () => {
    const w = new ManifestWriter({
        runsDir: tmpRoot,
        harness: "hermes",
        sessionId: "abc",
    });
    const p = w.path();
    assert.ok(p.endsWith(`${join("hermes", "abc.jsonl")}`));
    await w.write({ x: 1 });
    await w.close();
});
test("ManifestWriter: auto-creates harness subdirectory", async () => {
    const harnessDir = join(tmpRoot, "opencode");
    const w = new ManifestWriter({
        runsDir: tmpRoot,
        harness: "opencode",
        sessionId: "late",
    });
    await w.write({ ok: true });
    await w.close();
    const s = await stat(harnessDir);
    assert.ok(s.isDirectory());
});
test("ManifestWriter: same content written twice → close returns same sha256", async () => {
    const w1 = new ManifestWriter({
        runsDir: tmpRoot,
        harness: "pi",
        sessionId: "stable-a",
    });
    await w1.write({ a: 1, b: { x: 1 } });
    await w1.write({ a: 2 });
    const h1 = await w1.close();
    const w2 = new ManifestWriter({
        runsDir: tmpRoot,
        harness: "pi",
        sessionId: "stable-b",
    });
    await w2.write({ a: 1, b: { x: 1 } });
    await w2.write({ a: 2 });
    const h2 = await w2.close();
    assert.equal(h1, h2);
});
test("ManifestWriter: concurrent writes serialize (no line interleaving)", async () => {
    const w = new ManifestWriter({
        runsDir: tmpRoot,
        harness: "pi",
        sessionId: "concurrent",
    });
    const writes = [];
    for (let i = 0; i < 50; i++)
        writes.push(w.write({ i }));
    await Promise.all(writes);
    await w.close();
    const content = await readFile(w.path(), "utf8");
    const lines = content.split("\n").filter((l) => l.length > 0);
    assert.equal(lines.length, 50);
    const ids = lines
        .map((l) => JSON.parse(l))
        .map((o) => o.i)
        .sort((a, b) => a - b);
    assert.deepEqual(ids, Array.from({ length: 50 }, (_, i) => i));
});
test("ManifestWriter: write after close throws", async () => {
    const w = new ManifestWriter({
        runsDir: tmpRoot,
        harness: "pi",
        sessionId: "closed",
    });
    await w.write({ x: 1 });
    await w.close();
    await assert.rejects(() => w.write({ y: 2 }));
});
test("ManifestWriter: close() returns sha256 without throwing EBADF on Node 24", async () => {
    const w = new ManifestWriter({
        runsDir: tmpRoot,
        harness: "pi",
        sessionId: "ebadf-guard",
    });
    await w.write({ a: 1 });
    await w.write({ b: 2 });
    let hash = "";
    await assert.doesNotReject(async () => {
        hash = await w.close();
    }, (err) => {
        const code = err?.code;
        assert.notEqual(code, "EBADF", `close() must not throw EBADF on Node 24 (got: ${String(err)})`);
        return true;
    });
    assert.match(hash, /^sha256:[0-9a-f]{64}$/);
    const content = await readFile(w.path(), "utf8");
    const lines = content.split("\n").filter((l) => l.length > 0);
    assert.equal(lines.length, 2);
});
test("ManifestWriter: two parallel writers to different sessions both close", async () => {
    const wA = new ManifestWriter({
        runsDir: tmpRoot,
        harness: "pi",
        sessionId: "parallel-a",
    });
    const wB = new ManifestWriter({
        runsDir: tmpRoot,
        harness: "pi",
        sessionId: "parallel-b",
    });
    await Promise.all([
        wA.write({ who: "A", n: 1 }),
        wB.write({ who: "B", n: 1 }),
        wA.write({ who: "A", n: 2 }),
        wB.write({ who: "B", n: 2 }),
        wA.write({ who: "A", n: 3 }),
        wB.write({ who: "B", n: 3 }),
    ]);
    const [hA, hB] = await Promise.all([wA.close(), wB.close()]);
    assert.match(hA, /^sha256:[0-9a-f]{64}$/);
    assert.match(hB, /^sha256:[0-9a-f]{64}$/);
    assert.notEqual(hA, hB);
    const aContent = await readFile(wA.path(), "utf8");
    const bContent = await readFile(wB.path(), "utf8");
    const aObjs = aContent
        .split("\n")
        .filter((l) => l.length > 0)
        .map((l) => JSON.parse(l));
    const bObjs = bContent
        .split("\n")
        .filter((l) => l.length > 0)
        .map((l) => JSON.parse(l));
    assert.equal(aObjs.length, 3);
    assert.equal(bObjs.length, 3);
    assert.ok(aObjs.every((o) => o.who === "A"));
    assert.ok(bObjs.every((o) => o.who === "B"));
});
//# sourceMappingURL=manifest_writer.test.js.map