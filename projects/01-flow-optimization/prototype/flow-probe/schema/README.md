# flowprobe-schema

JSON Schema (single source of truth) plus an Ajv-backed validator and
TypeScript types for the **FlowProbe 14-event session envelope**.

## What it is

This package is the schema layer for the FlowPrototype prototype. It defines
the wire shape that every adapter (Pi, Hermes, OpenCode, Cursor, Codex) and
the replay / eval infrastructure MUST agree on. The schema is structural
only — privacy enforcement is the exporter's responsibility (out of scope).

## Files

| File | Purpose |
|---|---|
| `flowprobe.schema.json` | JSON Schema 2020-12. Single source of truth. Byte-identical copy of `references/round-1/manifest.schema.json` plus the canonical `$id`. |
| `src/types.ts` | Hand-written TypeScript mirror of the schema. 14-event discriminated union, `Manifest`, `ContextSegment`, `SpanRef`, `TrajectoryStep`, all payload types, all enum types. |
| `src/validator.ts` | Ajv 2020-12 wrapper. Registers `date-time`, `uri`, `uuid` formats manually (ajv-formats is not installed). Exports `validateManifest`, the pre-compiled `validator`, and the `registerCustomFormats` helper. |
| `tests/validator.test.ts` | Node built-in test runner (`node:test` + `node:assert`). 14-event coverage + structural / sensitivity / enum / format assertions. |

## Install / use

The schema package is an npm workspace (`flowprobe-schema`). It depends only
on the root-hoisted `ajv@^8.20.0`. No additional packages are required.

```ts
import { validateManifest, validator } from "flowprobe-schema";
// or, within the monorepo:
import { validateManifest } from "./src/validator.js";

const result = validateManifest(JSON.parse(jsonl));
if (!result.valid) {
  for (const err of result.errors) {
    console.error(err.instancePath, err.keyword, err.message, err.params);
  }
  throw new Error("manifest failed schema validation");
}
const manifest = result.data;
```

`validator` is the pre-compiled `Ajv.ValidateFunction<Manifest>` — import it
in hot paths (writing JSONL, replay) to avoid the per-process compile cost.
`validateManifest` is a convenience wrapper that returns a discriminated
result `{ valid: true, data: Manifest } | { valid: false, errors: AjvError[] }`.

## The 14 events

The `events` array is a discriminated union on `type`:

1. `run_started` — session header (`task_id`, hashed `user_input`, recipe, harness config, `pii_policy`)
2. `context_discovered` — candidate segment inventory (`source`, `count`, `candidate_tokens`, `segment_ids`)
3. `context_transformed` — one transform step applied to a segment (`applied_transforms`)
4. `model_requested` — final prompt manifest (`request_id`, `messages_count`, `tools_count`, `included_tokens`, `cacheable_tokens`, `pii_policy`)
5. `model_completed` — provider response (`usage`, `finish_reason`, optional `compaction_marker`)
6. `tool_planned` — tool call decision (`tool_call_id`, `risk_class`, redacted args, optional `policy_decision`)
7. `tool_started` — tool execution begins (`started_at_ns`)
8. `tool_completed` — tool result (`status`, redacted result, `latency_ms`)
9. `state_changed` — harness-state mutation (`key`, `before/after_hash`, `scope`)
10. `memory_read` — memory retriever hit (`memory_id`, `kind`, `result_segment_ids`, `cache_hit`)
11. `memory_written` — memory upsert (`content_redacted`, `confidence`, `allowed_scope`)
12. `action_committed` — effect-ledger record (`action_id`, `kind`, hash precondition/postcondition, `approval`)
13. `action_recovered` — recovery outcome (`recovery_kind`, `outcome`)
14. `run_finished` — terminal summary (`status`, `total_usage`, `total_cost_usd`)

## Privacy policy

Per the parent `PROJECT_STRATEGY.md` and `README.md` §기록 원칙, the manifest
records **only what the harness permits out of disk**. Each payload that may
carry raw content also carries a `pii_policy`:

- `local-only` — raw bytes stay on local disk; never exported.
- `hash-only` — only `sha256` hashes may be exported.
- `aggregate-only` — only counters, sums, histograms; identities stay local.
- `unrestricted` — may be exported in full. Non-PII fields default here.

> **This schema is structural.** It does not block raw text under
> `pii_policy: "local-only"`; the JSON shape allows arbitrary inner
> properties on `environment`, `payload.otel_attrs`, etc. Runtime scrubbing
> is the exporter's job and lives in the next-package signed envelope
> (project 02 / `common/pii_scrubber`). A `TODO` in
> `tests/validator.test.ts` flags this.

## Tests

```powershell
# Schema JSON validity:
Get-Content flowprobe.schema.json | ConvertFrom-Json | Out-Null
Write-Output "JSON valid"

# Typecheck:
npx tsc --noEmit -p .

# Run tests (after TypeScript / tsx are installed via the offline cache):
node --import tsx --test tests/validator.test.ts
```

The test file uses only Node built-ins (`node:test`, `node:assert/strict`) so
no third-party test framework is required.

## Caveats

- `ContextSegment` is referenced from the schema's `$defs` but not from any
  event payload (segments flow via `segment_ids[]` strings). When you need
  to validate a standalone `ContextSegment`, compile the sub-schema directly
  via `ajv.getSchema(<manifestUrl>#/$defs/ContextSegment)` — see the
  `ContextSegment.sensitivity rejects 'TOP_SECRET'` test for the pattern.
- The schema uses `additionalProperties: false` on most objects. Tools that
  want to attach vendor extras must put them inside `payload.otel_attrs` or
  the explicit `environment` extension point.
- `recipe.commit` is a 40-char SHA-1 hex. `session_id` matches ULID or
  UUIDv7; the schema pattern enforces both forms.
