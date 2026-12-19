#!/usr/bin/env node
/*
 * cli.ts — flow-probe-replay entry point.
 *
 * Usage:
 *   node src/cli.ts \
 *     --manifest ./runs/pi/sess-1.jsonl \
 *     --remove seg-0007 \
 *     --mock-url http://127.0.0.1:9999/v1 \
 *     --runs-dir ./runs/replay
 *
 * Flags:
 *   --manifest <path>     JSONL manifest to replay (required)
 *   --mock-url <url>      Base URL of the mock LLM (required)
 *   --runs-dir <path>     Output directory (default: ./runs)
 *   --remove <id>         Segment id to remove (repeatable)
 *   --replace <id=text>   segment_id=new content (repeatable)
 *   --redact <id>         Segment id to redact (repeatable)
 *   --variant <name>      Override output filename suffix
 *   --json                Emit the comparison as JSON to stdout
 *   -h, --help            Show help
 *
 * Exit codes:
 *   0 — replay succeeded
 *   1 — usage / IO / validation error
 *   2 — replay completed but model_call count diverged
 */
import { resolve } from "node:path";
import { canonicalize } from "../../common/src/canonical_json.js";
import { ManifestLoader, ManifestValidationError } from "./manifest_loader.js";
import { Replayer } from "./replayer.js";
function parseArgs(argv) {
    const out = {
        remove: [],
        replace: {},
        redact: [],
        json: false,
        help: false,
    };
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === undefined)
            continue;
        if (arg === "-h" || arg === "--help") {
            out.help = true;
            continue;
        }
        if (arg === "--json") {
            out.json = true;
            continue;
        }
        const eq = arg.indexOf("=");
        const head = eq >= 0 ? arg.slice(0, eq) : arg;
        const tail = eq >= 0 ? arg.slice(eq + 1) : argv[i + 1];
        const consumeValue = () => {
            if (eq >= 0)
                return tail;
            i++;
            return tail ?? "";
        };
        switch (head) {
            case "--manifest":
                out.manifest = consumeValue();
                break;
            case "--mock-url":
                out.mockUrl = consumeValue();
                break;
            case "--runs-dir":
                out.runsDir = consumeValue();
                break;
            case "--variant":
                out.variant = consumeValue();
                break;
            case "--remove":
                out.remove.push(consumeValue());
                break;
            case "--redact":
                out.redact.push(consumeValue());
                break;
            case "--replace": {
                const v = consumeValue();
                const idx = v.indexOf("=");
                if (idx < 0) {
                    throw new Error(`--replace expects id=content form, got "${v}"`);
                }
                out.replace[v.slice(0, idx)] = v.slice(idx + 1);
                break;
            }
            default:
                if (head.startsWith("--")) {
                    process.stderr.write(`Unknown flag: ${head}\n`);
                }
        }
    }
    return out;
}
function printHelp() {
    process.stdout.write([
        "flow-probe-replay — counterfactual replay engine",
        "",
        "Usage:",
        "  flow-probe-replay --manifest <path> --mock-url <url> [--runs-dir <path>]",
        "                    [--remove <id> ...] [--replace <id=text> ...]",
        "                    [--redact <id> ...] [--variant <name>] [--json]",
        "",
        "Required:",
        "  --manifest <path>     JSONL manifest produced by a FlowProbe adapter",
        "  --mock-url <url>      Base URL of an OpenAI-compatible mock LLM",
        "",
        "Output:",
        "  --runs-dir <path>     Where to write the replay JSONL (default: ./runs)",
        "  --variant <name>      Override the variant tag in the output filename",
        "  --json                Print the ReplayComparison as JSON to stdout",
        "",
        "Examples:",
        "  # Remove one segment from a session and re-run.",
        "  flow-probe-replay --manifest ./runs/pi/sess-1.jsonl --remove seg-0007 \\",
        "                    --mock-url http://127.0.0.1:9999/v1",
        "",
        "  # Redact PII before replay (local-only marker).",
        "  flow-probe-replay --manifest ./runs/pi/sess-1.jsonl --redact seg-0010 \\",
        "                    --redact seg-0011 --mock-url http://127.0.0.1:9999/v1",
        "",
    ].join("\n"));
}
async function main() {
    const args = parseArgs(process.argv.slice(2));
    if (args.help) {
        printHelp();
        return;
    }
    if (!args.manifest || !args.mockUrl) {
        process.stderr.write("flow-probe-replay: --manifest and --mock-url are required (see --help)\n");
        process.exit(1);
    }
    const loader = new ManifestLoader();
    let manifest;
    try {
        manifest = await loader.loadFromFile(resolve(args.manifest));
    }
    catch (e) {
        if (e instanceof ManifestValidationError) {
            process.stderr.write(`flow-probe-replay: manifest validation failed: ${e.message}\n`);
            process.exit(1);
        }
        throw e;
    }
    const replayer = new Replayer({
        mockServerUrl: args.mockUrl,
        runsDir: args.runsDir ?? "./runs",
    });
    const result = await replayer.replay(manifest, {
        remove: args.remove,
        replace: args.replace,
        redact: args.redact,
        variant: args.variant,
    });
    if (args.json) {
        process.stdout.write(canonicalize({
            outputPath: result.outputPath,
            durationMs: result.durationMs,
            httpCalls: result.httpCalls,
            comparison: result.comparison,
            variant: result.variant,
        }) + "\n");
    }
    else {
        printHumanReport(result);
    }
    if (result.comparison.model_calls_new === 0 &&
        result.comparison.model_calls_original > 0) {
        process.stderr.write("flow-probe-replay: warning — no model calls survived the applied ops\n");
        process.exit(2);
    }
}
function printHumanReport(r) {
    process.stdout.write(`flow-probe-replay: wrote ${r.outputPath}\n`);
    process.stdout.write(`  variant:         ${r.variant}\n`);
    process.stdout.write(`  duration_ms:     ${r.durationMs}\n`);
    process.stdout.write(`  http_calls:      ${r.httpCalls}\n`);
    process.stdout.write(`  segments:        ${r.comparison.segments.length}\n`);
    process.stdout.write(`  removed_ids:     ${r.comparison.removed_segment_ids.length}\n`);
    process.stdout.write(`  added_ids:       ${r.comparison.added_segment_ids.length}\n`);
    process.stdout.write(`  jaccard:         ${r.comparison.segment_jaccard.toFixed(3)}\n`);
    process.stdout.write(`  input_tokens:    ${r.comparison.total_input_tokens_original} -> ${r.comparison.total_input_tokens_new}\n`);
    process.stdout.write(`  output_tokens:   ${r.comparison.total_output_tokens_original} -> ${r.comparison.total_output_tokens_new}\n`);
    process.stdout.write(`  cost_usd:        ${r.comparison.total_cost_usd_original.toFixed(6)} -> ${r.comparison.total_cost_usd_new.toFixed(6)} (Δ ${r.comparison.delta_cost_usd.toFixed(6)})\n`);
    process.stdout.write(`  latency_p50_ms:  ${r.comparison.latency_p50_ms_original} -> ${r.comparison.latency_p50_ms_new}\n`);
    process.stdout.write(`  latency_p95_ms:  ${r.comparison.latency_p95_ms_original} -> ${r.comparison.latency_p95_ms_new}\n`);
    process.stdout.write(`  model_calls:     ${r.comparison.model_calls_original} -> ${r.comparison.model_calls_new}\n`);
}
main().catch((err) => {
    process.stderr.write(`flow-probe-replay: fatal: ${formatError(err)}\n`);
    process.exit(1);
});
function formatError(e) {
    if (e instanceof Error)
        return e.message;
    return String(e);
}
//# sourceMappingURL=cli.js.map