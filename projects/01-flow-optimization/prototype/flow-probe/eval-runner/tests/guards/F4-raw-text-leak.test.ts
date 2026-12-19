/*
 * F4-raw-text-leak.test.ts — guard tests for failure mode F4.
 *
 * F4 (per `references/round-1/04-first-task-suite.md` §6):
 *   Raw text leak. If user prompt or tool result text appears verbatim
 *   in the manifest under any field whose effective `pii_policy` is not
 *   `unrestricted`, the suite must flag it. The check is grep-based
 *   (string comparison) against the four PII-bearing field shapes:
 *   `[redacted]`, `sha256:<64 hex>`, `<count:N>`, `[omitted]`.
 *
 * These tests drive the existing `checkPrivacy` (in `src/privacy_check.ts`)
 * with fixtures that exhibit each policy + content combination. The last
 * test exercises the grep-style detection path by injecting a known
 * sensitive string and asserting the runner surfaces it in `sample`.
 */

import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { checkPrivacy } from "../../src/privacy_check.ts";
import { canonicalize } from "../../../common/src/canonical_json.ts";
import {
  makeMinimalManifest,
} from "../_fixtures.ts";
import type { Manifest, PiiPolicy } from "../../../schema/src/types.ts";

let tmpRoot = "";

before(async () => {
  tmpRoot = await mkdtemp(join(tmpdir(), "fp-eval-F4-"));
});

after(async () => {
  if (tmpRoot) await rm(tmpRoot, { recursive: true, force: true });
});

async function writeJsonl(manifest: Manifest, suffix = "f4"): Promise<string> {
  const path = join(tmpRoot, `${manifest.session_id}-${suffix}.jsonl`);
  const lines: string[] = [];
  const { events: _ignored, ...envelope } = manifest;
  void _ignored;
  lines.push(canonicalize(envelope));
  for (const evt of manifest.events) lines.push(canonicalize(evt));
  await writeFile(path, lines.join("\n") + "\n", "utf8");
  return path;
}

function injectRawUserInput(
  m: Manifest,
  raw: string,
  policy: PiiPolicy,
): void {
  const runEvt = m.events.find((e) => e.type === "run_started");
  assert.ok(runEvt, "fixture must contain run_started");
  const payload = runEvt.payload as Record<string, unknown>;
  payload["user_input"] = raw;
  payload["pii_policy"] = policy;
}

test("F4: pii_policy=local-only + raw text in user_input → flagged violation", async () => {
  const m = makeMinimalManifest();
  injectRawUserInput(m, "this is the user prompt — should be redacted", "local-only");
  const path = await writeJsonl(m, "local-only-raw");
  const result = await checkPrivacy(path);
  assert.equal(result.clean, false, `expected violation; got ${JSON.stringify(result.violations)}`);
  const hit = result.violations.find((v) => v.fieldPath === "payload.user_input");
  assert.ok(hit, "expected violation on payload.user_input");
  assert.equal(hit.policy, "local-only");
  assert.ok(hit.sample.includes("this is the user prompt"));
});

test("F4: pii_policy=hash-only + raw text in user_input → flagged violation", async () => {
  const m = makeMinimalManifest();
  injectRawUserInput(m, "raw content under hash-only policy", "hash-only");
  const path = await writeJsonl(m, "hash-only-raw");
  const result = await checkPrivacy(path);
  assert.equal(result.clean, false);
  const hit = result.violations.find((v) => v.fieldPath === "payload.user_input");
  assert.ok(hit);
  assert.equal(hit.policy, "hash-only");
});

test("F4: pii_policy=aggregate-only + raw text in user_input → flagged violation", async () => {
  const m = makeMinimalManifest();
  injectRawUserInput(m, "raw content under aggregate-only policy", "aggregate-only");
  const path = await writeJsonl(m, "aggregate-only-raw");
  const result = await checkPrivacy(path);
  assert.equal(result.clean, false);
  const hit = result.violations.find((v) => v.fieldPath === "payload.user_input");
  assert.ok(hit);
  assert.equal(hit.policy, "aggregate-only");
});

test("F4: pii_policy=unrestricted + raw text in user_input → clean (allowed)", async () => {
  const m = makeMinimalManifest();
  injectRawUserInput(m, "free text allowed under unrestricted", "unrestricted");
  const path = await writeJsonl(m, "unrestricted-raw");
  const result = await checkPrivacy(path);
  assert.equal(result.clean, true, `expected clean; got ${JSON.stringify(result.violations)}`);
  assert.equal(result.violations.length, 0);
});

test("F4: pii_policy=local-only + [redacted] marker → clean (compliant)", async () => {
  const m = makeMinimalManifest();
  injectRawUserInput(m, "[redacted]", "local-only");
  const path = await writeJsonl(m, "local-only-redacted");
  const result = await checkPrivacy(path);
  assert.equal(result.clean, true, `expected clean; got ${JSON.stringify(result.violations)}`);
});

test("F4: pii_policy=hash-only + sha256:<64 hex> marker → clean (compliant)", async () => {
  const m = makeMinimalManifest();
  injectRawUserInput(m, `sha256:${"f".repeat(64)}`, "hash-only");
  const path = await writeJsonl(m, "hash-only-sha");
  const result = await checkPrivacy(path);
  assert.equal(result.clean, true, `expected clean; got ${JSON.stringify(result.violations)}`);
});

test("F4: grep-based detection — known sensitive string under local-only is surfaced", async () => {
  const m = makeMinimalManifest();
  const sensitive = "MySSN-is-123-45-6789";
  injectRawUserInput(m, sensitive, "local-only");
  const path = await writeJsonl(m, "grep-sensitive");
  const result = await checkPrivacy(path);
  assert.equal(result.clean, false);

  // 1. The runner returns a line-numbered violation.
  assert.ok(result.violations.length >= 1, "expected at least one violation");
  const hit = result.violations[0];
  assert.ok(hit);
  assert.ok(hit.line >= 2, "expected line > 1 (envelope is line 1)");

  // 2. The truncated sample contains the known sensitive string.
  assert.ok(
    hit.sample.includes(sensitive),
    `expected sample to contain '${sensitive}'; got '${hit.sample}'`,
  );

  // 3. Grep-style second pass: re-scan the JSONL byte content and
  //    confirm the sensitive string is present (would be the action
  //    a human auditor would take on the artifact).
  const raw = await import("node:fs/promises").then((fs) =>
    fs.readFile(path, "utf8"),
  );
  assert.ok(
    raw.includes(sensitive),
    "expected the sensitive string to be present in the raw JSONL",
  );
});

test("F4: aggregate-only + <count:N> marker → clean (compliant)", async () => {
  const m = makeMinimalManifest();
  injectRawUserInput(m, "<count:24>", "aggregate-only");
  const path = await writeJsonl(m, "aggregate-only-count");
  const result = await checkPrivacy(path);
  assert.equal(result.clean, true, `expected clean; got ${JSON.stringify(result.violations)}`);
});
