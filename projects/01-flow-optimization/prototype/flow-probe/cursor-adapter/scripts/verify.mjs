// scripts/verify.mjs — smoke-test for FlowProbe cursor-adapter invariants.
//
// Runs without `npm install`. Validates that the hooks.json.template parses
// and that the 12 hooks listed match the spec, mirroring what
// `tests/hooks_config.test.ts` covers in a build-required setting.
//
// For the full TypeScript test suite, use:
//   npm test            (uses --experimental-strip-types, no compile)
//   npm run test:built  (builds then runs)

import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");

const EXPECTED_HOOKS = [
  "beforeSubmitPrompt",
  "preCompact",
  "stop",
  "afterFileEdit",
  "beforeShellExecution",
  "afterShellExecution",
  "beforeMCPExecution",
  "afterMCPExecution",
  "afterAgentResponse",
  "afterAgentThought",
  "subagentStart",
  "subagentStop",
];

const raw = readFileSync(resolve(root, "hooks.json.template"), "utf8");
let cfg;
assert.doesNotThrow(() => {
  cfg = JSON.parse(raw);
}, "hooks.json.template must be valid JSON");
assert.equal(cfg.version, 1, "version must be 1");
assert.equal(typeof cfg.hooks, "object", "hooks object required");

const got = Object.keys(cfg.hooks).sort();
const want = [...EXPECTED_HOOKS].sort();
assert.deepEqual(
  got,
  want,
  `hooks.json.template must contain exactly the 12 expected hooks (got ${got.join(",")})`,
);

for (const [name, entries] of Object.entries(cfg.hooks)) {
  assert.ok(Array.isArray(entries), `${name} must be an array`);
  for (const entry of entries) {
    assert.equal(typeof entry.command, "string", `${name} entry must have command`);
    assert.ok(
      entry.command.includes("flow-probe-cursor"),
      `${name} command must reference flow-probe-cursor`,
    );
    assert.ok(
      entry.command.includes("--hook"),
      `${name} command must include --hook flag`,
    );
  }
}

console.log("OK  cursor-adapter/hooks.json.template = 12 hooks × flow-probe-cursor --hook <name>");
