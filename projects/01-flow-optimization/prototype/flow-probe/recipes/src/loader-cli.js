#!/usr/bin/env node
/*
 * loader-cli.ts — minimal CLI front-end for the recipe loader.
 *
 *   node --experimental-strip-types --experimental-detect-module \
 *     src/loader-cli.ts --recipe ./recipes/sb-1.jsonl
 *
 *   # Cross-harness diff preview (lists scenario split + assertion counts)
 *   node --experimental-strip-types --experimental-detect-module \
 *     src/loader-cli.ts --recipe ./recipes/sb-2.jsonl --runs-dir ./runs --adapter pi
 *
 * Flags:
 *   --recipe <path>      JSONL recipe to load (required)
 *   --adapter <name>     Adapter name to surface in the run hint (optional)
 *   --runs-dir <path>    Output directory placeholder for the eval-runner (optional)
 *   --strict-jsonl       Treat JSONL parse errors as fatal
 *   --help               Print this message and exit
 *
 * The CLI is a *load + summarise* tool. It does not spawn the adapter;
 * the eval-runner does that. We only print a deterministic summary so a
 * developer can sanity-check the recipe before committing it.
 */
import { resolve, basename } from "node:path";
import { collectExpectedEvents, collectExpectedSegments, loadRecipe, splitScenarios, } from "./loader.ts";
function parseArgs(argv) {
    const out = { strictJsonl: false, help: false };
    for (let i = 0; i < argv.length; i += 1) {
        const a = argv[i];
        if (a === "--help" || a === "-h") {
            out.help = true;
        }
        else if (a === "--recipe") {
            out.recipe = argv[++i];
        }
        else if (a === "--adapter") {
            out.adapter = argv[++i];
        }
        else if (a === "--runs-dir") {
            out.runsDir = argv[++i];
        }
        else if (a === "--strict-jsonl") {
            out.strictJsonl = true;
        }
        else {
            throw new Error(`unknown argument: ${a}`);
        }
    }
    return out;
}
function printHelp() {
    const msg = [
        "loader-cli — FlowProbe recipe loader + summariser",
        "",
        "Usage:",
        "  node src/loader-cli.ts --recipe <path> [--adapter <name>] [--runs-dir <path>] [--strict-jsonl]",
        "",
        "Examples:",
        "  node src/loader-cli.ts --recipe sb-1.jsonl",
        "  node src/loader-cli.ts --recipe sb-2.jsonl --adapter pi --runs-dir ./runs",
        "",
    ].join("\n");
    console.log(msg);
}
function main() {
    const args = parseArgs(process.argv.slice(2));
    if (args.help) {
        printHelp();
        return;
    }
    if (!args.recipe) {
        printHelp();
        process.exit(2);
    }
    const absPath = resolve(args.recipe);
    const result = loadRecipe(absPath, { strictJsonl: args.strictJsonl });
    const fileName = basename(absPath);
    console.log(`# recipe: ${fileName}`);
    console.log(`# path:   ${absPath}`);
    console.log(`# steps:  ${result.recipe.steps.length}`);
    if (result.jsonlErrors.length > 0) {
        console.log(`# jsonl errors: ${result.jsonlErrors.length}`);
        for (const e of result.jsonlErrors) {
            console.log(`  line ${e.line}: ${e.message}`);
        }
    }
    if (!result.validation.valid) {
        console.log(`# validation: FAIL (${result.validation.errors.length} error(s))`);
        for (const e of result.validation.errors) {
            console.log(`  step #${e.stepIndex} (line ${e.line}) ${e.keyword} ${e.instancePath}: ${e.message}`);
        }
        process.exit(1);
    }
    console.log(`# validation: OK`);
    const events = collectExpectedEvents(result.recipe);
    const segments = collectExpectedSegments(result.recipe);
    const scenarios = splitScenarios(result.recipe);
    console.log(`# scenarios: ${scenarios.length}`);
    for (let i = 0; i < scenarios.length; i += 1) {
        const s = scenarios[i];
        const first = s[0];
        let tag = "scenario";
        if (first.step === "setup")
            tag = "setup";
        else if (first.step === "setup_repo")
            tag = "setup_repo";
        else if (first.step === "setup_dirs")
            tag = "setup_dirs";
        console.log(`  [${i + 1}] ${tag} (${s.length} step(s))`);
    }
    console.log(`# expected events: ${events.length}`);
    for (const e of events) {
        console.log(`  ${e.type} (>=${e.minCount})`);
    }
    console.log(`# expected segments: ${segments.length}`);
    for (const s of segments) {
        const cwd = s.in_cwd ? ` cwd=${s.in_cwd}` : "";
        console.log(`  ${s.source}/${s.label}${cwd}`);
    }
    if (args.adapter || args.runsDir) {
        const hint = [
            "next step:",
            args.adapter ? `  adapter = ${args.adapter}` : null,
            args.runsDir ? `  runs    = ${args.runsDir}` : null,
            "  run the eval-runner against this recipe to produce JSONL manifests.",
        ]
            .filter(Boolean)
            .join("\n");
        console.log(`\n${hint}`);
    }
}
try {
    main();
}
catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(2);
}
//# sourceMappingURL=loader-cli.js.map