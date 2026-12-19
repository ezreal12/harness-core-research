// Phase C1 schema-validation driver — assembles a manifest from the JSONL
// and runs validateManifest against flowprobe.schema.json.
//
// Run from the flow-probe/ project root:
//   node --import ./pi-adapter/register_loader.mjs scripts/phase-c1-validate.mjs <path-to-jsonl>

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { validateManifest } from "../schema/src/validator.ts";

const PI_RECIPE_NAME = "pi-coding-agent";
const PI_RECIPE_COMMIT = "a1f955e9f47fd3379b44f4aace65ab916c80519a";
const PI_RECIPE_SOURCE = "https://github.com/earendil-works/pi/tree/a1f955e9f47fd3379b44f4aace65ab916c80519a";

const arg = process.argv[2];
if (!arg) {
  console.error("usage: phase-c1-validate.mjs <jsonl-path>");
  process.exit(2);
}
const jsonlPath = resolve(arg);
const content = await readFile(jsonlPath, "utf8");
const events = content.split("\n").filter((l) => l.length > 0).map((l) => JSON.parse(l));

// session_id is the ULID prefix of the first event_id (see Event id format).
const sessionId = events[0].event_id.split("-")[0];
const manifest = {
schema: "flowprobe.manifest/v1",
session_id: sessionId,
harness: "pi",
  harness_version: "0.42.1",
  recipe: { name: PI_RECIPE_NAME, commit: PI_RECIPE_COMMIT, source: PI_RECIPE_SOURCE },
  started_at: new Date(events[0].ts_ns / 1_000_000).toISOString(),
  flow_probe_version: "0.1.0",
  events,
};

console.log("=== Per-event structural check (required fields + ts_ns int + type enum) ===");
const REQUIRED = ["event_id", "type", "ts_ns", "turn", "payload"];
const ALLOWED_TYPES = new Set([
  "run_started", "context_discovered", "context_transformed",
  "model_requested", "model_completed", "tool_planned", "tool_started",
  "tool_completed", "state_changed", "memory_read", "memory_written",
  "action_committed", "action_recovered", "run_finished",
]);
let structOk = true;
for (const ev of events) {
  const missing = REQUIRED.filter((k) => !(k in ev));
  const typeOk = ALLOWED_TYPES.has(ev.type);
  const tsOk = Number.isInteger(ev.ts_ns);
  const ok = missing.length === 0 && typeOk && tsOk;
  if (!ok) structOk = false;
  const notes = [];
  if (missing.length) notes.push(`missing=${missing.join(",")}`);
  if (!typeOk) notes.push(`bad_type=${ev.type}`);
  if (!tsOk) notes.push(`ts_ns_not_int=${typeof ev.ts_ns}`);
  console.log(`  ${ok ? "OK " : "FAIL"}  type=${ev.type.padEnd(20)} event_id=${ev.event_id} ts_ns=${ev.ts_ns} ${notes.join(" ")}`);
}
console.log(`structural: ${structOk ? "PASS" : "FAIL"}`);

console.log("\n=== Whole-manifest validateManifest (project validator, Ajv 8 compiled) ===");
const m = validateManifest(manifest);
console.log(`  valid=${m.valid}` + (m.errors ? "  errors=" + JSON.stringify(m.errors, null, 2) : ""));
console.log(`manifest: ${m.valid ? "PASS" : "FAIL"}`);

const allOk = structOk && m.valid;
console.log("\n=== SUMMARY ===");
console.log(`events: ${events.length}`);
console.log(`types: ${[...new Set(events.map((e) => e.type))].join(", ")}`);
console.log(`OVERALL: ${allOk ? "PASS" : "FAIL"}`);
process.exit(allOk ? 0 : 1);
