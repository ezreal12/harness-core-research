/*
 * smoke.test.ts — end-to-end smoke test for the FlowProbe prototype.
 *
 * Validates that all 10 packages compose correctly:
 *
 *   1. mock-server     (booted as a child process on port 19999)
 *   2. schema          (ajv validation of the assembled manifest)
 *   3. common          (ManifestWriter / canonical_json / pii_scrubber)
 *   4. pi-adapter      (driven in-process via FlowProbeExtension)
 *   5. replay-engine   (counterfactual `remove` op + replay)
 *   6. eval-runner     (schema, coverage, replay, privacy, cross-harness)
 *   7. recipes         (synthetic sb-1 fixture built in _fixtures.ts)
 *
 * The test emits a final smoke-report.json under the tmp dir so the
 * `scripts/run-smoke.mjs` runner can pretty-print a pass/fail summary
 * regardless of the underlying node:test runner format.
 *
 * Notes:
 *   - The mock-server is forked fresh per test (`--seed 0`) so the
 *     `model_requested` events are deterministic across runs.
 *   - We deliberately reuse the live adapter (FlowProbeExtension) — no
 *     mocks — so a regression in any of (common / adapter / extension
 *     surface) surfaces as a smoke failure.
 */
import { after, before, describe, it, } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { resolve } from "node:path";
import { access, constants, mkdir, readFile, } from "node:fs/promises";
import { EvalRunner } from "../../eval-runner/src/runner.ts";
import { checkEventCoverage } from "../../eval-runner/src/event_coverage.ts";
import { checkPrivacy } from "../../eval-runner/src/privacy_check.ts";
import { validateManifestFromJsonl } from "../../eval-runner/src/schema_check.ts";
import { drivePiAdapter, EVAL_RUNNER_ROOT, fileExists, log, makeTmpWorkspace, readJsonlLines, REPLAY_ENGINE_ROOT, sha256File, startMockServer, writeJson, } from "../src/_lib.ts";
import { buildHermesFixture, buildPiFixture, resetFixtureCounter, } from "../src/_fixtures.ts";
let mock = null;
let work = null;
let startedAt = 0;
async function ensureFile(path) {
    await access(path, constants.F_OK);
}
async function runReplayEngine(manifestPath, outDir, mockUrl, removeSegmentIds) {
    const args = [
        "--import",
        "./scripts/register_loader.mjs",
        "--experimental-strip-types",
        "src/cli.ts",
        "--manifest",
        manifestPath,
        "--mock-url",
        mockUrl,
        "--runs-dir",
        outDir,
        "--variant",
        `remove-${removeSegmentIds.length}`,
        "--json",
        ...removeSegmentIds.flatMap((id) => ["--remove", id]),
    ];
    log(`spawning replay-engine: node ${args.join(" ")}`);
    return await new Promise((resolveDone) => {
        const child = spawn(process.execPath, args, {
            cwd: REPLAY_ENGINE_ROOT,
            stdio: ["ignore", "pipe", "pipe"],
        });
        const stdoutChunks = [];
        const stderrChunks = [];
        child.stdout.on("data", (chunk) => stdoutChunks.push(chunk));
        child.stderr.on("data", (chunk) => stderrChunks.push(chunk));
        child.once("error", (err) => {
            resolveDone({
                stdout: Buffer.concat(stdoutChunks).toString("utf8"),
                stderr: Buffer.concat(stderrChunks).toString("utf8") + String(err),
                code: -1,
            });
        });
        child.once("exit", (code) => {
            resolveDone({
                stdout: Buffer.concat(stdoutChunks).toString("utf8"),
                stderr: Buffer.concat(stderrChunks).toString("utf8"),
                code: code ?? -1,
            });
        });
    });
}
describe("FlowProbe smoke: end-to-end mock-server + pi-adapter + replay-engine + eval-runner", () => {
    before(async () => {
        startedAt = Date.now();
        work = await makeTmpWorkspace();
        mock = await startMockServer({ port: 19999, seed: 0 });
        await mock.ready;
    }, 30_000);
    after(async () => {
        if (mock)
            await mock.close();
        if (work)
            await work.cleanup();
    });
    it("boots mock-server, drives Pi adapter, runs all eval-runner checks, replays with remove", async () => {
        assert.ok(work, "tmp workspace not allocated");
        assert.ok(mock, "mock server not started");
        const ws = work;
        const ms = mock;
        const checks = [];
        // ---- Step 1: drive Pi adapter in-process ----------------------
        resetFixtureCounter();
        let adapterJsonl = "";
        let events = [];
        try {
            adapterJsonl = await drivePiAdapter({
                runsDir: ws.piRunsDir,
            });
            await ensureFile(adapterJsonl);
            events = await readJsonlLines(adapterJsonl);
            checks.push({
                name: "adapter-emits-jsonl",
                passed: events.length >= 6,
                detail: `JSONL at ${adapterJsonl} contains ${events.length} events (need ≥ 6)`,
            });
        }
        catch (err) {
            checks.push({
                name: "adapter-emits-jsonl",
                passed: false,
                detail: `Pi adapter failed to emit JSONL: ${err instanceof Error ? err.message : String(err)}`,
            });
        }
        // ---- Step 2: schema validation (eval-runner/schema_check.ts) --
        let schemaValid = false;
        let schemaDetail = "(skipped)";
        if (adapterJsonl) {
            try {
                const result = await validateManifestFromJsonl(adapterJsonl);
                schemaValid = result.valid;
                schemaDetail = result.errors.length === 0
                    ? `assembled=${result.assembled}, parsed=${result.parsedLines}`
                    : `${result.errors.length} errors: ${JSON.stringify(result.errors.slice(0, 2), null, 2)}`;
            }
            catch (err) {
                schemaDetail = `threw: ${err instanceof Error ? err.message : String(err)}`;
            }
            checks.push({
                name: "schema-validation",
                passed: schemaValid,
                detail: schemaDetail,
            });
        }
        // ---- Step 3: event coverage check (eval-runner/event_coverage) ----
        let coveragePassed = false;
        let coverageDetail = "(skipped)";
        if (adapterJsonl) {
            try {
                const { assembleManifest } = await import("../../eval-runner/src/schema_check.ts");
                const assembled = await assembleManifest(adapterJsonl);
                const coverage = checkEventCoverage(assembled.manifest);
                coveragePassed = coverage.passed;
                const requiredMissing = coverage.requiredAbsent.join(",") || "(none)";
                const optionalUnmarked = coverage.optionalAbsentUnmarked.join(",") || "(none)";
                coverageDetail =
                    `covered ${coverage.covered.length}/${coverage.covered.length + coverage.absent.length}; ` +
                        `requiredMissing=${requiredMissing}; optionalUnmarked=${optionalUnmarked}`;
            }
            catch (err) {
                coverageDetail = `threw: ${err instanceof Error ? err.message : String(err)}`;
            }
            checks.push({
                name: "event-coverage",
                passed: coveragePassed,
                detail: coverageDetail,
            });
        }
        // ---- Step 4: privacy check (eval-runner/privacy_check.ts) -----
        let privacyClean = false;
        let privacyDetail = "(skipped)";
        if (adapterJsonl) {
            try {
                const result = await checkPrivacy(adapterJsonl);
                privacyClean = result.clean;
                privacyDetail = result.violations.length === 0
                    ? `scanned ${result.scannedLines} lines; clean`
                    : `${result.violations.length} violations: ${JSON.stringify(result.violations.slice(0, 2), null, 2)}`;
            }
            catch (err) {
                privacyDetail = `threw: ${err instanceof Error ? err.message : String(err)}`;
            }
            checks.push({
                name: "privacy-check",
                passed: privacyClean,
                detail: privacyDetail,
            });
        }
        // ---- Step 5: replay-engine with --remove seg-0002 --------------
        let replayJsonl = null;
        let replayPassed = false;
        let replayDetail = "(skipped)";
        if (adapterJsonl) {
            try {
                // The adapter JSONL emits segments with ids like seg-agents,
                // seg-user; the remove op targets `seg-user` (the second
                // context_discovered bucket) to validate the replay engine
                // applies segment_ops correctly to a freshly-produced manifest.
                const { ManifestLoader } = await import("../../replay-engine/src/manifest_loader.ts");
                const loader = new ManifestLoader({ fallbackHarness: "pi" });
                const manifest = await loader.loadFromFile(adapterJsonl);
                const presentSegments = new Set();
                for (const ev of manifest.events) {
                    if (ev.type === "context_discovered") {
                        for (const id of ev.payload.segment_ids)
                            presentSegments.add(id);
                    }
                }
                // Pick the second segment if available, otherwise any one.
                const segments = [...presentSegments];
                const removeId = segments[1] ?? segments[0] ?? "seg-agents";
                replayDetail = `removing segment '${removeId}' (of ${segments.length})`;
                const result = await runReplayEngine(adapterJsonl, ws.evalRunsDir, ms.url + "/v1", [removeId]);
                if (result.code !== 0 && result.code !== 2) {
                    // exit code 2 = warning that all model calls were dropped
                    // (acceptable for a remove op that empties the request). Any
                    // other non-zero is a hard error.
                    throw new Error(`replay-engine exited with code ${result.code}: ${result.stderr.slice(0, 400)}`);
                }
                // Find the replay output file under ${runsDir}/replay/.
                const replayDir = resolve(ws.evalRunsDir, "replay");
                if (!(await fileExists(replayDir))) {
                    throw new Error(`replay dir not created at ${replayDir}`);
                }
                const { readdir } = await import("node:fs/promises");
                const entries = await readdir(replayDir);
                const jsonls = entries.filter((f) => f.endsWith(".jsonl"));
                if (jsonls.length === 0) {
                    throw new Error(`replay dir is empty: ${replayDir} (stdout=${result.stdout.slice(0, 200)})`);
                }
                replayJsonl = resolve(replayDir, jsonls[0]);
                const replayEvents = await readJsonlLines(replayJsonl);
                replayPassed = replayEvents.length > 0;
                replayDetail +=
                    ` → ${replayJsonl} (${replayEvents.length} events, exit=${result.code})`;
            }
            catch (err) {
                replayDetail = `threw: ${err instanceof Error ? err.message : String(err)}`;
            }
            checks.push({
                name: "replay-engine-remove",
                passed: replayPassed,
                detail: replayDetail,
            });
        }
        // ---- Step 6: eval-runner on the replay output -----------------
        let evalReport = null;
        let evalRunPassed = false;
        let evalDetail = "(skipped)";
        if (replayJsonl) {
            try {
                const runner = new EvalRunner();
                const report = await runner.runAll(replayJsonl, { replayCount: 1 });
                evalReport = report;
                evalRunPassed = report.pass;
                evalDetail =
                    `schema=${report.results.schema.valid} ` +
                        `coverage=${report.results.coverage.passed} ` +
                        `replay=${report.results.replay.stable} ` +
                        `privacy=${report.results.privacy.clean}`;
            }
            catch (err) {
                evalDetail = `threw: ${err instanceof Error ? err.message : String(err)}`;
            }
            checks.push({
                name: "eval-runner-on-replay",
                passed: evalRunPassed,
                detail: evalDetail,
            });
        }
        // ---- Step 7: cross-harness diff (programmatic fixtures) --------
        let crossHarnessPassed = false;
        let crossHarnessDiff = null;
        let crossDetail = "(skipped)";
        try {
            const { diffManifests } = await import("../../eval-runner/src/cross_harness_diff.ts");
            const pi = buildPiFixture();
            const hermes = buildHermesFixture();
            crossHarnessDiff = diffManifests([
                { harness: "pi", manifest: pi },
                { harness: "hermes", manifest: hermes },
            ]);
            crossHarnessPassed = crossHarnessDiff.passed;
            crossDetail = `pi: ${crossHarnessDiff.harnesses.join(",")}; ` +
                `tokens: ${JSON.stringify(crossHarnessDiff.tokens)}; ` +
                `groups: ${Object.entries(crossHarnessDiff.fieldGroupCoverage)
                    .filter(([, row]) => Object.values(row).every((e) => e.covered))
                    .map(([g]) => g)
                    .join(",")}`;
        }
        catch (err) {
            crossDetail = `threw: ${err instanceof Error ? err.message : String(err)}`;
        }
        checks.push({
            name: "cross-harness-diff",
            passed: crossHarnessPassed,
            detail: crossDetail,
        });
        // ---- Build final report ----------------------------------------
        const passedChecks = checks.filter((c) => c.passed).map((c) => c.name);
        const failedChecks = checks.filter((c) => !c.passed).map((c) => c.name);
        const overallPass = failedChecks.length === 0;
        const report = {
            pass: overallPass,
            timestamp: new Date().toISOString(),
            durationMs: Date.now() - startedAt,
            checks,
            artifacts: {
                adapterJsonl,
                replayJsonl,
                evalReport,
            },
            notes: [
                "Schema-validates against flowprobe-schema/flowprobe.schema.json",
                "Replay engine is invoked with --remove to exercise segment_ops",
                "Cross-harness diff uses programmatic fixtures (Pi + Hermes)",
                "Mock server is forked fresh per test on port 19999",
            ],
        };
        const reportPath = resolve(ws.root, "smoke-report.json");
        await mkdir(ws.root, { recursive: true });
        await writeJson(reportPath, report);
        // Expose the diff in the test output so debug runs can inspect it.
        if (crossHarnessDiff && process.env["FLOWPROBE_INTEGRATION_VERBOSE"] === "1") {
            log(`cross-harness field-group coverage: ${JSON.stringify(crossHarnessDiff.fieldGroupCoverage, null, 2)}`);
            log(`cross-harness source-enum coverage: ${JSON.stringify(crossHarnessDiff.sourceEnumCoverage, null, 2)}`);
        }
        // Assert: every individual check passed.
        assert.deepEqual(failedChecks, [], `flow-probe smoke: ${failedChecks.length} check(s) failed — ${JSON.stringify(checks, null, 2)}\nReport at: ${reportPath}`);
        assert.ok(overallPass, `flow-probe smoke: overall pass=false`);
        assert.ok(passedChecks.length === checks.length, `flow-probe smoke: only ${passedChecks.length}/${checks.length} checks passed`);
    });
});
/* ------------------------------------------------------------------ */
/* Helper exported for `scripts/run-smoke.mjs`                        */
/* ------------------------------------------------------------------ */
/**
 * Locate the most recent smoke-report.json under the system tmp dir.
 * Used by the runner script after the node:test invocation finishes so
 * it can pretty-print a summary regardless of test-runner exit codes.
 */
export async function findLatestSmokeReport() {
    const { readdir, stat } = await import("node:fs/promises");
    const base = process.env["TMP"] ?? process.env["TEMP"] ?? "/tmp";
    let best = null;
    try {
        const entries = await readdir(base);
        for (const e of entries) {
            if (!e.startsWith("fp-int-"))
                continue;
            const candidate = resolve(base, e, "smoke-report.json");
            try {
                const s = await stat(candidate);
                if (!best || s.mtimeMs > best.mtime) {
                    best = { path: candidate, mtime: s.mtimeMs };
                }
            }
            catch {
                /* not a smoke-report dir */
            }
        }
    }
    catch {
        /* tmp dir unreadable */
    }
    return best?.path ?? null;
}
export async function loadSmokeReport(path) {
    const raw = await readFile(path, "utf8");
    return JSON.parse(raw);
}
export async function hashAdapterJsonl(path) {
    return sha256File(path);
}
export { EVAL_RUNNER_ROOT, REPLAY_ENGINE_ROOT };
//# sourceMappingURL=smoke.test.js.map