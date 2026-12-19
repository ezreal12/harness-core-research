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
 */

import { sha256Hex } from "./hash.js";

export type PiiPolicy =
  | "local-only"
  | "hash-only"
  | "aggregate-only"
  | "unrestricted";

export const PII_POLICIES: readonly PiiPolicy[] = [
  "local-only",
  "hash-only",
  "aggregate-only",
  "unrestricted",
] as const;

export function isPiiPolicy(v: unknown): v is PiiPolicy {
  return (
    typeof v === "string" &&
    (PII_POLICIES as readonly string[]).includes(v)
  );
}

export interface RedactionResult {
  value: string;
  policy: PiiPolicy;
}

/**
 * Apply a redaction policy to a single string value.
 *
 * - local-only      -> '[redacted]'
 * - hash-only       -> 'sha256:<hex>'
 * - aggregate-only  -> '<count:N>' where N is the original string length
 * - unrestricted    -> the original value
 *
 * Idempotence: for every policy, `redactText(redactText(x, p), p) === redactText(x, p)`.
 * `hash-only` and `aggregate-only` achieve this by detecting the sentinel form
 * (`sha256:<64 hex>` / `<count:N>`) on input and passing it through unchanged.
 * Inputs that don't match the sentinel form are still processed normally, so
 * backward compatibility is preserved.
 */
export function redactText(
  value: string,
  policy: PiiPolicy,
): RedactionResult {
  switch (policy) {
    case "local-only":
      return { value: "[redacted]", policy };
    case "hash-only":
      // Issue 4: idempotence — if input is already a sha256 sentinel, return
      // it as-is so re-application does not produce sha256(sha256(x)).
      if (SHA256_PREFIX_RE.test(value)) {
        return { value, policy };
      }
      return { value: `sha256:${sha256Hex(value)}`, policy };
    case "aggregate-only":
      // Issue 4: idempotence — if input is already a `<count:N>` sentinel,
      // return it as-is so re-application does not count the sentinel itself.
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

// Issue 4: shared regexes used by redactText to detect already-redacted
// sentinels so re-application is idempotent.
const SHA256_PREFIX_RE = /^sha256:[0-9a-f]{64}$/;
const COUNT_PREFIX_RE = /^<count:\d+>$/;

function redactInPlace(
  node: unknown,
  fieldsToRedact: ReadonlySet<string>,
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
 * `fieldsToRedact` according to `policy`. Nested arrays/objects are
 * descended into; non-string values at a redacted field name are left
 * untouched (the policy only addresses raw text content).
 *
 * The input is not mutated; a deep-cloned copy is returned.
 */
export function redactObject<T>(
  obj: T,
  fieldsToRedact: readonly string[],
  policy: PiiPolicy,
): T {
  const cloned = structuredClone(obj) as unknown;
  redactInPlace(cloned, new Set(fieldsToRedact), policy);
  return cloned as T;
}

// Issue 3: `target_redacted` is in the default scrub set. The spec
// (references/round-1/01-manifest-schema-v1.md §8) lists this field on
// `action_committed.payload` alongside the other raw-text carriers; without
// it, secrets in tool/send targets would leak past `enforcePolicy`.
const DEFAULT_PII_FIELDS: readonly string[] = [
  "user_input",
  "query_redacted",
  "content_redacted",
  "summary_redacted",
  "target_redacted",
];

function redactMessages(
  messages: unknown,
  policy: PiiPolicy,
): unknown {
  if (!Array.isArray(messages)) return messages;
  const out = messages.map((m) => {
    if (!isPlainObject(m)) return m;
    const cloned = { ...m };
    if (typeof cloned["content"] === "string") {
      cloned["content"] = redactText(cloned["content"], policy).value;
    }
    return cloned;
  });
  return out;
}

/**
 * Apply the event's own `pii_policy` (or whichever field name is passed
 * as `policyField`) to known PII-bearing fields. The recognised field
 * set is:
 *
 *   - top-level: user_input, query_redacted, content_redacted,
 *                summary_redacted, target_redacted
 *   - messages[].content (when `event.messages` is an array of
 *     `{role, content, ...}` objects)
 *
 * If the event has no policy field, no redaction is performed.
 */
export function enforcePolicy<E extends Record<string, unknown>>(
  event: E,
  policyField: string = "pii_policy",
): E {
  const raw = event[policyField];
  if (!isPiiPolicy(raw)) return event;
  const policy: PiiPolicy = raw;
  if (policy === "unrestricted") return event;
  const out: Record<string, unknown> = { ...event };
  for (const f of DEFAULT_PII_FIELDS) {
    const v = out[f];
    if (typeof v === "string") {
      out[f] = redactText(v, policy).value;
    } else if (v && typeof v === "object" && !Array.isArray(v)) {
      const rec = v as Record<string, unknown>;
      if (typeof rec["value"] === "string") {
        out[f] = { ...rec, value: redactText(rec["value"], policy).value };
      }
    }
  }
  if ("messages" in out) {
    out["messages"] = redactMessages(out["messages"], policy);
  }
  return out as E;
}
