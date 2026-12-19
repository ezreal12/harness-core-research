// tests/hooks_config.test.ts — validates hooks.json.template is well-formed
// JSON AND covers all twelve hooks the deliverable specifies.

import { test } from "node:test";
import assert from "node:assert/strict";

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

import { SUPPORTED_HOOKS } from "../src/hook_types.ts";

const here = dirname(fileURLToPath(import.meta.url));
const TEMPLATE = resolve(here, "..", "hooks.json.template");

test("hooks.json.template: parses as valid JSON", () => {
  const raw = readFileSync(TEMPLATE, "utf8");
  let parsed: unknown;
  assert.doesNotThrow(() => {
    parsed = JSON.parse(raw);
  }, "hooks.json.template should be valid JSON");
  assert.equal(typeof parsed, "object");
  assert.notEqual(parsed, null);
});

test("hooks.json.template: has version 1", () => {
  const config = JSON.parse(readFileSync(TEMPLATE, "utf8")) as {
    version?: unknown;
  };
  assert.equal(config.version, 1);
});

test("hooks.json.template: lists every supported hook", () => {
  const config = JSON.parse(readFileSync(TEMPLATE, "utf8")) as {
    hooks?: Record<string, unknown>;
  };
  const hooksObj = config.hooks ?? {};
  for (const hook of SUPPORTED_HOOKS) {
    assert.ok(
      Object.prototype.hasOwnProperty.call(hooksObj, hook),
      `hooks.json.template missing entry for ${hook}`,
    );
  }
  assert.equal(
    Object.keys(hooksObj).length,
    SUPPORTED_HOOKS.length,
    "hooks.json.template should have exactly the 12 supported hooks",
  );
});

test("hooks.json.template: every hook is an array of command entries", () => {
  const config = JSON.parse(readFileSync(TEMPLATE, "utf8")) as {
    hooks?: Record<string, unknown>;
  };
  const hooksObj = config.hooks ?? {};
  for (const [name, value] of Object.entries(hooksObj)) {
    assert.ok(Array.isArray(value), `${name} must be an array`);
    const arr = value as Array<unknown>;
    assert.ok(arr.length > 0, `${name} array must be non-empty`);
    for (const entry of arr) {
      assert.equal(typeof entry, "object", `${name} entry must be an object`);
      const e = entry as { command?: unknown };
      assert.equal(
        typeof e.command,
        "string",
        `${name} entry must have a string 'command' field`,
      );
      assert.ok(
        /flow-probe-cursor/.test(e.command as string),
        `${name} command must reference flow-probe-cursor`,
      );
      assert.ok(
        (e.command as string).includes("--hook"),
        `${name} command must include --hook flag`,
      );
    }
  }
});

test("hooks.json.template: no unknown hook keys are present", () => {
  const config = JSON.parse(readFileSync(TEMPLATE, "utf8")) as {
    hooks?: Record<string, unknown>;
  };
  const hooksObj = config.hooks ?? {};
  for (const k of Object.keys(hooksObj)) {
    assert.ok(
      (SUPPORTED_HOOKS as readonly string[]).includes(k),
      `unknown hook '${k}' in template`,
    );
  }
});
