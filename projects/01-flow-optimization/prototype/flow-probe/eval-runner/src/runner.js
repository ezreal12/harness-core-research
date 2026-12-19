/*
 * runner.ts — main entry point for the eval runner.
 *
 * `EvalRunner.runAll(jsonlPath)` returns an `EvalReport` covering the
 * four core checks (schema, coverage, replay, privacy) for a single
 * JSONL session. The cross-harness diff is opt-in: pass
 * `crossHarness` to `runAll` with the list of `HarnessInput` values
 * (assembled manifests from the same task across harnesses).
 *
 * Most callers will go through the CLI (`flow-probe-eval`) which
 * builds the report from disk. The class is exposed so library
 * consumers can wire the runner into a CI pipeline with their own
 * envelope/manifest assembly logic.
 */
import { validateManifest } from "../../schema/src/validator.ts";
import { assembleManifest, buildSchemaResult, } from "./schema_check.ts";
import { checkEventCoverage } from "./event_coverage.ts";
import { checkByteStableReplay, } from "./replay_check.ts";
import { checkPrivacy } from "./privacy_check.ts";
import { diffManifests, } from "./cross_harness_diff.ts";
import { EVAL_RUNNER_VERSION, } from "./types.ts";
export class EvalRunner {
    version = EVAL_RUNNER_VERSION;
    /**
     * Run all four core checks on `jsonlPath` and (optionally) the
     * cross-harness diff. Returns an `EvalReport` regardless of pass/fail;
     * the `pass` flag is `true` only when every check passes.
     */
    async runAll(jsonlPath, options = {}) {
        const assembled = await assembleManifest(jsonlPath, {
            envelopeHint: options.envelopeHint,
        });
        const validated = validateManifest(assembled.manifest);
        const schema = buildSchemaResult(assembled, validated.errors, validated.valid);
        const coverage = checkEventCoverage(assembled.manifest);
        const replay = await checkByteStableReplay(jsonlPath, options.replayCount ?? 5, {
            adapterCmd: options.adapterCmd,
            timeoutMs: options.replayTimeoutMs,
        });
        const privacy = await checkPrivacy(jsonlPath);
        let crossHarness;
        if (options.crossHarness && options.crossHarness.length > 0) {
            crossHarness = diffManifests(options.crossHarness);
        }
        const passed = [];
        const failed = [];
        if (schema.valid)
            passed.push("schema");
        else
            failed.push("schema");
        if (coverage.passed)
            passed.push("coverage");
        else
            failed.push("coverage");
        if (replay.stable)
            passed.push("replay");
        else
            failed.push("replay");
        if (privacy.clean)
            passed.push("privacy");
        else
            failed.push("privacy");
        if (crossHarness) {
            if (crossHarness.passed)
                passed.push("crossHarness");
            else
                failed.push("crossHarness");
        }
        return {
            pass: schema.valid &&
                coverage.passed &&
                replay.stable &&
                privacy.clean &&
                (crossHarness === undefined || crossHarness.passed),
            results: {
                schema,
                coverage,
                replay,
                privacy,
                ...(crossHarness ? { crossHarness } : {}),
            },
            summary: { passed, failed },
            timestamp: new Date().toISOString(),
            runnerVersion: this.version,
        };
    }
}
//# sourceMappingURL=runner.js.map