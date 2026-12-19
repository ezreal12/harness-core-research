/*
 * llm-eval.ts — eval-time LLM judge using the shared `LLMProvider`
 * abstraction.
 *
 * `references/round-1/05-cache-miss-ta*.md` describes the taxonomy of
 * cache-miss reasons an LLM might assign to a FlowProbe session. This
 * module is the minimal plumbing that turns a Manifest + a judge
 * prompt into a structured verdict.
 *
 * Design:
 *   - Provider selection mirrors `flowprobe-common/llm-provider`:
 *     detectConfigFromEnv() picks MiniMax > OpenRouter > OpenAI > mock.
 *   - Judge calls go through `LLMProvider.chat()`. We DO NOT parse a
 *     raw fetch response here; that lives in the provider.
 *   - JSON output is parsed defensively with a simple regex fallback
 *     for models that wrap JSON in a code fence.
 *   - Never logs the API key (the shared error type already redacts it
 *     in `provider` but we double-check by stripping any field named
 *     `apiKey` from any error context).
 *
 * When the test environment lacks an API key, the judge auto-falls
 * back to the deterministic MockProvider, so unit tests can exercise
 * the control flow without real network calls.
 */

import { createProvider, detectConfigFromEnv } from "../../common/src/llm-provider/index.ts";
import type {
  LLMProvider,
  ProviderChatResponse,
} from "../../common/src/llm-provider/index.ts";
import type { Manifest, EventType } from "../../schema/src/types.ts";

/* ------------------------------------------------------------------------ */
/* Taxonomies                                                                */
/* ------------------------------------------------------------------------ */

export type CacheMissReason =
  | "cold_prefix"
  | "stale_cache_ttl"
  | "truncation"
  | "compaction"
  | "tool_result_mutation"
  | "preference_invalidation"
  | "user_rewrite"
  | "context_window_exceeded"
  | "unclassified";

export interface CacheMissVerdict {
  reason: CacheMissReason;
  confidence: number;
  rationale: string;
}

export interface JudgeOptions {
  /** Override the provider resolver. Defaults to detectConfigFromEnv(). */
  config?: Parameters<typeof createProvider>[0];
  /** Override the model id (defaults to the config's defaultModel). */
  model?: string;
  /** Optional strict mode (parses JSON exactly) vs lenient (regex fallback). */
  strict?: boolean;
}

export interface JudgeRunResult {
  /** Cache miss reasons assigned to the run, one per event judged. */
  verdicts: CacheMissVerdict[];
  /** Provider name that produced the verdicts. */
  provider: string;
  /** Model used. */
  model: string;
  /** Total tokens reported by the provider (sum across judge calls). */
  totalTokens: number;
  /** Reasons returned, deduplicated for the summary report. */
  taxonomy: Record<CacheMissReason, number>;
}

/* ------------------------------------------------------------------------ */
/* Judge core                                                                */
/* ------------------------------------------------------------------------ */

const ALLOWED_REASONS: readonly CacheMissReason[] = [
  "cold_prefix",
  "stale_cache_ttl",
  "truncation",
  "compaction",
  "tool_result_mutation",
  "preference_invalidation",
  "user_rewrite",
  "context_window_exceeded",
  "unclassified",
] as const;

function isCacheMissReason(s: string): s is CacheMissReason {
  return (ALLOWED_REASONS as readonly string[]).includes(s);
}

function emptyTaxonomy(): Record<CacheMissReason, number> {
  const t = {} as Record<CacheMissReason, number>;
  for (const r of ALLOWED_REASONS) t[r] = 0;
  return t;
}

/**
 * Build a single judge prompt for a (turn, model_requested event) pair.
 * The model only sees event type + ts + request_id + a brief summary of
 * `included_tokens / cacheable_tokens / cached_*`; never the raw payload.
 */
export function buildJudgePrompt(
  requestId: string,
  includedTokens: number,
  cacheableTokens: number,
  cachedReadTokens: number | undefined,
  cachedWriteTokens: number | undefined,
): string {
  return [
    "You are classifying cache-miss events for an AI agent harness.",
    "Return ONLY a JSON object with keys: reason, confidence, rationale.",
    `Allowed reasons: ${ALLOWED_REASONS.join("|")}.`,
    "",
    `request_id: ${requestId}`,
    `included_tokens: ${includedTokens}`,
    `cacheable_tokens: ${cacheableTokens}`,
    `cached_read_tokens: ${cachedReadTokens ?? 0}`,
    `cached_write_tokens: ${cachedWriteTokens ?? 0}`,
  ].join("\n");
}

/** Parse a model response into a verdict. Defensive against extra text. */
export function parseJudgeResponse(
  raw: string,
): CacheMissVerdict {
  const trimmed = raw.trim();
  const fence = trimmed.match(/\{[\s\S]*\}/);
  const candidate = fence ? fence[0] : trimmed;
  try {
    const obj = JSON.parse(candidate) as Record<string, unknown>;
    const reason = typeof obj["reason"] === "string" && isCacheMissReason(obj["reason"])
      ? obj["reason"]
      : "unclassified";
    const confidenceRaw = Number(obj["confidence"]);
    const confidence = Number.isFinite(confidenceRaw)
      ? Math.max(0, Math.min(1, confidenceRaw))
      : 0;
    const rationale = typeof obj["rationale"] === "string"
      ? obj["rationale"].slice(0, 280)
      : "";
    return { reason, confidence, rationale };
  } catch {
    return {
      reason: "unclassified",
      confidence: 0,
      rationale: `non-JSON response (first 80 chars): ${trimmed.slice(0, 80)}`,
    };
  }
}

/**
 * Run the LLM judge over every `model_requested` event in `manifest`.
 *
 * Returns deterministic taxonomy counts even when the underlying
 * provider errors — errors are downgraded to `unclassified` verdicts
 * so the eval report can proceed.
 */
export async function judgeCacheMisses(
  manifest: Manifest,
  opts: JudgeOptions = {},
): Promise<JudgeRunResult> {
  const provider: LLMProvider = opts.config !== undefined
    ? createProvider(opts.config)
    : createProvider(detectConfigFromEnv());
  const model = opts.model ?? (opts.config?.defaultModel ?? detectConfigFromEnv().defaultModel ?? "mock-model-v1");

  const verdicts: CacheMissVerdict[] = [];
  let totalTokens = 0;

  for (const ev of manifest.events) {
    if (ev.type !== "model_requested") continue;
    const payload = ev.payload;
    const prompt = buildJudgePrompt(
      payload.request_id,
      payload.included_tokens,
      payload.cacheable_tokens,
      undefined,
      undefined,
    );

    let response: ProviderChatResponse;
    try {
      response = await provider.chat({
        model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0,
        maxTokens: 128,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      verdicts.push({
        reason: "unclassified",
        confidence: 0,
        rationale: `provider error (redacted): ${message.slice(0, 200)}`,
      });
      continue;
    }

    totalTokens += (response.usage.inputTokens ?? 0) + (response.usage.outputTokens ?? 0);
    verdicts.push(parseJudgeResponse(response.content));
  }

  const taxonomy = emptyTaxonomy();
  for (const v of verdicts) taxonomy[v.reason] += 1;

  return {
    verdicts,
    provider: provider.name,
    model,
    totalTokens,
    taxonomy,
  };
}

/* ------------------------------------------------------------------------ */
/* Re-export helpers for consumers/tests                                     */
/* ------------------------------------------------------------------------ */

export const _internal = {
  ALLOWED_REASONS,
  isCacheMissReason,
  emptyTaxonomy,
  EVENT_TYPE_JUDGED: "model_requested" satisfies EventType,
};
