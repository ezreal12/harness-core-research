/*
 * cache-miss-cli.ts — CLI driver for cache-miss-analyzer.
 *
 * Usage:
 *   node dist/cache-miss-cli.js --manifest ./runs/pi/sess.jsonl --vendor anthropic
 *                              [--output ./runs/pi/sess.cache-miss.json]
 */

import { writeFile } from "node:fs/promises";
import { analyzeCacheMisses } from "./cache-miss-analyzer.ts";
import { type CacheVendor } from "./cache-miss-codes.ts";

function parseArgs(argv: string[]): { manifest: string; vendor: CacheVendor; output?: string } {
  const args = argv.slice(2);
  let manifest = "";
  let vendor: CacheVendor = "anthropic";
  let output: string | undefined;
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--manifest") manifest = args[++i] ?? "";
    else if (a === "--vendor") vendor = (args[++i] ?? "anthropic") as CacheVendor;
    else if (a === "--output") output = args[++i];
    else if (a === "--help" || a === "-h") {
      console.log("Usage: cache-miss-cli --manifest <path> --vendor <vendor> [--output <path>]");
      console.log("Vendors: anthropic | openai | gemini | bedrock | vllm | lmcache");
      process.exit(0);
    }
  }
  if (!manifest) {
    console.error("Error: --manifest <path> is required");
    process.exit(2);
  }
  return { manifest, vendor, output };
}

async function main(): Promise<void> {
  const { manifest, vendor, output } = parseArgs(process.argv);
  const report = await analyzeCacheMisses(manifest, vendor);
  const json = JSON.stringify(report, null, 2);
  if (output) {
    await writeFile(output, json, "utf8");
    console.error(`wrote ${output}`);
  } else {
    process.stdout.write(json + "\n");
  }
}

main().catch((err) => {
  console.error("cache-miss-cli failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});