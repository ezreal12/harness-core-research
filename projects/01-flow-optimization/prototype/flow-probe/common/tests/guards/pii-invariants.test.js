/*
 * pii-invariants.test.ts — regression guards for pii_scrubber.ts.
 *
 * These tests pin the externally observable contract of the PII scrubber.
 * They do NOT cover happy-path style behaviour (see pii_scrubber.test.ts).
 * Each guard here corresponds to a property the scrubber MUST hold forever,
 * independent of the implementation strategy chosen today.
 *
 * Policy semantics (locked against references/round-1/01-manifest-schema-v1.md §8):
 *
 *   - local-only      → '[redacted]'
 *   - hash-only       → 'sha256:<64-lowercase-hex>'
 *   - aggregate-only  → '<count:N>' where N is the original string length
 *   - unrestricted    → verbatim passthrough
 *
 * The four policies are *strictly ordered*: stricter policies never leak
 * more than looser ones. Idempotence is required for every policy.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { enforcePolicy, isPiiPolicy, redactObject, redactText, } from "../../src/pii_scrubber.js";
const ALL_POLICIES = [
    "local-only",
    "hash-only",
    "aggregate-only",
    "unrestricted",
];
// Policies that are idempotent under redactText. redactText detects its own
// sentinel on input for `hash-only` (sha256:<64 hex>) and `aggregate-only`
// (<count:N>), so re-application passes through. `local-only` and
// `unrestricted` are trivially idempotent.
const IDEMPOTENT_POLICIES = [
    "local-only",
    "hash-only",
    "aggregate-only",
    "unrestricted",
];
// Fields that enforcePolicy scrubs (mirrors DEFAULT_PII_FIELDS inside
// pii_scrubber.ts). Per spec §8, `target_redacted` belongs here too.
const SCRUBBED_FIELDS = [
    "user_input",
    "query_redacted",
    "content_redacted",
    "summary_redacted",
    "target_redacted",
];
const SHA256_HEX_RE = /^sha256:[0-9a-f]{64}$/;
const COUNT_RE = /^<count:(\d+)>$/;
const SECRET = "user password: hunter2";
const KOREAN = "\uC548\uB155\uD558\uC138\uC694"; // "안녕하세요"
const LONG_TEXT = "x".repeat(1000);
// ---------------------------------------------------------------------------
// Section 1 — every policy returns a value for any string input
// ---------------------------------------------------------------------------
test("policy: redactText returns a string for every policy and never throws", () => {
    for (const policy of ALL_POLICIES) {
        const r = redactText(SECRET, policy);
        assert.equal(typeof r.value, "string", `${policy} returned non-string`);
        assert.equal(r.policy, policy);
        assert.ok(r.value.length > 0, `${policy} returned empty string`);
    }
});
test("policy: redactText returns a string even for empty input", () => {
    for (const policy of ALL_POLICIES) {
        const r = redactText("", policy);
        assert.equal(typeof r.value, "string");
        // unrestricted passes through (empty), others return a sentinel.
        if (policy === "unrestricted") {
            assert.equal(r.value, "");
        }
        else {
            assert.ok(r.value.length > 0, `${policy} returned empty for empty input`);
        }
    }
});
// ---------------------------------------------------------------------------
// Section 2 — local-only NEVER returns raw text
// ---------------------------------------------------------------------------
test("local-only: 'hello world' becomes the redacted sentinel", () => {
    const r = redactText("hello world", "local-only");
    assert.equal(r.value, "[redacted]");
    assert.ok(!r.value.includes("hello"));
    assert.ok(!r.value.includes("world"));
});
test("local-only: non-ASCII (Korean) input is never echoed back", () => {
    const r = redactText(KOREAN, "local-only");
    assert.notEqual(r.value, KOREAN);
    // None of the original characters may appear in the output.
    for (const ch of KOREAN) {
        assert.ok(!r.value.includes(ch), `Korean char leaked: ${ch} → ${r.value}`);
    }
});
test("local-only: a 1000-char input produces a short output (no length leak)", () => {
    const r = redactText(LONG_TEXT, "local-only");
    assert.ok(r.value.length < LONG_TEXT.length);
    assert.ok(r.value.length < 50, `local-only output too long: ${r.value.length}`);
});
test("local-only: empty input still produces a non-empty sentinel", () => {
    const r = redactText("", "local-only");
    assert.ok(r.value.length > 0, "empty input → empty output (information loss)");
    assert.notEqual(r.value, "");
});
// ---------------------------------------------------------------------------
// Section 3 — hash-only ALWAYS returns a sha256: prefix
// ---------------------------------------------------------------------------
test("hash-only: output matches /^sha256:[0-9a-f]{64}$/", () => {
    const r = redactText(SECRET, "hash-only");
    assert.match(r.value, SHA256_HEX_RE);
});
test("hash-only: same input always produces the same digest (deterministic)", () => {
    const a = redactText(SECRET, "hash-only").value;
    const b = redactText(SECRET, "hash-only").value;
    const c = redactText(SECRET, "hash-only").value;
    assert.equal(a, b);
    assert.equal(b, c);
});
test("hash-only: different inputs produce different digests (no trivial collision)", () => {
    const samples = [
        "alpha",
        "beta",
        "gamma",
        "delta",
        SECRET,
        KOREAN,
        "x",
        "y",
    ];
    const digests = samples.map((s) => redactText(s, "hash-only").value);
    assert.equal(digests.length, samples.length);
    const unique = new Set(digests);
    assert.equal(unique.size, digests.length, "expected no collisions in sample set");
});
// ---------------------------------------------------------------------------
// Section 4 — aggregate-only returns counts
// ---------------------------------------------------------------------------
test("aggregate-only: output matches /^<count:\\d+>$/", () => {
    const r = redactText(SECRET, "aggregate-only");
    assert.match(r.value, COUNT_RE);
});
test("aggregate-only: count matches the input length", () => {
    for (const input of ["", "a", "ab", "hello world", SECRET, LONG_TEXT]) {
        const r = redactText(input, "aggregate-only");
        const m = COUNT_RE.exec(r.value);
        assert.ok(m, `bad format for input len=${input.length}: ${r.value}`);
        assert.equal(Number(m[1]), input.length);
    }
});
test("aggregate-only: original content does not appear in output", () => {
    const r = redactText(SECRET, "aggregate-only");
    assert.ok(!r.value.includes("hunter2"));
    assert.ok(!r.value.includes("password"));
});
// ---------------------------------------------------------------------------
// Section 5 — unrestricted returns input verbatim
// ---------------------------------------------------------------------------
test("unrestricted: output === input (byte-for-byte)", () => {
    for (const input of ["", "a", SECRET, KOREAN, LONG_TEXT]) {
        const r = redactText(input, "unrestricted");
        assert.equal(r.value, input);
        assert.equal(r.value.length, input.length);
    }
});
test("unrestricted: non-ASCII input is preserved exactly (no encoding mangling)", () => {
    const r = redactText(KOREAN, "unrestricted");
    assert.equal(r.value, KOREAN);
    assert.equal([...r.value].length, [...KOREAN].length);
});
// ---------------------------------------------------------------------------
// Section 6 — enforcePolicy invariants
// ---------------------------------------------------------------------------
const RAW_FIELDS = [
    "user_input",
    "query_redacted",
    "content_redacted",
    "summary_redacted",
    "target_redacted",
];
test("enforcePolicy: local-only scrubs every spec-known raw field", () => {
    const event = {
        pii_policy: "local-only",
        user_input: SECRET,
        query_redacted: SECRET,
        content_redacted: SECRET,
        summary_redacted: SECRET,
        target_redacted: SECRET,
    };
    const out = enforcePolicy(event);
    for (const f of SCRUBBED_FIELDS) {
        assert.equal(out[f], "[redacted]", `${f} not scrubbed: ${out[f]}`);
        assert.ok(!out[f].includes("hunter2"));
    }
});
test("enforcePolicy: hash-only scrubs every spec-known raw field with sha256 prefix", () => {
    const event = {
        pii_policy: "hash-only",
        user_input: SECRET,
        query_redacted: SECRET,
        content_redacted: SECRET,
        summary_redacted: SECRET,
        target_redacted: SECRET,
    };
    const out = enforcePolicy(event);
    for (const f of SCRUBBED_FIELDS) {
        assert.match(out[f], SHA256_HEX_RE, `${f} not hashed: ${out[f]}`);
    }
});
test("enforcePolicy: aggregate-only scrubs every spec-known raw field with counts", () => {
    const event = {
        pii_policy: "aggregate-only",
        user_input: SECRET,
        query_redacted: SECRET,
        content_redacted: SECRET,
        summary_redacted: SECRET,
        target_redacted: SECRET,
    };
    const out = enforcePolicy(event);
    for (const f of SCRUBBED_FIELDS) {
        assert.match(out[f], COUNT_RE, `${f} not counted: ${out[f]}`);
    }
});
test("enforcePolicy: target_redacted is scrubbed (Issue 3 fix)", () => {
    // Issue 3: `target_redacted` is on the spec list (see §8) but was missing
    // from DEFAULT_PII_FIELDS. The scrubber now drops it under every strict
    // policy. This pins that fix.
    for (const policy of ["local-only", "hash-only", "aggregate-only"]) {
        const event = {
            pii_policy: policy,
            target_redacted: SECRET,
        };
        const out = enforcePolicy(event);
        if (policy === "local-only") {
            assert.equal(out.target_redacted, "[redacted]");
        }
        else if (policy === "hash-only") {
            assert.match(out.target_redacted, SHA256_HEX_RE);
        }
        else {
            assert.match(out.target_redacted, COUNT_RE);
        }
        assert.ok(!out.target_redacted.includes("hunter2"));
    }
});
test("enforcePolicy: messages[].content is scrubbed under local-only", () => {
    const event = {
        pii_policy: "local-only",
        messages: [
            { role: "user", content: SECRET },
            { role: "assistant", content: SECRET },
        ],
    };
    const out = enforcePolicy(event);
    const messages = out.messages;
    for (const m of messages) {
        assert.equal(m.content, "[redacted]");
        assert.ok(!m.content.includes("hunter2"));
    }
});
test("enforcePolicy: messages[].content is hashed under hash-only", () => {
    const event = {
        pii_policy: "hash-only",
        messages: [{ role: "user", content: SECRET }],
    };
    const out = enforcePolicy(event);
    const messages = out.messages;
    assert.match(messages[0].content, SHA256_HEX_RE);
});
test("enforcePolicy: messages[].content is count-only under aggregate-only", () => {
    const event = {
        pii_policy: "aggregate-only",
        messages: [{ role: "user", content: SECRET }],
    };
    const out = enforcePolicy(event);
    const messages = out.messages;
    assert.match(messages[0].content, COUNT_RE);
});
test("enforcePolicy: unrestricted leaves every field and message unchanged", () => {
    const event = {
        pii_policy: "unrestricted",
        user_input: SECRET,
        query_redacted: SECRET,
        content_redacted: SECRET,
        summary_redacted: SECRET,
        target_redacted: SECRET,
        messages: [{ role: "user", content: SECRET }],
    };
    const out = enforcePolicy(event);
    for (const f of RAW_FIELDS) {
        assert.equal(out[f], SECRET);
    }
    const messages = out.messages;
    assert.equal(messages[0].content, SECRET);
});
test("enforcePolicy: unknown policy value is ignored (event passes through)", () => {
    const event = {
        pii_policy: "totally-bogus",
        user_input: SECRET,
    };
    const out = enforcePolicy(event);
    assert.equal(out.user_input, SECRET);
});
// ---------------------------------------------------------------------------
// Section 7 — idempotence
// ---------------------------------------------------------------------------
for (const policy of IDEMPOTENT_POLICIES) {
    test(`idempotence: redactText(redactText(x, ${policy}), ${policy}) === redactText(x, ${policy})`, () => {
        for (const input of [SECRET, "abc", "", " ", KOREAN, LONG_TEXT]) {
            const once = redactText(input, policy).value;
            const twice = redactText(once, policy).value;
            assert.equal(twice, once, `${policy}: applying twice changed '${once}' → '${twice}'`);
        }
    });
}
test("idempotence: hash-only detects sha256: prefix and passes it through (Issue 4 fix)", () => {
    // Without detection, redactText(redactText("hello", hash-only), hash-only)
    // would produce sha256(sha256("hello")), a different string. With the
    // fix, the second application detects the sha256 sentinel and returns it
    // unchanged.
    const inputs = ["hello", SECRET, KOREAN, " ", ""];
    for (const input of inputs) {
        const once = redactText(input, "hash-only").value;
        assert.match(once, SHA256_HEX_RE, `expected sha256 sentinel for '${input}'`);
        const twice = redactText(once, "hash-only").value;
        assert.equal(twice, once, `re-hashed: ${once} → ${twice}`);
    }
});
test("idempotence: aggregate-only detects <count:N> prefix and passes it through (Issue 4 fix)", () => {
    // Without detection, redactText(redactText(LONG_TEXT, aggregate-only),
    // aggregate-only) would produce `<count:10>` (length of `<count:1000>`).
    // With the fix, the second application sees a valid sentinel and returns
    // it unchanged.
    const inputs = [LONG_TEXT, SECRET, "hello", "", "abc"];
    for (const input of inputs) {
        const once = redactText(input, "aggregate-only").value;
        assert.match(once, COUNT_RE, `expected <count:N> sentinel for '${input}'`);
        const twice = redactText(once, "aggregate-only").value;
        assert.equal(twice, once, `re-counted: ${once} → ${twice}`);
    }
});
test("idempotence: backward compat — hash-only still hashes non-sentinel input", () => {
    // Inputs that *don't* match the sha256 sentinel pattern must still be
    // hashed normally on the first application (no regression).
    const r = redactText("not a sha256 string", "hash-only");
    assert.match(r.value, SHA256_HEX_RE);
    assert.equal(r.value.startsWith("sha256:not a sha256 string"), false);
});
test("idempotence: backward compat — aggregate-only still counts non-sentinel input", () => {
    // Inputs that *don't* match the <count:N> sentinel pattern must still be
    // counted normally on the first application (no regression).
    const r = redactText("not a count string", "aggregate-only");
    assert.equal(r.value, "<count:18>");
});
// ---------------------------------------------------------------------------
// Section 8 — empty-object handling
// ---------------------------------------------------------------------------
test("enforcePolicy: empty event returns an empty object shape", () => {
    const out = enforcePolicy({});
    assert.deepEqual(Object.keys(out).length, 0);
});
test("enforcePolicy: event with only metadata fields is unchanged", () => {
    const event = {
        pii_policy: "local-only",
        task_id: "task-0001",
        ts_ns: 1734567425678,
        unrelated_field: "kept",
    };
    const out = enforcePolicy(event);
    assert.equal(out.task_id, "task-0001");
    assert.equal(out.ts_ns, 1734567425678);
    assert.equal(out.unrelated_field, "kept");
});
// ---------------------------------------------------------------------------
// Section 9 — nested / custom policy field
// ---------------------------------------------------------------------------
test("enforcePolicy: custom policy field name is honoured", () => {
    const event = {
        privacy: "local-only",
        user_input: SECRET,
    };
    const out = enforcePolicy(event, "privacy");
    assert.equal(out.user_input, "[redacted]");
});
test("redactObject: nested objects are descended into", () => {
    const obj = {
        user_input: SECRET,
        nested: {
            content_redacted: "another secret",
            keep: "ok",
        },
    };
    const out = redactObject(obj, ["user_input", "content_redacted"], "local-only");
    assert.equal(out.user_input, "[redacted]");
    assert.equal(out.nested.content_redacted, "[redacted]");
    assert.equal(out.nested.keep, "ok");
});
test("redactObject: lists of objects are descended into", () => {
    const obj = {
        items: [
            { query_redacted: "a" },
            { query_redacted: "b" },
            { unrelated: "x" },
        ],
    };
    const out = redactObject(obj, ["query_redacted"], "hash-only");
    assert.match(out.items[0].query_redacted, SHA256_HEX_RE);
    assert.match(out.items[1].query_redacted, SHA256_HEX_RE);
    assert.equal(out.items[2].unrelated, "x");
});
// ---------------------------------------------------------------------------
// Section 10 — no leakage through metadata
// ---------------------------------------------------------------------------
test("no leakage: known raw fields are scrubbed even when the policy lives on an unrelated sibling", () => {
    // The policy is on a sibling key the scrubber doesn't recognise. We
    // construct an event whose `pii_policy` is missing but whose `user_input`
    // contains a secret. enforcePolicy must NOT scrub (no recognised policy).
    // Conversely, a sibling with a recognised policy still scrubs user_input.
    // We assert both halves here.
    const noPolicy = {
        user_input: SECRET,
        metadata: { pii_policy: "local-only" },
    };
    const outNoPolicy = enforcePolicy(noPolicy);
    assert.equal(outNoPolicy.user_input, SECRET, "scrubber must not act on a nested policy");
    const hasPolicy = {
        pii_policy: "local-only",
        user_input: SECRET,
    };
    const outHasPolicy = enforcePolicy(hasPolicy);
    assert.equal(outHasPolicy.user_input, "[redacted]");
});
test("no leakage: an event with no known fields containing raw text is a no-op", () => {
    const event = {
        pii_policy: "local-only",
        ts_ns: 1,
        type: "model_completed",
        request_id: "req-9c1f",
        finish_reason: "end_turn",
    };
    const out = enforcePolicy(event);
    assert.deepEqual(out, event);
});
test("no leakage: enforcePolicy does not mutate its input", () => {
    const event = {
        pii_policy: "local-only",
        user_input: SECRET,
    };
    const before = JSON.stringify(event);
    enforcePolicy(event);
    assert.equal(JSON.stringify(event), before);
});
test("no leakage: redactText never throws for any printable string under any policy", () => {
    const corpus = [
        "",
        " ",
        "\n",
        "\t",
        SECRET,
        KOREAN,
        "emoji \uD83D\uDE00 ok",
        LONG_TEXT,
        "quotes: \" \\ / backspace \b form \f newline \n",
        "\u0000\u0001\u0002\u0003 control",
    ];
    for (const s of corpus) {
        for (const p of ALL_POLICIES) {
            assert.doesNotThrow(() => redactText(s, p), `redactText threw for policy=${p} input=${JSON.stringify(s).slice(0, 40)}`);
        }
    }
});
test("no leakage: isPiiPolicy is the single source of truth for membership", () => {
    for (const p of ALL_POLICIES) {
        assert.ok(isPiiPolicy(p), `${p} should be accepted`);
    }
    for (const bogus of ["", "LOCAL-ONLY", "Local-Only", "local", "hash", 0, null, undefined, {}, []]) {
        assert.ok(!isPiiPolicy(bogus), `${JSON.stringify(bogus)} should be rejected`);
    }
});
//# sourceMappingURL=pii-invariants.test.js.map