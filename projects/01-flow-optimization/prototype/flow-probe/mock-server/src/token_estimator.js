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
export function countTokens(text) {
    if (typeof text !== "string" || text.length === 0)
        return 0;
    const trimmed = text.trim();
    if (trimmed.length === 0)
        return 0;
    const words = trimmed.split(/\s+/).length;
    const byWords = Math.ceil(words * 1.3);
    const byChars = Math.ceil(trimmed.length / 4);
    return Math.max(1, byWords, byChars);
}
/**
 * Estimate tokens for a structured chat-style message content payload.
 * Accepts strings, `{ type: "text", text }` parts, or arrays of parts.
 * `null` content (e.g. an assistant message that only carries tool_calls)
 * contributes 0.
 */
export function countMessageContent(content) {
    if (content == null)
        return 0;
    if (typeof content === "string")
        return countTokens(content);
    let total = 0;
    for (const part of content) {
        if (part && typeof part === "object" && typeof part.text === "string") {
            total += countTokens(part.text);
        }
    }
    return total;
}
//# sourceMappingURL=token_estimator.js.map