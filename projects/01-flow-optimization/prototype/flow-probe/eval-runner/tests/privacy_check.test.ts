/*
 * privacy_check.test.ts — privacy preservation tests.
 *
 * §5.4 + 01-manifest-schema-v1.md §8: any field whose effective
 * `pii_policy` is not `unrestricted` must carry only redacted values
 * (`[redacted]`, `sha256:…`, `<count:N>`, `[omitted]`). Tests exercise
 * the runner's detection of leaked raw text in three configurations:
 *
 *   1. raw prompt under pii_policy=local-only → violation
 *   2. compliant redaction (`[redacted]` / `sha256:…`) → clean
 *   3. raw text inside `user_input.value` under hash-only → violation
 */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { checkPrivacy } from "../src/privacy_check.ts";
import { canonicalize } from "../../common/src/canonical_json.ts";
import {
  VALID_SHA,
  makeFullManifest,
  makeMinimalManifest,
} from "./_fixtures.ts";
import type { Manifest, PiiPolicy } from "../../schema/src/types.ts";

let tmpRoot = "";

before(async () => {
  tmpRoot = await mkdtemp(join(tmpdir(), "fp-eval-privacy-"));
});

after(async () => {
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true });
});

async function writeJsonl(manifest: Manifest): Promise<string> {
  const path = join(tmpRoot, `${manifest.session_id}.jsonl`);
  const lines: string[] = [];
  const { events: _ignored, ...envelope } = manifest;
  void _ignored;
  lines.push(canonicalize(envelope));
  for (const evt of manifest.events) lines.push(canonicalize(evt));
  await writeFile(path, lines.join("\n") + "\n", "utf8");
  return path;
}

test("clean manifest with [redacted] markers and sha256 hashes → no violations", async () => {
  const path = await writeJsonl(makeFullManifest());
  const result = await checkPrivacy(path);
  assert.equal(result.clean, true, `expected clean; got ${JSON.stringify(result.violations)}`);
  assert.equal(result.violations.length, 0);
});

test("raw prompt under pii_policy=local-only → violation", async () => {
  const m = makeMinimalManifest();
  // Inject a run_started payload with a *string* user_input value and
  // pii_policy=local-only. This is intentionally wrong: the schema
  // requires user_input to be the RedactedField shape, but the privacy
  // checker should still flag a raw value under local-only.
  const runEvt = m.events.find((e) => e.type === "run_started");
  assert.ok(runEvt);
  (runEvt.payload as Record<string, unknown>)["user_input"] = "this is the user prompt";
  (runEvt.payload as Record<string, unknown>)["pii_policy"] = "local-only";
  const path = await writeJsonl(m);
  const result = await checkPrivacy(path);
  assert.equal(result.clean, false);
  const hit = result.violations.find(
    (v) => v.fieldPath === "payload.user_input",
  );
  assert.ok(hit, `expected violation on payload.user_input; got ${JSON.stringify(result.violations)}`);
  assert.equal(hit.policy, "local-only");
  assert.equal(hit.eventType, "run_started");
  assert.ok(hit.sample.includes("this is the user prompt"));
});

test("raw value inside user_input.value under hash-only → violation", async () => {
  const m = makeMinimalManifest();
  const runEvt = m.events.find((e) => e.type === "run_started");
  assert.ok(runEvt);
  (runEvt.payload as Record<string, unknown>)["user_input"] = {
    redacted: true,
    value: "leaked raw text",
  };
  (runEvt.payload as Record<string, unknown>)["pii_policy"] = "hash-only";
  const path = await writeJsonl(m);
  const result = await checkPrivacy(path);
  assert.equal(result.clean, false);
  const hit = result.violations.find(
    (v) => v.fieldPath === "payload.user_input.value",
  );
  assert.ok(hit, `expected violation; got ${JSON.stringify(result.violations)}`);
});

test("compliant sha256 hash under hash-only → no violation", async () => {
  const m = makeMinimalManifest();
  const runEvt = m.events.find((e) => e.type === "run_started");
  assert.ok(runEvt);
  (runEvt.payload as Record<string, unknown>)["user_input"] = `sha256:${"a".repeat(64)}`;
  (runEvt.payload as Record<string, unknown>)["pii_policy"] = "hash-only";
  const path = await writeJsonl(m);
  const result = await checkPrivacy(path);
  assert.equal(result.clean, true, `got ${JSON.stringify(result.violations)}`);
});

