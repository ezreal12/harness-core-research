/*
 * runner.test.ts — EvalRunner integration tests.
 *
 * End-to-end smoke test of `EvalRunner.runAll` against a JSONL built
 * from `makeFullManifest`. Verifies that all four checks pass and the
 * report's `pass` flag is true. Also verifies report shape and JSON
 * serialisation.
 */
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EvalRunner } from "../src/runner.ts";
import { formatReport } from "../src/report.ts";
import { canonicalize } from "../../common/src/canonical_json.ts";
import { makeFullManifest, makeMinimalManifest, } from "./_fixtures.ts";
let tmpRoot = "";
let fullPath = "";
let minimalPath = "";
before(async () => {
    tmpRoot = await mkdtemp(join(tmpdir(), "fp-eval-runner-"));
    fullPath = await writeManifest(makeFullManifest(), "full");
    minimalPath = await writeManifest(makeMinimalManifest(), "minimal");
});
after(async () => {
    if (tmpRoot)
        await rm(tmpRoot, { recursive: true, force: true });
});
async function writeManifest(manifest, nameSuffix) {
    // Use a custom suffix to avoid collisions between fixtures that share
    // the same session_id.
    const path = join(tmpRoot, `${manifest.session_id}-${nameSuffix}.jsonl`);
    const { events: _ignored, ...envelope } = manifest;
    void _ignored;
    const lines = [canonicalize(envelope)];
    for (const evt of manifest.events)
        lines.push(canonicalize(evt));
    await writeFile(path, lines.join("\n") + "\n", "utf8");
    return path;
}
test("EvalRunner.runAll on full manifest → pass", async () => {
    // Sanity check: the path must point to a JSONL with envelope + 15 events.
    const fs = await import("node:fs/promises");
    const sanityContent = await fs.readFile(fullPath, "utf8");
    const sanityLines = sanityContent.split("\n").filter((l) => l.length > 0);
    assert.equal(sanityLines.length, 16, `expected 16 lines in ${fullPath}; got ${sanityLines.length}`);
    const runner = new EvalRunner();
    const report = await runner.runAll(fullPath);
    assert.equal(report.pass, true, `expected pass; report=${JSON.stringify(report, null, 2)}`);
    assert.equal(report.results.schema.valid, true);
    assert.equal(report.results.coverage.passed, true);
    assert.equal(report.results.replay.stable, true);
    assert.equal(report.results.privacy.clean, true);
    assert.equal(report.results.crossHarness, undefined);
    assert.ok(report.summary.passed.length >= 4);
    assert.equal(report.summary.failed.length, 0);
    assert.match(report.timestamp, /^\d{4}-\d{2}-\d{2}T/);
    assert.equal(report.runnerVersion, "0.1.0");
});
test("EvalRunner.runAll on minimal manifest → coverage fails", async () => {
    const runner = new EvalRunner();
    const report = await runner.runAll(minimalPath);
    assert.equal(report.pass, false);
    assert.equal(report.results.coverage.passed, false);
    assert.ok(report.results.coverage.optionalAbsentUnmarked.length > 0);
    assert.deepEqual(report.summary.failed, ["coverage"]);
});
test("EvalRunner.runAll with cross-harness input produces crossHarness result", async () => {
    const runner = new EvalRunner();
    const hermesPath = await writeManifest(makeFullManifest({ harness: "hermes" }), "hermes");
    const report = await runner.runAll(fullPath, {
        crossHarness: [
            { harness: "pi", manifest: require_manifest(fullPath) },
            { harness: "hermes", manifest: require_manifest(hermesPath) },
        ],
    });
    assert.ok(report.results.crossHarness);
    assert.equal(report.results.crossHarness.passed, true);
});
function require_manifest(path) {
    // Synchronously load the JSONL we just wrote. The runner pipeline
    // bypasses the JSONL format and consumes Manifest objects directly,
    // so we parse the first envelope line.
    const raw = readFileSync(path, "utf8");
    const lines = raw.split("\n").filter((l) => l.length > 0);
    const first = JSON.parse(lines[0] ?? "{}");
    // The JSONL envelope lacks `events`; re-attach them from the test
    // file's other lines.
    const events = lines.slice(1).map((l) => JSON.parse(l));
    return { ...first, events };
}
test("formatReport: JSON output is parseable", async () => {
    const runner = new EvalRunner();
    const report = await runner.runAll(fullPath);
    const text = formatReport(report, "json");
    const parsed = JSON.parse(text);
    assert.equal(parsed.pass, true);
    assert.equal(parsed.runnerVersion, "0.1.0");
});
test("formatReport: text output contains all section headers", async () => {
    const runner = new EvalRunner();
    const report = await runner.runAll(fullPath);
    const text = formatReport(report, "text");
    assert.match(text, /\[schema\]/);
    assert.match(text, /\[coverage\]/);
    assert.match(text, /\[replay\]/);
    assert.match(text, /\[privacy\]/);
    assert.match(text, /overall: PASS/);
});
test("formatReport: markdown output contains a check table", async () => {
    const runner = new EvalRunner();
    const report = await runner.runAll(fullPath);
    const text = formatReport(report, "markdown");
    assert.match(text, /\| check \| result \|/);
    assert.match(text, /\| schema \| PASS \|/);
});
//# sourceMappingURL=runner.test.js.map