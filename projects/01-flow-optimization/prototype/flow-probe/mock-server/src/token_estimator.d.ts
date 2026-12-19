/**
 * Deterministic token estimator for the mock LLM server.
 *
 * The canonical `common/token_counter.ts` is owned by another agent and is
 * not yet available. We inline the same "word-length heuristic" we expect
 * to ship there, so the mock server can run standalone and migrate cleanly
 * once the shared module lands:
 *
 *   tokens ≈ max(words × 1.3, ceil(chars / 4))
 *
 * - Empty / whitespace-only input → 0 tokens.
 * - The estimate is stable across runs (no randomness, no clock input).
 * - This is NOT a substitute for tiktoken; the mock server uses it only to
 *   drive latency and `usage.prompt_tokens` / `completion_tokens` for
 *   byte-stable replay tests.
 *
 * When `common/token_counter.ts` becomes available, replace the body of
 * `countTokens` with a `re-export` from there — the signature is stable.
 */
export declare function countTokens(text: string): number;
/**
 * Estimate tokens for a structured chat-style message content payload.
 * Accepts strings, `{ type: "text", text }` parts, or arrays of parts.
 * `null` content (e.g. an assistant message that only carries tool_calls)
 * contributes 0.
 */
export declare function countMessageContent(content: string | {
    type: string;
    text: string;
}[] | null | undefined): number;
//# sourceMappingURL=token_estimator.d.ts.map