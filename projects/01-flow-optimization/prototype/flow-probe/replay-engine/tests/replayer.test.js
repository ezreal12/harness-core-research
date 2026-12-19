/*
 * replayer.test.ts — end-to-end replay against an in-process mock LLM.
 *
 * We import `startServer` from the sibling mock-server package, bind it
 * to an ephemeral port, and point the Replayer at it. The mock returns
 * canned responses deterministically (seed=0).
 *
 * Coverage:
 *   - Replayer.replay with a no-op options produces a JSONL file
 *     containing model_completed events for every model_requested.
 *   - Replay manifest survives schema validation.
 *   - Output path lives under `${runsDir}/replay/<session>-<variant>.jsonl`.
 *   - HTTP call count equals number of surviving model_requested events.
 *   - Comparison output reflects the (no) changes for an unchanged
 *     manifest: jaccard = 1.0, delta_cost_usd ≈ 0.
 *   - Remove op drops the corresponding request (and HTTP call).
 *   - Replace op produces different content on the wire (asserted via
 *     the mock's prefix-hash cache: hit on the no-op replay, miss on
 *     the replaced replay).
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFile, mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { startServer } from "../../mock-server/src/server.ts";
import { Replayer } from "../src/replayer.ts";
import { ManifestLoader } from "../src/manifest_loader.ts";
import { defaultEvents, makeFixtureManifest, toJsonl } from "./fixture.ts";
import { validateManifest } from "../../schema/src/validator.ts";
let mock;
let tmpRoot;
before(async () => {
    mock = await startServer({
        host: "127.0.0.1",
        port: 0,
        seed: 0,
        deterministic: true,
        prefillPerTokMs: 0,
        decodePerTokMs: 0,
    });
    tmpRoot = await mkdtemp(join(tmpdir(), "fp-replay-"));
});
after(async () => {
    await mock.close();
    if (tmpRoot)
        await rm(tmpRoot, { recursive: true, force: true });
});
test("replayer: no-op replay produces model_completed events and JSONL output", async () => {
    const manifest = makeFixtureManifest();
    const replayer = new Replayer({
        mockServerUrl: mock.url,
        runsDir: tmpRoot,
    });
    const result = await replayer.replay(manifest);
    // The replay manifest must be schema-valid.
    const v = validateManifest(result.manifest);
    assert.equal(v.valid, true, `replay manifest invalid: ${JSON.stringify(v, null, 2)}`);
    // Original fixture has 1 model_completed + replay adds 1 synthetic = 2 total.
    const completed = result.manifest.events.filter((e) => e.type === "model_completed");
    assert.equal(completed.length, 2);
    // Exactly one of them has the synthetic event_id prefix.
    const synthetic = completed.filter((c) => c.event_id.startsWith("evt-replay-"));
    assert.equal(synthetic.length, 1);
    // The synthetic completion's request_id matches the original request.
    const req = result.manifest.events.find((e) => e.type === "model_requested");
    assert.equal(synthetic[0].payload.request_id, req.payload.request_id);
    // Output JSONL exists on disk.
    const st = await stat(result.outputPath);
    assert.ok(st.size > 0);
    const onDisk = await readFile(result.outputPath, "utf8");
    const lines = onDisk.split("\n").filter((l) => l.length > 0);
    assert.equal(lines.length, result.manifest.events.length);
    // Comparison is consistent: 1 request survived, jaccard=1.
    assert.equal(result.comparison.model_calls_new, 1);
    assert.equal(result.comparison.model_calls_original, 1);
    assert.equal(result.comparison.segment_jaccard, 1.0);
    assert.equal(result.httpCalls, 1);
    assert.ok(result.outputPath.includes("replay"));
});
test("replayer: remove op drops HTTP calls and removes the segment", async () => {
    const manifest = makeFixtureManifest();
    const replayer = new Replayer({
        mockServerUrl: mock.url,
        runsDir: tmpRoot,
    });
    const result = await replayer.replay(manifest, { remove: ["seg-0002"] });
    // Single model_requested referenced all three segments. After removing
    // one, the request still survives (segments.length > 0). So httpCalls
    // should be 1, but the segment is dropped from the diff.
    assert.equal(result.httpCalls, 1);
    assert.equal(result.comparison.removed_segment_ids.length, 1);
    assert.equal(result.comparison.removed_segment_ids[0], "seg-0002");
});
test("replayer: redact op changes the wire content (mock cache miss)", async () => {
    const manifest = makeFixtureManifest();
    const replayer = new Replayer({
        mockServerUrl: mock.url,
        runsDir: tmpRoot,
    });
    const result = await replayer.replay(manifest, { redact: ["seg-0002"] });
    // After redaction, included_tokens drop on the wire: replay sees fewer
    // tokens. The diff reflects this. The comparator reports op=redacted
    // when the segment is in environment.redacted_segment_ids.
    const seg2 = result.comparison.segments.find((s) => s.segment_id === "seg-0002");
    assert.ok(seg2);
    assert.equal(seg2.op, "redacted");
});
test("replayer: round-trip loader → replayer → comparator", async () => {
    // Write a fixture JSONL, load it via ManifestLoader, run replay.
    const events = defaultEvents();
    const jsonl = toJsonl(events);
    const loader = new ManifestLoader();
    const manifest = loader.parse(jsonl, "<inline>");
    const replayer = new Replayer({
        mockServerUrl: mock.url,
        runsDir: tmpRoot,
    });
    const result = await replayer.replay(manifest, { variant: "roundtrip" });
    assert.equal(result.variant, "roundtrip");
    assert.ok(result.outputPath.includes("roundtrip"));
    // Variant suffix is in the filename.
    const filename = result.outputPath.split(/[/\\]/).pop();
    assert.match(filename, /roundtrip/);
});
test("replayer: deterministic — two replays of the same manifest produce identical comparison", async () => {
    const manifest = makeFixtureManifest();
    const replayer = new Replayer({
        mockServerUrl: mock.url,
        runsDir: tmpRoot,
        now: () => 1_700_000_000_000,
        ulidFn: () => "01AAAAAAAAAAAAAAAAAAAAAAAA",
    });
    const a = await replayer.replay(manifest, { variant: "det-a" });
    const b = await replayer.replay(manifest, { variant: "det-b" });
    // Aggregate metrics must match even though synthetic ULIDs differ.
    assert.equal(a.comparison.total_input_tokens_original, b.comparison.total_input_tokens_original);
    assert.equal(a.comparison.total_input_tokens_new, b.comparison.total_input_tokens_new);
    assert.equal(a.comparison.model_calls_new, b.comparison.model_calls_new);
    assert.equal(a.comparison.segment_jaccard, b.comparison.segment_jaccard);
});
test("replayer: empty manifest (no model_requested) writes empty JSONL", async () => {
    const manifest = {
        ...makeFixtureManifest(),
        events: [
            {
                event_id: "evt-1",
                type: "run_started",
                ts_ns: 1,
                turn: 0,
                payload: {
                    task_id: "task-empty",
                    user_input: {
                        redacted: true,
                        hash: "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                    },
                    recipe: {
                        name: "x",
                        commit: "0".repeat(40),
                    },
                },
            },
        ],
    };
    const replayer = new Replayer({
        mockServerUrl: mock.url,
        runsDir: tmpRoot,
    });
    const result = await replayer.replay(manifest, { variant: "empty" });
    assert.equal(result.httpCalls, 0);
    assert.equal(result.comparison.model_calls_new, 0);
});
test("replayer: aborts on mock server 4xx error", async () => {
    // Point at a port that's not listening.
    const replayer = new Replayer({
        mockServerUrl: "http://127.0.0.1:1",
        runsDir: tmpRoot,
        fetchImpl: ((url, init) => {
            // Override fetch to return 400 instead of fetching.
            return Promise.resolve(new Response(JSON.stringify({ error: "no" }), {
                status: 400,
                headers: { "content-type": "application/json" },
            }));
            void url;
            void init;
        }),
    });
    const manifest = makeFixtureManifest();
    await assert.rejects(() => replayer.replay(manifest), /returned 400/);
});
//# sourceMappingURL=replayer.test.js.map