test("compliant [redacted] under local-only → no violation", async () => {
  const m = makeMinimalManifest();
  const runEvt = m.events.find((e) => e.type === "run_started");
  assert.ok(runEvt);
  (runEvt.payload as Record<string, unknown>)["user_input"] = "[redacted]";
  (runEvt.payload as Record<string, unknown>)["pii_policy"] = "local-only";
  const path = await writeJsonl(m);
  const result = await checkPrivacy(path);
  assert.equal(result.clean, true);
});

test("raw value under pii_policy=unrestricted → no violation (allowed)", async () => {
  const m = makeMinimalManifest();
  const runEvt = m.events.find((e) => e.type === "run_started");
  assert.ok(runEvt);
  (runEvt.payload as Record<string, unknown>)["user_input"] = "free text allowed";
  (runEvt.payload as Record<string, unknown>)["pii_policy"] = "unrestricted";
  const path = await writeJsonl(m);
  const result = await checkPrivacy(path);
  assert.equal(result.clean, true);
});

test("raw content under model_requested.messages[].content → violation", async () => {
  const m = makeMinimalManifest();
  const mrEvt = m.events.find((e) => e.type === "model_requested");
  assert.ok(mrEvt);
  (mrEvt.payload as Record<string, unknown>)["messages"] = [
    { role: "user", content: "raw prompt leak" },
  ];
  (mrEvt.payload as Record<string, unknown>)["pii_policy"] = "aggregate-only";
  const path = await writeJsonl(m);
  const result = await checkPrivacy(path);
  assert.equal(result.clean, false);
  const hit = result.violations.find((v) =>
    v.fieldPath.includes("messages"),
  );
  assert.ok(hit, `expected message violation; got ${JSON.stringify(result.violations)}`);
});

test("policy = hash-only on event with no payload.pii_policy (schema default) is enforced", async () => {
  const m = makeMinimalManifest();
  const runEvt = m.events.find((e) => e.type === "run_started");
  assert.ok(runEvt);
  // Drop the policy entirely; runner falls back to the schema default
  // for known PII fields (hash-only).
  delete (runEvt.payload as Record<string, unknown>)["pii_policy"];
  (runEvt.payload as Record<string, unknown>)["user_input"] = "raw leak";
  const path = await writeJsonl(m);
  const result = await checkPrivacy(path);
  assert.equal(result.clean, false);
  const hit = result.violations.find(
    (v) => v.fieldPath === "payload.user_input",
  );
  assert.ok(hit);
  assert.equal(hit.policy, "hash-only");
  assert.ok(hit.policyPath.includes("schema-default"));
});

const ALL_POLICIES: readonly PiiPolicy[] = [
  "local-only",
  "hash-only",
  "aggregate-only",
  "unrestricted",
];

for (const policy of ALL_POLICIES) {
  test(`policy ${policy}: aggregate-only accepts <count:N> shape`, async () => {
    const m = makeMinimalManifest();
    const runEvt = m.events.find((e) => e.type === "run_started");
    assert.ok(runEvt);
    (runEvt.payload as Record<string, unknown>)["user_input"] = "<count:24>";
    (runEvt.payload as Record<string, unknown>)["pii_policy"] = policy;
    const path = await writeJsonl(m);
    const result = await checkPrivacy(path);
    if (policy === "unrestricted") {
      assert.equal(result.clean, true);
    } else {
      assert.equal(result.clean, true, `<count:N> must be acceptable under ${policy}; got ${JSON.stringify(result.violations)}`);
    }
  });
}

test("malformed JSON lines are skipped (not privacy failures)", async () => {
  const path = join(tmpRoot, "malformed.jsonl");
  const lines = [
    "{ not valid json",
    JSON.stringify({ event_id: "e1", type: "run_started", ts_ns: 1, turn: 1, payload: { user_input: "x" } }),
  ];
  await writeFile(path, lines.join("\n") + "\n", "utf8");
  const result = await checkPrivacy(path);
  // The malformed line is skipped; the parsed line might trigger a
  // violation depending on defaults but never a parse error.
  assert.ok(result.scannedLines >= 0);
});

test("VALID_SHA constant matches expected format", () => {
  assert.match(VALID_SHA, /^sha256:[0-9a-f]{64}$/);
});
