/*
 * index.ts — barrel export for the FlowProbe Hermes adapter.
 *
 * Public surface:
 *   - HermesBridge: subprocess lifecycle + JSONL sink
 *   - normalizeObserverLine: Python dict → FlowProbe event
 *   - HOOK_TO_EVENT_TYPE / HOOK_NAMES: hook-to-event contract
 *   - mapHermesContext: tier → ContextSegments
 *   - HermesSource: source enum (FlowProbe + "profile")
 *
 * Anything not re-exported here is considered adapter-private (CLI,
 * internal helpers, etc.).
 */

export {
  HOOK_NAMES,
  HOOK_TO_EVENT_TYPE,
  isHookName,
  normalizeObserverLine,
  normalizeRunStarted,
  normalizeContextDiscovered,
  normalizeContextTransformed,
  normalizeModelRequested,
  normalizeModelCompleted,
  normalizeToolPlanned,
  normalizeToolStarted,
  normalizeToolCompleted,
  normalizeStateChanged,
  normalizeMemoryRead,
  normalizeMemoryWritten,
  normalizeActionCommitted,
  normalizeActionRecovered,
  normalizeRunFinished,
} from "./event_normalizer.ts";
export type { HookName, HermesObserverLine, NormalizeOutcome, NormalizedResult, NormalizeError } from "./event_normalizer.ts";

export { mapHermesContext } from "./context_mapper.ts";
export type { HermesSource, HermesLayer, HermesLayers } from "./context_mapper.ts";

export { HermesBridge } from "./bridge.ts";
export type { HermesBridgeConfig, BridgeStats, BridgeError } from "./bridge.ts";
