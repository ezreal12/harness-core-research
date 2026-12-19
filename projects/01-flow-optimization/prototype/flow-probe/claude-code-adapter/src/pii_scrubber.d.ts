export declare const PII_POLICIES: readonly ["local-only", "hash-only", "aggregate-only", "unrestricted"];
export type PiiPolicy = (typeof PII_POLICIES)[number];
export declare function isPiiPolicy(v: unknown): v is PiiPolicy;
/**
 * Apply a redaction policy to a single string value. Idempotent on inputs
 * that already match the sentinel forms (`sha256:...` / `<count:N>`).
 */
export declare function redactText(value: string, policy: PiiPolicy): {
    value: string;
    policy: PiiPolicy;
};
/**
 * Recursively walk `obj`, replacing any string field whose name is in
 * `fieldsToRedact` according to `policy`. Non-string values at a redacted
 * field name are left untouched. Returns a deep-cloned copy.
 */
export declare function redactObject<T>(obj: T, fieldsToRedact: readonly string[], policy: PiiPolicy): T;
/**
 * Apply the event's own `pii_policy` to known PII-bearing fields. If the
 * event has no policy field (or `policy === "unrestricted"`), no
 * redaction is performed.
 */
export declare function enforcePolicy<T extends Record<string, unknown>>(event: T, policyField?: string): T;
//# sourceMappingURL=pii_scrubber.d.ts.map