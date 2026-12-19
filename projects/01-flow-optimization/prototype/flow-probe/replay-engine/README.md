# flowprobe-replay-engine

Counterfactual replay for FlowProbe manifests — drop, replace, or redact one
context segment from a recorded session, then re-execute the modified
manifest against the same mock-LLM harness and produce a comparable
manifest + per-segment diff.

## Why this exists

`OPEN_RESEARCH_OPTIONS.md` Q1 asks whether we can modify one segment of a
manifest and re-run it, producing a comparable manifest. This package is
the prototype implementation: a counterfactual-friendly replay engine
that sits next to the manifest schema, the adapters, the mock LLM server,
and the eval-runner.

Round-1 §5.1 of `references/round-1/04-first-task-suite.md` calls out
**byte-stable replay** as the first eval criterion. Two replays of the
same manifest with the same mock seed MUST produce byte-identical
`cache.segment_hash`, `budget.included_tokens`, and
`effect.model_call_count`. The replay engine is the second half of that
invariant — the first half is the adapters emitting canonical JSON
through `common/canonical_json.ts`.

## Replay model

```
manifest (counterfactual:false)
    │
    ▼
segment_ops.removeSegment / replaceSegment / redactSegment / addSegment
    │
    ▼
manifest' (counterfactual:true, environment.trans/added/removed/redacted ids)
    │
    ▼
Replayer collects model_requested events in manifest'
    │  for each, POST /v1/chat/completions to mock LLM
    ▼
synthetic model_completed events appended
    │
    ▼
ReplayComparison (per-segment diff + aggregate tokens / cost / latency)
    │
    ▼
JSONL written to ${runsDir}/replay/<session>-<variant>.jsonl
```

Key invariants:

- All ops return a **new** `Manifest`; the original is never mutated.
- Event ordering is preserved; removed events are dropped, not reordered.
- Hashes are recomputed via `canonical_json` + sha256 so byte-stable
  replay still holds.
- Every modified manifest carries `environment.counterfactual = true`
  plus `transformed_segment_ids`, `added_segment_ids`,
  `removed_segment_ids`, and `redacted_segment_ids` arrays so eval-runner
  can audit lineage without a separate metadata channel.

## Usage

### As a library

```typescript
import {
  ManifestLoader,
  Replayer,
  redactSegment,
  removeSegment,
  compareManifests,
} from "flowprobe-replay-engine";

const loader = new ManifestLoader();
const manifest = await loader.loadFromFile("./runs/pi/sess-1.jsonl");

const replayer = new Replayer({
  mockServerUrl: "http://127.0.0.1:9999/v1",
  runsDir: "./runs/replay",
});

const result = await replayer.replay(manifest, {
  remove: ["seg-0007"],
  redact: ["seg-0010", "seg-0011"],
  variant: "minimal-context",
});

console.log(result.outputPath);            // .../replay/sess-1-minimal-context.jsonl
console.log(result.comparison.delta_cost_usd);
console.log(result.comparison.segment_jaccard);
```

### From the CLI

```sh
# Remove one segment from a session and re-run.
node src/cli.ts \
  --manifest ./runs/pi/sess-1.jsonl \
  --remove seg-0007 \
  --mock-url http://127.0.0.1:9999/v1 \
  --runs-dir ./runs/replay

# Redact PII before replay (local-only marker).
node src/cli.ts \
  --manifest ./runs/pi/sess-1.jsonl \
  --redact seg-0010 --redact seg-0011 \
  --mock-url http://127.0.0.1:9999/v1 \
  --json

# Replace segment content with a stub.
node src/cli.ts \
  --manifest ./runs/pi/sess-1.jsonl \
  --replace seg-0012="stub content for evaluation" \
  --mock-url http://127.0.0.1:9999/v1
```

The CLI also accepts `--variant` to override the output filename tag.

## Segment-op API

```typescript
removeSegment(manifest: Manifest, segmentId: string, variant?: string): Manifest
replaceSegment(manifest: Manifest, segmentId: string, newContent: string,
               piiPolicy?: PiiPolicy, variant?: string): Manifest
addSegment(manifest: Manifest, segment: ContextSegment, variant?: string): Manifest
redactSegment(manifest: Manifest, segmentId: string, variant?: string): Manifest
applyOps(manifest: Manifest, opts: AppliedOps, variant?: string): Manifest
```

`AppliedOps` is `{ remove: Set<string>; redact: Set<string>; replace: Map<string, string>; add?: ContextSegment[] }`.
The canonical order in `applyOps` is **remove → add → redact → replace**,
so a `remove` + `add` of the same segment_id yields a brand-new
segment, not an empty removal.

## Replayer API

```typescript
new Replayer({
  mockServerUrl: string,   // OpenAI-compatible mock LLM
  runsDir: string,         // where to write ${runsDir}/replay/...
  fetchImpl?: typeof fetch,// tests inject a mock fetch
  now?: () => number,      // deterministic clock
  ulidFn?: () => string,   // deterministic ids
});

replayer.replay(manifest: Manifest, opts?: ReplayOptions): Promise<ReplayResult>
```

`ReplayOptions` and `ReplayResult` are defined in `src/types.ts`.

`ReplayResult.outputPath` is the absolute path of the JSONL file the
replay wrote; eval-runner can read it back with `ManifestLoader` and
re-validate against `flowprobe-schema`.

## Comparator API

```typescript
compareManifests(original: Manifest, replay: Manifest): ReplayComparison
canonicalizeComparison(c: ReplayComparison): string
```

`ReplayComparison` includes:

