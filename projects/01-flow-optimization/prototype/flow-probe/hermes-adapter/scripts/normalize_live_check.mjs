import { readFileSync } from "node:fs";
import { normalizeObserverLine } from "../src/event_normalizer.ts";

const [jsonlPath] = process.argv.slice(2);
const lines = readFileSync(jsonlPath, "utf8").split("\n").filter((l) => l.trim());

let ok = 0;
const errors = [];

for (const [i, line] of lines.entries()) {
  const result = normalizeObserverLine(JSON.parse(line));
  if (result.ok) ok += 1;
  else errors.push(`line ${i + 1}: ${JSON.stringify(result).slice(0, 220)}`);
}

console.log(`NORMALIZE total=${lines.length} ok=${ok} err=${errors.length}`);
for (const e of errors.slice(0, 10)) console.log(`  ${e}`);
