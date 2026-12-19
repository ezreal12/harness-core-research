/*
 * index.ts — barrel re-export of the FlowProbe common package.
 *
 * Adapters import from here so internal module layout can change without
 * ripple effects. Public surface is intentionally narrow:
 *
 *   - canonical_json  : RFC 8785 serialization (deterministic byte output)
 *   - hash            : sha256, segment hashes, ULIDs
 *   - pii_scrubber    : 4-level privacy policy + recursive redaction
 *   - manifest_writer : JSONL sink with concurrent-write serialization
 *   - token_counter   : heuristic token estimate (prototype only)
 *   - env             : FLOWPROBE_* env var access with defaults
 *   - llm-provider    : provider-neutral LLM abstraction (mock / openai /
 *                        openai-responses / anthropic-messages)
 */

export { canonicalize } from "./canonical_json.js";
export type { JsonPrimitive, JsonValue, CanonicalInput } from "./canonical_json.js";

export { sha256Hex, segmentHash, ulid, ulidTimePrefix } from "./hash.js";

export {
  PII_POLICIES,
  isPiiPolicy,
  redactText,
  redactObject,
  enforcePolicy,
} from "./pii_scrubber.js";
export type { PiiPolicy, RedactionResult } from "./pii_scrubber.js";

export { ManifestWriter } from "./manifest_writer.js";
export type { ManifestWriterOptions } from "./manifest_writer.js";

export { countTokens } from "./token_counter.js";
export type { TokenModel } from "./token_counter.js";

export { getEnv, clearEnvCache, LOG_LEVELS } from "./env.js";
export type { FlowProbeEnv, LogLevel } from "./env.js";

export * from "./llm-provider/index.js";
