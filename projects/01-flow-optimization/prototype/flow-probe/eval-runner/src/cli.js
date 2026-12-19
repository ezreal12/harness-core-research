/*
 * cli.ts — `flow-probe-eval` command-line entry.
 *
 * Usage:
 *   flow-probe-eval --jsonl ./runs/pi/sess-1.jsonl
 *                   [--cross-harness harness=path]
 *                   [--adapter-cmd "node ../pi-adapter/run.js" [...args]]
 *                   [--replay-count N]
 *                   [--format json|text|markdown]
 *                   [--envelope-json path.json]
 *
 * `--jsonl-other` is accepted as a back-compat alias for `--cross-harness`.
 *
 * Exit codes:
 *   0 - all checks passed
 *   1 - one or more checks failed
 *   2 - invocation error (missing file, bad args, etc.)
 *
 * The CLI is intentionally parseable without external dependencies
 * (no commander / yargs) — argv parsing is short enough that a hand-
 * rolled loop is clearer than a dep.
 */
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { EvalRunner } from "./runner.ts";
import { formatReport } from "./report.ts";
const USAGE = `\
flow-probe-eval — validate a FlowProbe JSONL session

Usage:
  flow-probe-eval --jsonl <path> [options]

Options:
  --jsonl <path>              JSONL session to evaluate (required)
  --cross-harness <h>=<path>  add a cross-harness manifest (repeatable)
                              alias: --jsonl-other (kept for back-compat)
  --adapter-cmd <cmd>         command to spawn for byte-stable replay
  --adapter-arg <arg>         additional arg for --adapter-cmd (repeatable)
  --replay-count <N>          number of replay runs (default: 5)
  --format <fmt>              json|text|markdown (default: text)
  --envelope-json <path>      sidecar JSON envelope when JSONL has no
                              envelope line
  --help, -h                  show this help

Exit codes:
  0  all checks passed
  1  one or more checks failed
  2  invocation error
`;
function parseArgs(argv) {
    const args = {
        jsonl: null,
        crossHarness: [],
        adapterCmd: null,
        replayCount: 5,
        format: "text",
        envelopeJson: null,
        showHelp: false,
    };
    const adapterArgs = [];
    let i = 0;
    while (i < argv.length) {
        const arg = argv[i];
        if (arg === undefined)
            break;
        switch (arg) {
            case "--help":
            case "-h":
                args.showHelp = true;
                i += 1;
                break;
            case "--jsonl": {
                const v = argv[i + 1];
                if (!v)
                    return { args, error: "--jsonl needs a value" };
                args.jsonl = v;
                i += 2;
                break;
            }
            case "--cross-harness":
            case "--jsonl-other": {
                // Issue 19 fix: --cross-harness is the canonical name (the task
                // brief listed it); --jsonl-other is kept as a backward-compatible
                // alias so existing scripts do not break.
                const v = argv[i + 1];
                if (!v)
                    return { args, error: "--cross-harness needs a value" };
                const eq = v.indexOf("=");
                if (eq <= 0) {
                    return { args, error: `--cross-harness expects <harness>=<path>; got ${v}` };
                }
                args.crossHarness.push({
                    harness: v.slice(0, eq),
                    path: v.slice(eq + 1),
                });
                i += 2;
                break;
            }
            case "--adapter-cmd": {
                const v = argv[i + 1];
                if (!v)
                    return { args, error: "--adapter-cmd needs a value" };
                args.adapterCmd = { cmd: v, args: adapterArgs.slice() };
                i += 2;
                break;
            }
            case "--adapter-arg": {
                const v = argv[i + 1];
                if (!v)
                    return { args, error: "--adapter-arg needs a value" };
                adapterArgs.push(v);
                if (args.adapterCmd)
                    args.adapterCmd.args = adapterArgs.slice();
                i += 2;
                break;
            }
            case "--replay-count": {
                const v = argv[i + 1];
                if (!v)
                    return { args, error: "--replay-count needs a value" };
                const n = Number.parseInt(v, 10);
                if (!Number.isFinite(n) || n <= 0) {
                    return { args, error: `--replay-count must be a positive integer; got ${v}` };
                }
                args.replayCount = n;
                i += 2;
                break;
            }
            case "--format": {
                const v = argv[i + 1];
                if (!v)
                    return { args, error: "--format needs a value" };
                if (v !== "json" && v !== "text" && v !== "markdown") {
                    return { args, error: `--format must be json|text|markdown; got ${v}` };
                }
                args.format = v;
                i += 2;
                break;
            }
            case "--envelope-json": {
                const v = argv[i + 1];
                if (!v)
                    return { args, error: "--envelope-json needs a value" };
                args.envelopeJson = v;
                i += 2;
                break;
            }
            default:
                return { args, error: `unknown argument: ${arg}` };
        }
    }
    return { args, error: null };
}
async function loadManifests(inputs) {
    const out = [];
    for (const inp of inputs) {
        const raw = await readFile(inp.path, "utf8");
        const parsed = JSON.parse(raw);
        out.push({ harness: inp.harness, manifest: parsed });
    }
    return out;
}
async function loadEnvelope(path) {
    if (!path)
        return undefined;
    const raw = await readFile(path, "utf8");
    return JSON.parse(raw);
}
export async function main(argv) {
    const { args, error } = parseArgs(argv);
    if (error) {
        process.stderr.write(`flow-probe-eval: ${error}\n\n${USAGE}`);
        return 2;
    }
    if (args.showHelp) {
        process.stdout.write(USAGE);
        return 0;
    }
    if (!args.jsonl) {
        process.stderr.write(`flow-probe-eval: --jsonl is required\n\n${USAGE}`);
        return 2;
    }
    const jsonlPath = resolve(process.cwd(), args.jsonl);
    let envelopeHint;
    try {
        envelopeHint = await loadEnvelope(args.envelopeJson);
    }
    catch (err) {
        process.stderr.write(`flow-probe-eval: failed to read envelope: ${err instanceof Error ? err.message : String(err)}\n`);
        return 2;
    }
    let crossHarness;
    try {
        crossHarness = await loadManifests(args.crossHarness);
    }
    catch (err) {
        process.stderr.write(`flow-probe-eval: failed to read cross-harness manifest: ${err instanceof Error ? err.message : String(err)}\n`);
        return 2;
    }
    const runner = new EvalRunner();
    try {
        const report = await runner.runAll(jsonlPath, {
            ...(args.adapterCmd ? { adapterCmd: args.adapterCmd } : {}),
            replayCount: args.replayCount,
            ...(crossHarness ? { crossHarness } : {}),
            ...(envelopeHint ? { envelopeHint } : {}),
        });
        process.stdout.write(formatReport(report, args.format) + "\n");
        return report.pass ? 0 : 1;
    }
    catch (err) {
        process.stderr.write(`flow-probe-eval: internal error: ${err instanceof Error ? err.stack ?? err.message : String(err)}\n`);
        return 2;
    }
}
// Run when invoked directly (Node ESM `import.meta.url` check).
const invokedDirectly = (() => {
    if (!Array.isArray(process.argv) || process.argv[1] === undefined)
        return false;
    try {
        const invokedUrl = new URL(`file://${process.argv[1]}`).href;
        return invokedUrl === import.meta.url;
    }
    catch {
        return false;
    }
})();
if (invokedDirectly) {
    void main(process.argv.slice(2)).then((code) => process.exit(code), (err) => {
        process.stderr.write(`flow-probe-eval: unexpected error: ${err instanceof Error ? err.stack ?? err.message : String(err)}\n`);
        process.exit(2);
    });
}
//# sourceMappingURL=cli.js.map