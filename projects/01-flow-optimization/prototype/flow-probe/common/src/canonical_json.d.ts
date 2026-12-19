export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | {
    [key: string]: JsonValue;
};
export type CanonicalInput = JsonValue | {
    [key: string]: JsonValue;
} | JsonValue[];
/**
 * Produce an RFC 8785 canonical JSON string for `value`.
 *
 * @param value Any JSON-compatible value. Objects are walked with keys sorted
 *              lexicographically at every nesting level. `undefined` members
 *              are dropped; `undefined` inside arrays becomes `null`.
 *              Cyclic inputs (Issue 6) and non-JSON object types like
 *              `Date` / `Map` / `Set` / `RegExp` / `Error` (Issue 5) throw
 *              a `TypeError` instead of silently corrupting output.
 * @returns A deterministic JSON string with no whitespace.
 */
export declare function canonicalize(value: unknown): string;
//# sourceMappingURL=canonical_json.d.ts.map