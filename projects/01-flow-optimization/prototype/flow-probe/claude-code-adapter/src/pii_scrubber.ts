/*
 * pii_scrubber.ts — privacy policy enforcement for FlowProbe events.
 *
 * Per references/round-1/01-manifest-schema-v1.md §8 and DECISIONS_v1 D4,
 * `pii_policy` controls what happens to fields that can carry raw user
 * content. The four policies, strictest to loosest:
 *
 *   - local-only      : raw bytes never leave local disk. Replaced by
 *                       '[redacted]' marker. Schema never records the
 *                       original.
 *   - hash-only       : only the sha256 hash may be exported. The original
 *                       string is hashed and stored as 'sha256:<hex>'.
 *   - aggregate-only  : only counts/lengths are exported. The original is
 *                       replaced by '<count:N>'.
 *   - unrestricted    : no transformation; original passes through.
 *
 * Adapters call `enforcePolicy(event)` before writing to the JSONL sink so
 * the policy on each event controls what reaches disk.
 *
 * LOCAL COPY — FlowProbe principle: each adapter owns its own copy of
 * this module. No cross-package implementation imports. The semantics are
 * identical to common/src/pii_scrubber.ts.
 */
import { sha256Hex } from "../../common/src/hash.js";

export const PII_POLICIES = [
  "local-only",
  "hash-only",
  "aggregate-only",
  "unrestricted",
] as const;

export type PiiPolicy = (typeof PII_POLICIES)[number];

export function isPiiPolicy(v: unknown): v is PiiPolicy {
  return (
    typeof v === "string" && (PII_POLICIES as readonly string[]).includes(v)
  );
}

const SHA256_PREFIX_RE = /^sha256:[0-9a-f]{64}$/;
const COUNT_PREFIX_RE = /^<count:\d+>$/;

/**
 * Apply a redaction policy to a single string value. Idempotent on inputs
 * that already match the sentinel forms (`sha256:...` / `<count:N>`).
 */
export function redactText(
  value: string,
  policy: PiiPolicy,
): { value: string; policy: PiiPolicy } {
  switch (policy) {
    case "local-only":
      return { value: "[redacted]", policy };
    case "hash-only":
      if (SHA256_PREFIX_RE.test(value)) {
        return { value, policy };
      }
      return { value: `sha256:${sha256Hex(value)}`, policy };
    case "aggregate-only":
      if (COUNT_PREFIX_RE.test(value)) {
        return { value, policy };
      }
      return { value: `<count:${value.length}>`, policy };
    case "unrestricted":
      return { value, policy };
  }
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return (
    v !== null &&
    typeof v === "object" &&
    !Array.isArray(v) &&
    (Object.getPrototypeOf(v) === Object.prototype ||
      Object.getPrototypeOf(v) === null)
  );
}

function redactInPlace(
  node: unknown,
  fieldsToRedact: Set<string>,
  policy: PiiPolicy,
): void {
  if (Array.isArray(node)) {
    for (const item of node) redactInPlace(item, fieldsToRedact, policy);
    return;
  }
  if (!isPlainObject(node)) return;
  for (const key of Object.keys(node)) {
    if (fieldsToRedact.has(key)) {
      const v = node[key];
      if (typeof v === "string") {
        node[key] = redactText(v, policy).value;
      }
    } else {
      redactInPlace(node[key], fieldsToRedact, policy);
    }
  }
}

/**
 * Recursively walk `obj`, replacing any string field whose name is in
 * `fieldsToRedact` according to `policy`. Non-string values at a redacted
 * field name are left untouched. Returns a deep-cloned copy.
 */
export function redactObject<T>(
  obj: T,
  fieldsToRedact: readonly string[],
  policy: PiiPolicy,
): T {
  const cloned = structuredClone(obj);
  redactInPlace(cloned, new Set(fieldsToRedact), policy);
  return cloned;
}

const DEFAULT_PII_FIELDS = [
  "user_input",
  "query_redacted",
  "content_redacted",
  "summary_redacted",
  "target_redacted",
] as const;

function redactMessages(
  messages: unknown,
  policy: PiiPolicy,
): unknown {
  if (!Array.isArray(messages)) return messages;
  const out = messages.map((m) => {
    if (!isPlainObject(m)) return m;
    const cloned: Record<string, unknown> = { ...m };
    if (typeof cloned["content"] === "string") {
      cloned["content"] = redactText(
        cloned["content"] as string,
        policy,
      ).value;
    }
    return cloned;
  });
  return out;
}

/**
 * Apply the event's own `pii_policy` to known PII-bearing fields. If the
 * event has no policy field (or `policy === "unrestricted"`), no
 * redaction is performed.
 */
export function enforcePolicy<T extends Record<string, unknown>>(
  event: T,
  policyField: string = "pii_policy",
): T {
  const raw = event[policyField];
  if (!isPiiPolicy(raw)) return event;
  const policy = raw;
  if (policy === "unrestricted") return event;
  const out: Record<string, unknown> = { ...event };
  for (const f of DEFAULT_PII_FIELDS) {
    const v = out[f];
    if (typeof v === "string") {
      out[f] = redactText(v, policy).value;
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      const rec = v as Record<string, unknown>;
      if (typeof rec["value"] === "string") {
        out[f] = { ...rec, value: redactText(rec["value"] as string, policy).value };
      }
    }
  }
  if ("messages" in out) {
    out["messages"] = redactMessages(out["messages"], policy);
  }
  return out as T;
}
