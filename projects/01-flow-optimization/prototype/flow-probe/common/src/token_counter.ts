/*
 * token_counter.ts — heuristic token estimator for FlowProbe.
 *
 * NOT a substitute for tiktoken. This is a deliberately simple,
 * dependency-free approximation so the prototype can stand alone.
 * Production deployments MUST swap this for a real tokenizer (cl100k_base
 * for GPT-4/3.5, o200k_base for GPT-4o). The `model` argument is accepted
 * so the call site already encodes the intent; the output remains an
 * estimate regardless.
 *
 * Strategy:
 *   - empty string            -> 0
 *   - pure ASCII              -> ceil(len/4) (roughly matches English BPE)
 *   - non-ASCII (mixed lang)  -> ceil(len/2) (CJK/BPE heavy languages
 *                                produce more tokens per byte)
 *
 * This mirrors what mock-server tests need for cache-hit token accounting
 * (see DECISIONS_v1 D2 and mock-server §prefix hash). Byte-stable replay
 * depends on this function being deterministic — it is.
 */

export type TokenModel = "cl100k_base" | "o200k_base";

const ASCII_TEST = /^[\x00-\x7f]*$/;

export function countTokens(text: string, model?: TokenModel): number {
  if (text.length === 0) return 0;
  void model;
  const asciiOnly = ASCII_TEST.test(text);
  if (asciiOnly) {
    return Math.max(1, Math.ceil(text.length / 4));
  }
  return Math.max(1, Math.ceil(text.length / 2));
}
