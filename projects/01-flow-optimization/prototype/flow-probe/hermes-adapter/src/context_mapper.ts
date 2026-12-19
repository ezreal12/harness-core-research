/*
 * context_mapper.ts — Hermes tier mapping → FlowProbe ContextSegments.
 *
 * Per recon §4, Hermes builds its system prompt in three tiers:
 *
 *   tier | source in recon                       | stability
 *   -----+----------------------------------------+------------------
 *     1  | stable  (SOUL.md, tool guidance, ...)   | session-stable
 *     5  | context (AGENTS.md, git snapshot, ...)  | mostly stable
 *     9  | volatile (skills index, MEMORY.md, ...) | per-turn
 *
 * The mapper consumes the raw `select_context` payload (Hermes-stable
 * layer names) and emits one `ContextSegment` per source with the
 * canonical tier, plus a stable `provenance` record and a zero-cost
 * `transforms` array (the segment is already in its rendered form).
 *
 * Hermes also surfaces profile-specific prompts (recon §4 "profile hint"
 * under stable). FlowProbe's `Source` enum does not include "profile"
 * as a literal, so we keep the Hermes source enum (`HermesSource`) for
 * the mapper API and translate it to the canonical `Source` value
 * ("system") at emission time.
 */

import { createHash, randomBytes } from "node:crypto";
import type { ContextSegment, RoleAndPriority, Source } from "../../schema/src/types.ts";

export type HermesSource = Source | "profile";

export interface HermesLayer {
  sources: HermesSource[];
}

export interface HermesLayers {
  stable: HermesLayer | HermesSource[];
  context: HermesLayer | HermesSource[];
  volatile: HermesLayer | HermesSource[];
}

const TIER_STABLE = 1;
const TIER_CONTEXT = 5;
const TIER_VOLATILE = 9;

const SENSITIVITY_BY_SOURCE: Record<HermesSource, ContextSegment["sensitivity"]> = {
  user: "personal",
  system: "system",
  skill: "org_internal",
  agents_md: "org_internal",
  claude_md: "org_internal",
  memory: "personal",
  retrieval: "public",
  tool_result: "public",
  plugin: "org_internal",
  sub_agent_result: "org_internal",
  developer: "secret",
  profile: "personal",
};

const DEFAULT_TRUST: Record<HermesSource, RoleAndPriority["trust"]> = {
  user: "user",
  system: "system",
  skill: "system",
  agents_md: "system",
  claude_md: "system",
  memory: "user",
  retrieval: "untrusted",
  tool_result: "tool",
  plugin: "system",
  sub_agent_result: "untrusted",
  developer: "developer",
  profile: "user",
};

function hashHex(input: string): string {
  return createHash("sha256").update(input).digest("hex");
}

function shortId(source: HermesSource, tier: number, idx: number): string {
  const entropy = randomBytes(4).toString("hex");
  return `seg-${source}-${tier}-${idx}-${entropy}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function normalizeLayer(layer: HermesLayer | HermesSource[]): HermesSource[] {
  if (Array.isArray(layer)) return layer;
  if (layer && Array.isArray(layer.sources)) return layer.sources;
  return [];
}

function toCanonicalSource(s: HermesSource): Source {
  // "profile" is Hermes-specific. Map it to the closest canonical Source;
  // profile hints are part of the rendered system prompt, so "system" is
  // the right canonical bucket.
  if (s === "profile") return "system";
  return s;
}

function buildSegment(
  source: HermesSource,
  tier: number,
  idx: number,
): ContextSegment {
  const canonical = toCanonicalSource(source);
  const label = `hermes/${source}`;
  const contentHash = `sha256:${hashHex(`${canonical}|${tier}|${idx}|${label}`)}`;
  return {
    segment_id: shortId(canonical, tier, idx),
    source: canonical,
    provenance: {
      uri: `hermes://layer/${canonical}/${idx}`,
      content_hash: contentHash,
      acquired_at: nowIso(),
      harness_path: `hermes/${source}`,
    },
    role_and_priority: {
      tier,
      trust: DEFAULT_TRUST[source],
      label,
    },
    sensitivity: SENSITIVITY_BY_SOURCE[source],
    transforms: [
      {
        kind: "passthrough",
        before_hash: contentHash,
        after_hash: contentHash,
        after_tokens: 0,
        reason: `hermes.${canonical}.passthrough`,
        opaque: false,
      },
    ],
    budget: {
      candidate_tokens: 0,
      selected_tokens: 0,
      omitted_tokens: 0,
      tool_schema_tokens: 0,
    },
    pii_policy: "hash-only",
  };
}

/**
 * Map Hermes three-tier context layers to a flat list of FlowProbe
 * ContextSegments, applying the tier rule from recon §4 (stable=1,
 * context=5, volatile=9). Inputs may be either bare arrays of source
 * names or `{ sources: [...] }` layer objects — both shapes are common
 * in recon examples and we accept whichever the observer forwards.
 *
 * Empty layers produce no segments. Order within a layer is preserved;
 * across layers, the order is stable → context → volatile.
 */
export function mapHermesContext(layers: HermesLayers): ContextSegment[] {
  const stable = normalizeLayer(layers.stable);
  const context = normalizeLayer(layers.context);
  const volatile = normalizeLayer(layers.volatile);
  const out: ContextSegment[] = [];
  let counter = 0;

  for (const s of stable) {
    out.push(buildSegment(s, TIER_STABLE, counter++));
  }
  for (const s of context) {
    out.push(buildSegment(s, TIER_CONTEXT, counter++));
  }
  for (const s of volatile) {
    out.push(buildSegment(s, TIER_VOLATILE, counter++));
  }
  return out;
}
