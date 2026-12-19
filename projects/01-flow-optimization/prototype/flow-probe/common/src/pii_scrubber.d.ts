export type PiiPolicy = "local-only" | "hash-only" | "aggregate-only" | "unrestricted";
export declare const PII_POLICIES: readonly PiiPolicy[];
export declare function isPiiPolicy(v: unknown): v is PiiPolicy;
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
export declare function redactText(value: string, policy: PiiPolicy): RedactionResult;
/**
 * Recursively walk `obj`, replacing any string field whose name is in
 * `fieldsToRedact` according to `policy`. Nested arrays/objects are
 * descended into; non-string values at a redacted field name are left
 * untouched (the policy only addresses raw text content).
 *
 * The input is not mutated; a deep-cloned copy is returned.
 */
export declare function redactObject<T>(obj: T, fieldsToRedact: readonly string[], policy: PiiPolicy): T;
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
export declare function enforcePolicy<E extends Record<string, unknown>>(event: E, policyField?: string): E;
//# sourceMappingURL=pii_scrubber.d.ts.map