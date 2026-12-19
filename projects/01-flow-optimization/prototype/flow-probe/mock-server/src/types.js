/**
 * Type definitions for the FlowProbe mock LLM server.
 *
 * Covers the subset of the OpenAI Chat Completions API and OpenAI
 * Responses API that the mock server actually emits/accepts. Adapter
 * implementations send requests against `/v1/chat/completions`
 * (Hermes-style) or `/v1/responses` (Pi's Responses API path);
 * byte-stable replay requires the response shape to be OpenAI-compatible.
 */
export {};
//# sourceMappingURL=types.js.map