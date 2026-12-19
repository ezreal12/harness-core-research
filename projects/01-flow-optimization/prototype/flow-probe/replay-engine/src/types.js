/*
 * types.ts — public types for the FlowProbe replay engine.
 *
 * The replay engine is harness-neutral: it takes a Manifest produced by
 * any adapter (Pi, Hermes, …), mutates it through `segment_ops`, and
 * re-executes the resulting model_requested events against a mock LLM
 * server to produce a comparable Manifest. This file is the *only*
 * place types shared across modules are defined.
 *
 * Naming convention:
 *   - `ReplayOptions`  : what the caller asks for in a single replay call
 *   - `ReplayResult`   : what the engine returns
 *   - `ReplayComparison`: per-segment diff plus aggregate counters
 *   - `SegmentDiff`    : one row of the diff table
 *   - `VariantLabel`   : a stable, filesystem-safe tag for the run
 */
export {};
//# sourceMappingURL=types.js.map