import { test } from "node:test";
import assert from "node:assert/strict";
import {
  enforcePolicy,
  isPiiPolicy,
  redactObject,
  redactText,
  type PiiPolicy,
} from "../src/pii_scrubber.ts";

const SECRET = "user password: hunter2";

test("redactText: local-only returns [redacted]", () => {
  const r = redactText(SECRET, "local-only");
  assert.equal(r.value, "[redacted]");
  assert.equal(r.policy, "local-only");
  assert.ok(!r.value.includes("hunter2"));
});

test("redactText: hash-only returns sha256:<hex>", () => {
  const r = redactText(SECRET, "hash-only");
  assert.match(r.value, /^sha256:[0-9a-f]{64}$/);
  assert.ok(!r.value.includes("hunter2"));
});

test("redactText: aggregate-only returns <count:N>", () => {
  const r = redactText(SECRET, "aggregate-only");
  assert.equal(r.value, `<count:${SECRET.length}>`);
  assert.ok(!r.value.includes("hunter2"));
});

test("redactText: unrestricted passes value through", () => {
  const r = redactText(SECRET, "unrestricted");
  assert.equal(r.value, SECRET);
  assert.equal(r.policy, "unrestricted");
});

test("redactText: secret does not leak through local-only / hash-only", () => {
  for (const p of ["local-only", "hash-only"] as const) {
    const r = redactText(SECRET, p);
    assert.ok(!r.value.includes("hunter2"), `leak in ${p}: ${r.value}`);
    assert.ok(!r.value.includes("password"), `leak in ${p}: ${r.value}`);
  }
});

test("isPiiPolicy: validates correctly", () => {
  assert.ok(isPiiPolicy("local-only"));
  assert.ok(isPiiPolicy("hash-only"));
  assert.ok(isPiiPolicy("aggregate-only"));
  assert.ok(isPiiPolicy("unrestricted"));
  assert.ok(!isPiiPolicy(""));
  assert.ok(!isPiiPolicy("bogus"));
  assert.ok(!isPiiPolicy(null));
  assert.ok(!isPiiPolicy(42));
});

test("redactObject: does not mutate input", () => {
  const original = { user_input: SECRET, safe: "kept" };
  const snap = JSON.stringify(original);
  redactObject(original, ["user_input"], "local-only");
  assert.equal(JSON.stringify(original), snap);
});

test("redactObject: redacts named fields recursively", () => {
  const obj = {
    user_input: SECRET,
    safe: "keep",
    nested: {
      content_redacted: "another secret",
      safe_nested: "ok",
    },
    list: [{ query_redacted: "q1" }, { query_redacted: "q2" }],
  };
  const out = redactObject(
    obj,
    ["user_input", "content_redacted", "query_redacted"],
    "local-only",
  ) as typeof obj;
  assert.equal(out.user_input, "[redacted]");
  assert.equal(out.safe, "keep");
  assert.equal(out.nested.content_redacted, "[redacted]");
  assert.equal(out.nested.safe_nested, "ok");
  assert.equal(out.list[0]?.query_redacted, "[redacted]");
  assert.equal(out.list[1]?.query_redacted, "[redacted]");
});

test("redactObject: leaves non-string values at redacted fields alone", () => {
  const obj = { user_input: { value: SECRET }, count: 5 };
  const out = redactObject(obj, ["user_input"], "local-only") as typeof obj;
  assert.equal(out.user_input.value, "[redacted]");
  assert.equal(out.count, 5);
});

test("enforcePolicy: no policy field → no redaction", () => {
  const e = { user_input: SECRET } as Record<string, unknown>;
  const out = enforcePolicy(e);
  assert.equal(out.user_input, SECRET);
});

test("enforcePolicy: local-only redacts top-level PII fields", () => {
  const e: Record<string, unknown> = {
    pii_policy: "local-only",
    user_input: SECRET,
    query_redacted: SECRET,
    content_redacted: SECRET,
  };
  const out = enforcePolicy(e);
  assert.equal(out.user_input, "[redacted]");
  assert.equal(out.query_redacted, "[redacted]");
  assert.equal(out.content_redacted, "[redacted]");
});

test("enforcePolicy: hash-only produces sha256 prefixes", () => {
  const e: Record<string, unknown> = {
    pii_policy: "hash-only",
    user_input: SECRET,
  };
  const out = enforcePolicy(e);
  assert.match(out.user_input as string, /^sha256:[0-9a-f]{64}$/);
});

test("enforcePolicy: aggregate-only produces length markers", () => {
  const e: Record<string, unknown> = {
    pii_policy: "aggregate-only",
    user_input: SECRET,
  };
  const out = enforcePolicy(e);
  assert.equal(out.user_input, `<count:${SECRET.length}>`);
});

test("enforcePolicy: unrestricted keeps raw text", () => {
  const e: Record<string, unknown> = {
    pii_policy: "unrestricted",
    user_input: SECRET,
  };
  const out = enforcePolicy(e);
  assert.equal(out.user_input, SECRET);
});

test("enforcePolicy: walks messages[].content", () => {
  const e: Record<string, unknown> = {
    pii_policy: "local-only",
    messages: [
      { role: "user", content: SECRET },
      { role: "assistant", content: "ok" },
    ],
  };
  const out = enforcePolicy(e);
  const msgs = out.messages as Array<{ content: string }>;
  assert.equal(msgs[0]?.content, "[redacted]");
  assert.equal(msgs[1]?.content, "ok");
});

test("enforcePolicy: custom policyField name", () => {
  const e: Record<string, unknown> = {
    privacy: "local-only" as PiiPolicy,
    user_input: SECRET,
  };
  const out = enforcePolicy(e, "privacy");
  assert.equal(out.user_input, "[redacted]");
});

test("enforcePolicy: non-string PII value shape with `value` key", () => {
  const e: Record<string, unknown> = {
    pii_policy: "local-only",
    summary_redacted: { value: SECRET, hash: "x" },
  };
  const out = enforcePolicy(e);
  const sr = out.summary_redacted as { value: string; hash: string };
  assert.equal(sr.value, "[redacted]");
  assert.equal(sr.hash, "x");
});