- per-segment rows (`op`, `original_tokens`, `new_tokens`,
  `delta_tokens`, `original_cache_hit`, `new_cache_hit`,
  `original_cost_usd`, `new_cost_usd`, `delta_cost_usd`),
- aggregate counters (`total_input_tokens_*`, `total_output_tokens_*`,
  `total_cost_usd_*`, `delta_cost_usd`, `latency_p50_ms_*`,
  `latency_p95_ms_*`, `model_calls_*`),
- jaccard similarity on segment_id sets.

## Limitations

Per `references/round-1/01-manifest-schema-v1.md` §7, the schema forbids
inverting **opaque_compaction** segments:

> Replay never tries to invert `opaque: true` segments.

`replaceSegment` falls back to `before_hash: "null"` for opaque segments
and emits a `context_transformed` with `reason: "replay.replace_segment (synthetic)"`.
The comparator records `original_tokens: null` for those rows. eval-runner
treats this as a documented "no original content" case.

Other limitations of this prototype:

- The replay engine does NOT embed real segment content in the manifest
  (privacy contract). Each `model_requested` is replayed with
  `segment:<segment_id>` placeholders; the mock-server is content-agnostic
  and replies from its deterministic queue.
- `replaceSegment` only knows about content for segments that have at
  least one prior `context_transformed` event. For unknown segments it
  emits a synthetic transform record (see the synthetic-reason above).
- `addSegment` only appends a `context_discovered` event; it does NOT
  rewrite surviving `model_requested` events to reference the new id.
  That wiring is a follow-up: a caller wanting the new segment to be
  actually sent to the LLM must also emit a fresh `model_requested`.
- Counterfactual metadata lives under `environment.*` rather than a
  schema-declared top-level field, to keep the round-1 schema unchanged.

## Reference docs

- `../../OPEN_RESEARCH_OPTIONS.md` — Q1 (counterfactual replay).
- `../../../references/round-1/01-manifest-schema-v1.md` §3 (ContextSegment),
  §7 (opaque_compaction).
- `../../../references/round-1/04-first-task-suite.md` §5.1
  (byte-stable replay).
- `../schema/flowprobe.schema.json` — single source of truth for the
  14-event manifest envelope.
- `../common/src/canonical_json.ts`, `../common/src/hash.ts` — RFC 8785 +
  sha256 helpers used by the replay engine to keep hashes deterministic.
- `../mock-server/` — the OpenAI-compatible mock LLM the replay engine
  POSTs to.
- `../eval-runner/` — sibling package that will read the JSONL produced
  here to assert byte-stable replay.

## How eval-runner uses this for byte-stable replay

`04-first-task-suite.md` §5.1 calls out:

> Same seed로 5회 replay 시 manifest의 `cache.segment_hash` 목록,
> `budget.included_tokens`, `effect.model_call_count`가 5회 모두 동일.

eval-runner verifies byte-stable replay end-to-end with this package:

1. Load the original manifest with `ManifestLoader`.
2. Call `Replayer.replay(manifest, { variant: "byte-stable-1" })`
   against a seeded mock LLM, get `result.manifest` + `result.outputPath`.
3. Repeat 5 times with the same seed but different `variant` tags
   (`byte-stable-1` … `byte-stable-5`).
4. Re-load each output JSONL with `ManifestLoader`.
5. Compare each pair with `compareManifests`:
   - `jaccard === 1.0` (no segments added or removed between runs)
   - every row's `delta_tokens === 0` and `delta_cost_usd === 0`
   - `total_input_tokens_original === total_input_tokens_new`
   - `latency_p95_ms_new` identical across all 5 runs
6. Canonicalise each replay's `ReplayComparison` via
   `canonicalizeComparison` and byte-compare the strings.

The replay engine guarantees the deterministic half by:

- Using `canonicalize(...) + "\n"` for every written JSONL line
  (no whitespace, sorted keys, RFC 8785).
- Threading a deterministic `now` and `ulidFn` through `ReplayerConfig`
  so test fixtures can suppress clock drift.
- Marking all synthetic completions with `event_id: "evt-replay-<ulid>"`
  so eval-runner can filter them out before byte-equality comparison.

## Layout

```
replay-engine/
├── package.json
├── tsconfig.json
├── README.md
├── scripts/
│   ├── register_loader.mjs   # node --import hook for .js→.ts resolution
│   ├── ts_resolve_hook.mjs   # the actual ESM loader
│   └── syntax_check.mjs      # CI gate before tests
├── src/
│   ├── types.ts              # public types (ReplayOptions, ReplayComparison, ...)
│   ├── manifest_loader.ts    # JSONL → Manifest + Ajv validation
│   ├── segment_ops.ts        # removeSegment / replaceSegment / addSegment / redactSegment / applyOps
│   ├── comparator.ts         # compareManifests + canonicalizeComparison
│   ├── replayer.ts           # Replayer class — orchestrator
│   ├── cli.ts                # `flow-probe-replay` CLI entry
│   └── index.ts              # barrel
└── tests/
    ├── fixture.ts            # shared Manifest builders
    ├── manifest_loader.test.ts
    ├── segment_ops.test.ts
    ├── comparator.test.ts
    └── replayer.test.ts      # in-process mock-server integration
```

## Running the tests

```sh
# Type-strip + ajv-based tests (Node 24+, no compile step).
node --import ./scripts/register_loader.mjs --experimental-strip-types --test tests/*.test.ts

# Or via the npm script.
npm test

# Syntax check before tests.
npm run syntax-check
```

Tests use `node:test` and `node:assert/strict` only. The `replayer.test.ts`
suite boots the mock-server in-process on an ephemeral port, so no
external infrastructure is required.
