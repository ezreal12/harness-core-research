/*
 * pii_scrubber.ts — local copy of common's pii_scrubber for the hermes
 * adapter. We cannot depend on common/src/pii_scrubber.ts directly
 * because (a) the cross-package ESM resolver needs a `.js`-to-`.ts`
 * remap hook, and (b) on Windows the common package's ManifestWriter
 * cannot close cleanly (mode "a" forbids reads). Keeping pii_scrubber
 * local lets us wire both sides through our own loader-free paths.
 *
 * Behaviour is byte-identical to common/src/pii_scrubber.ts at the
 * 2026-08-26 commit; the only differences are (1) the import of
 * sha256Hex is inlined to avoid a cross-package `.js` import, and (2)
 * the file does not export the type alias `RedactionResult` from a
 * different module. Update both in lockstep if the common copy changes.
 */

import { createHash } from "node:crypto";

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

function sha256Hex(input: string | Buffer): string {
  const h = createHash("sha256");
  h.update(input);
  return h.digest("hex");
}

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

export function redactText(value: string, policy: PiiPolicy): RedactionResult {
  switch (policy) {
    case "local-only":
      return { value: "[redacted]", policy };
    case "hash-only":
      return { value: `sha256:${sha256Hex(value)}`, policy };
    case "aggregate-only":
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

export function redactObject<T>(
  obj: T,
  fieldsToRedact: readonly string[],
  policy: PiiPolicy,
): T {
  const cloned = structuredClone(obj) as unknown;
  redactInPlace(cloned, new Set(fieldsToRedact), policy);
  return cloned as T;
}

const DEFAULT_PII_FIELDS: readonly string[] = [
  "user_input",
  "query_redacted",
  "content_redacted",
  "summary_redacted",
];

function redactMessages(messages: unknown, policy: PiiPolicy): unknown {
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
