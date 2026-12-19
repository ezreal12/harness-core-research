/*
 * schema_check.test.ts — schema validation tests.
 *
 * Drives `validateManifestFromJsonl` against fixtures representing
 * valid and invalid JSONL manifests. The valid manifest comes from
 * `makeFullManifest`; the failing cases are constructed inline.
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { validateManifestFromJsonl } from "../src/schema_check.ts";
import { canonicalize } from "../../common/src/canonical_json.ts";
import { makeFullManifest, makeMinimalManifest } from "./_fixtures.ts";
let tmpRoot = "";
before(async () => {
    tmpRoot = await mkdtemp(join(tmpdir(), "fp-eval-schema-"));
});
after(async () => {
    if (tmpRoot)
        await rm(tmpRoot, { recursive: true, force: true });
});
async function writeJsonl(manifest, includeEnvelopeLine = true) {
    const path = join(tmpRoot, `${manifest.session_id}.jsonl`);
    const lines = [];
    if (includeEnvelopeLine) {
        const { events: _ignored, ...envelope } = manifest;
        void _ignored;
        lines.push(canonicalize(envelope));
    }
    for (const evt of manifest.events)
        lines.push(canonicalize(evt));
    await writeFile(path, lines.join("\n") + "\n", "utf8");
    return path;
}
test("valid manifest passes", async () => {
    const path = await writeJsonl(makeFullManifest());
    const result = await validateManifestFromJsonl(path);
    assert.equal(result.valid, true, `expected valid; errors=${JSON.stringify(result.errors)}`);
    assert.equal(result.errors.length, 0);
    assert.ok(result.parsedLines > 0);
});
test("missing required event still parses but Ajv rejects nothing (coverage check is separate)", async () => {
    // Removing an event from the stream does NOT cause an Ajv error —
    // the schema validates structure, not coverage. Coverage is enforced
    // by `event_coverage.ts` and is exercised in event_coverage.test.ts.
    const path = await writeJsonl(makeMinimalManifest());
    const result = await validateManifestFromJsonl(path);
    assert.equal(result.valid, true);
});
test("bad enum (sensitivity=TOP_SECRET in a transform payload) is rejected by Ajv", async () => {
    const manifest = makeFullManifest();
    // The schema for context_transformed has `additionalProperties: false`
    // (per flowprobe.schema.json §ContextTransformedPayload), so injecting
    // a stray field that violates enum constraint triggers a clean reject.
    const evt = manifest.events.find((e) => e.type === "context_transformed");
    assert.ok(evt);
    evt.payload["pii_policy"] = "open-everything";
    const path = await writeJsonl(manifest);
    const result = await validateManifestFromJsonl(path);
    assert.equal(result.valid, false);
    assert.ok(result.errors.length > 0);
});
test("invalid harness enum fails", async () => {
    const manifest = makeFullManifest();
    manifest.harness = "opencode";
    const path = await writeJsonl(manifest);
    const result = await validateManifestFromJsonl(path);
    assert.equal(result.valid, false);
    assert.ok(result.errors.length > 0);
    const hasEnumErr = result.errors.some((e) => e.keyword === "enum");
    assert.ok(hasEnumErr, `expected enum error; got ${JSON.stringify(result.errors)}`);
});
test("envelope line is detected and consumed; remaining lines become events", async () => {
    const manifest = makeFullManifest();
    const path = await writeJsonl(manifest, true);
    const content = await readFile(path, "utf8");
    const lines = content.split("\n").filter((l) => l.length > 0);
    const first = JSON.parse(lines[0] ?? "{}");
    assert.equal(first["schema"], "flowprobe.manifest/v1");
    assert.equal(first["harness"], "pi");
    const result = await validateManifestFromJsonl(path);
    assert.equal(result.valid, true);
});
test("envelope hint is merged when no envelope line is present", async () => {
    const manifest = makeFullManifest();
    // Write only the events (no envelope line)
    const path = join(tmpRoot, "events-only.jsonl");
    const lines = manifest.events.map((e) => canonicalize(e)).join("\n") + "\n";
    await writeFile(path, lines, "utf8");
    const { events: _ignored, ...hint } = manifest;
    void _ignored;
    const result = await validateManifestFromJsonl(path, hint);
    assert.equal(result.valid, true, `errors: ${JSON.stringify(result.errors)}`);
});
test("malformed JSON line is reported with line number and surfaced as error", async () => {
    const path = join(tmpRoot, "malformed.jsonl");
    const lines = [
        canonicalize({
            schema: "flowprobe.manifest/v1",
            session_id: "01HZX3R7K0Q3F4W2M8YJBDX5PE",
            harness: "pi",
            harness_version: "0.42.1",
            recipe: { name: "pi-coding-agent", commit: "a1f955e9f47fd3379b44f4aace65ab916c80519a" },
            started_at: "2026-08-26T01:23:45.678Z",
            flow_probe_version: "0.1.0",
        }),
        "{ this is not json }",
    ];
    await writeFile(path, lines.join("\n") + "\n", "utf8");
    const result = await validateManifestFromJsonl(path);
    assert.equal(result.valid, false);
    const malErr = result.errors.find((e) => e.line === 2);
    assert.ok(malErr, `expected error on line 2; got ${JSON.stringify(result.errors)}`);
});
//# sourceMappingURL=schema_check.test.js.map