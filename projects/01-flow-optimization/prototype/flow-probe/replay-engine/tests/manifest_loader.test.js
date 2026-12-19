/*
 * manifest_loader.test.ts — exercises the JSONL → Manifest pipeline.
 *
 * Coverage:
 *   - per-line event format (default)
 *   - envelope-first JSONL
 *   - mixed: envelope + extra events appended on subsequent lines
 *   - schema validation: rejects manifest with missing required field
 *   - empty input throws
 *   - JSON parse error surfaces with line number
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { ManifestLoader, ManifestValidationError } from "../src/manifest_loader.ts";
import { defaultEvents, makeFixtureManifest, toJsonl } from "./fixture.ts";
test("loadFromFile: per-line events format", async () => {
    const events = defaultEvents();
    const jsonl = toJsonl(events);
    const loader = new ManifestLoader();
    const manifest = loader.parse(jsonl, "<inline>");
    assert.equal(manifest.schema, "flowprobe.manifest/v1");
    assert.equal(manifest.events.length, events.length);
    // session_id is derived as a deterministic UUIDv7 from the first event_id.
    assert.match(manifest.session_id, /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    // Recipe copied from run_started payload.
    assert.equal(manifest.recipe.name, "pi-coding-agent");
    assert.equal(manifest.recipe.commit, "a1f955e9f47fd3379b44f4aace65ab916c80519a");
    // The first run_started event is in the events array; the loader just
    // doesn't extract it as a top-level field.
    assert.equal(manifest.events[0].type, "run_started");
});
test("parse: envelope-first JSONL with appended events", () => {
    const envelope = makeFixtureManifest();
    const extra = toJsonl([
        {
            event_id: "evt-extra-1",
            type: "state_changed",
            ts_ns: 1,
            turn: 0,
            payload: {
                key: "test/key",
                before_hash: "sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                after_hash: "sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
                scope: "session",
                reason: "test",
            },
        },
    ]);
    const jsonl = JSON.stringify(envelope) + "\n" + extra;
    const loader = new ManifestLoader();
    const manifest = loader.parse(jsonl, "<inline>");
    assert.equal(manifest.events.length, envelope.events.length + 1);
    assert.equal(manifest.events.at(-1).type, "state_changed");
});
test("parse: rejects invalid JSON with line number", () => {
    const loader = new ManifestLoader({ skipValidation: true });
    const bad = '{"type":"run_started","ts_ns":1}\nnot json\n';
    assert.throws(() => loader.parse(bad, "<inline>"), /line 2 of <inline>/);
});
test("parse: empty input throws", () => {
    const loader = new ManifestLoader();
    assert.throws(() => loader.parse("", "<empty>"), /no JSONL lines found/);
});
test("validateManifest: invalid manifest raises ManifestValidationError", () => {
    // Missing required `recipe` field.
    const invalid = {
        schema: "flowprobe.manifest/v1",
        session_id: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
        harness: "pi",
        harness_version: "0.42.1",
        started_at: "2026-08-26T01:23:45.678Z",
        flow_probe_version: "0.1.0",
        events: [],
    };
    const loader = new ManifestLoader();
    assert.throws(() => loader.parse(JSON.stringify(invalid) + "\n", "<bad>"), (err) => err instanceof ManifestValidationError);
});
test("skipValidation: passes an invalid manifest through", () => {
    // Missing required envelope fields. The per-line events parser will
    // treat the JSONL as one event-per-line; the synthetic envelope is
    // constructed from `run_started`. With skipValidation=true, Ajv is
    // not invoked and the loader returns whatever it built.
    const loader = new ManifestLoader({ skipValidation: true });
    const bad = '{"event_id":"evt-1","type":"run_started","ts_ns":1,"turn":0,"payload":{"task_id":"t","user_input":{"redacted":true,"hash":"sha256:aa"},"recipe":{"name":"r","commit":"' +
        "0".repeat(40) + '"}}}\n';
    const out = loader.parse(bad, "<bad>");
    assert.equal(out.events.length, 1);
});
test("fallback options: harness, recipe populated when run_started missing", () => {
    // Per-line events with no run_started; one event per line.
    const eventLine = JSON.stringify({
        event_id: "evt-orphan-1",
        type: "model_requested",
        ts_ns: 1,
        turn: 1,
        payload: {
            request_id: "req-orphan",
            model_requested: "x",
            operation: "chat",
            messages_count: 1,
            tools_count: 0,
            segments: [],
            included_tokens: 0,
            excluded_tokens: 0,
            cacheable_tokens: 0,
            estimated_cost_usd: 0,
            pii_policy: "unrestricted",
        },
    });
    const loader = new ManifestLoader({
        fallbackHarness: "hermes",
        fallbackHarnessVersion: "0.7.2",
        fallbackFlowProbeVersion: "0.2.0",
        fallbackRecipeName: "hermes-agent",
    });
    const m = loader.parse(eventLine + "\n", "<orphan>");
    assert.equal(m.harness, "hermes");
    assert.equal(m.harness_version, "0.7.2");
    assert.equal(m.flow_probe_version, "0.2.0");
    assert.equal(m.recipe.name, "hermes-agent");
    // session_id is derived as a deterministic UUIDv7 from the first event_id.
    assert.match(m.session_id, /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});
//# sourceMappingURL=manifest_loader.test.js.map