# FlowProbe Cursor Adapter

> Read-only adapter that turns Cursor's **Hooks API** (`.cursor/hooks.json`) into FlowProbe v1 14-event JSONL.

Status: **prototype** (round 1). Implements the 12-hook → 14-event mapping table per
`references/round-1/01-manifest-schema-v1.md` and `references/round-1/cross-harness-survey.md §3.4`.

## Install (two steps)

1. **Copy** `hooks.json.template` from this directory into your project as
   `<workspace>/.cursor/hooks.json`:

   ```bash
   cp hooks.json.template <workspace>/.cursor/hooks.json
   ```

2. **Make `flow-probe-cursor` reachable on `$PATH`**. Either:

   - install globally once you have a built artifact:

     ```bash
     npm run build
     npm link                # exposes dist/cli.js as `flow-probe-cursor`
     ```

   - or run from this directory directly in development using the bundled
     loader so Cursor's pipelined JSON still reaches a fully type-stripped
     CLI:

     ```bash
     FLOWPROBE_RUNS_DIR=/path/to/runs node \
       --experimental-strip-types --no-warnings \
       --loader file:///$PWD/scripts/ts-resolve-loader.mjs \
       src/cli.ts --hook beforeSubmitPrompt < payload.json
     ```

   Cursor's hooks config invokes the command from the **project root**, so the
   global name works in any workspace.

## What it does

For every agent-loop event Cursor surfaces, the adapter:

1. Reads `--hook <name>` (Cursor sets this via `hooks.json`).
2. Reads the JSON payload Cursor pipes in on **stdin**.
3. Translates the payload into one FlowProbe v1 Event envelope.
4. Appends one **canonical-JSON** line to
   `${FLOWPROBE_RUNS_DIR}/cursor/${conversationId-derived-uuid}.jsonl` via
   `flowprobe-common`'s `ManifestWriter`.
5. **Always exits 0** so it never blocks Cursor's flow. Non-fatal conditions
   are logged to **stderr** as JSON lines; the event is dropped.

This is strictly **read-only**. The adapter returns `{}` on stdout (Cursor
ignores that for our purposes) and never sends a `permission: "deny"`
back to Cursor.

## 12-hook → 14-event mapping

Per deliverable §3:

| Cursor hook             | FlowProbe event              | Notes |
|-------------------------|------------------------------|-------|
| `beforeSubmitPrompt`    | `model_requested`            | User prompt becomes the next chat call. `operation="chat"`, `pii_policy="hash-only"`. |
| `preCompact`            | `context_transformed`        | Single `opaque_compaction` transform; `opaque=true`, `vendor="cursor"`. |
| `stop`                  | `run_finished`               | Session-level exit. `status` maps `completed→success`, `error→error`, `aborted→aborted`. |
| `afterFileEdit`         | `tool_completed`             | `tool_name="Write"`, `status="ok"`, `effect_summary` carries `kind=write`. |
| `beforeShellExecution`  | `tool_planned`               | `tool_name="Shell"`, `risk_class="execute"`, `approval_required=true`. |
| `afterShellExecution`   | `tool_completed`             | `latency_ms = Cursor.duration`, result is `sha256:…` of `output`. |
| `beforeMCPExecution`    | `tool_planned`               | `tool_name="${server}:${tool}"`, `risk_class="network_egress"`. |
| `afterMCPExecution`     | `tool_completed`             | `result_redacted` hashes `result_json`. |
| `afterAgentResponse`    | `model_completed`            | `finish_reason="end_turn"`, `output_tokens = tokens(text)`. |
| `afterAgentThought`     | `model_requested`            | `operation="chat"` + `otel_attrs.reasoning=true`. The schema has no `"thinking"` op, so we annotate via OTel attrs. |
| `subagentStart`         | `context_discovered`         | `source="sub_agent_result"`, `count=1`, segment id derived from `subagent_id`. |
| `subagentStop`          | `run_finished`               | Nested run exit. `exit_reason` carries subagent type + status. |

## Context source mapping

`src/context_mapper.ts` translates Cursor-native labels into the FlowProbe
`$defs/Source` enum:

| Cursor label     | FlowProbe source |
|------------------|------------------|
| `AGENTS.md`      | `agents_md`      |
| `codebase`       | `retrieval`      |
| `selection`      | `system`         |
| `toolResult`     | `tool_result`    |
| `chatHistory`    | `user`           |

(Plus default `"skill" → "skill"`, `"memory" → "memory"`, etc.)

## Environment

| Variable             | Required | Default     | Purpose                                  |
|----------------------|----------|-------------|------------------------------------------|
| `FLOWPROBE_RUNS_DIR` | yes      | `runs`      | Where the JSONL sink is rooted.          |

`FLOWPROBE_RUNS_DIR` may be a relative path (resolved against `process.cwd()`)
or absolute. Each session lands at
`${FLOWPROBE_RUNS_DIR}/cursor/${sessionId}.jsonl` where `sessionId` is a
deterministic UUIDv5-shaped identifier derived from Cursor's
`conversation_id`.

## Turn tracking

Each CLI invocation is a **separate Node process**, so we cannot share
in-memory state across events. The prototype hard-codes `turn=0` for every
event; downstream tooling (eval-runner, replay-engine) is expected to
re-derive turn order from `ts_ns`. A future revision may add a small
sidecar `<sessionId>.turn` file if precise turn numbers become required.

## Verification

All TypeScript files must pass `node --check`:

```bash
node --check --experimental-strip-types src/cli.ts
node --check --experimental-strip-types src/event_normalizer.ts
node --check --experimental-strip-types src/hook_types.ts
node --check --experimental-strip-types src/context_mapper.ts
```

Run the test suite via Node's built-in test runner. We use a tiny
loader script (`scripts/ts-resolve-loader.mjs`) that resolves `.js`
imports (the TypeScript NodeNext convention) to their sibling `.ts`
files when those files come from upstream workspaces
(`common/`, `schema/`) that have not yet been built. This makes
end-to-end testing possible without `tsc`:

```bash
npm test                            # 32 tests, no build needed
npm run verify                      # hooks.json.template-only smoke
npm run build && npm run test:built # alternative — full build first
```

The loader exists because Node 24 does not propagate
`--experimental-strip-types` to `.ts` files reached through a custom
ESM `resolve` hook by default. The loader returns
`format: "module-typescript"` so Node applies type-stripping
on every transitively-loaded `.ts` file. It is intentionally tiny —
zero npm dependencies, zero globals — and lives only to make
pre-build smoke tests possible.

## Cursor Hooks API references

- [Hook catalogue](https://cursor.com/docs/hooks)
- [Hook payload schemas (Common input schema, per-hook inputs)](https://cursor.com/docs/hooks#reference)
- [Third-party hook compatibility (Cursor also loads Claude Code hooks)](https://cursor.com/docs/reference/third-party-hooks)
- [Enterprise OpenTelemetry Export](https://cursor.com/docs/enterprise/opentelemetry-export) — server-side, **not used** here
  (FlowProbe is local-only by design, per `references/round-1/01-manifest-schema-v1.md §8`).

## Safety invariants

- **Always exit 0** (cursor-adapter/src/cli.ts line ~?). Any unhandled
  synchronous throw is caught by `main().catch(...)` which logs and
  re-exits 0.
- **Never block** a Cursor action (no `permission: "deny"` is returned).
- **Never persist original prompt text** — all user/model/result content
  is recorded as `sha256:<hex>` or `tokens` length markers only.
- **Concurrent event races** are at most line-interleavings between two
  concurrent node processes writing the same `.jsonl` file; each
  `ManifestWriter.write()` is serialized through a single internal queue
  per handle, but two distinct processes both appending with `open("a")`
  may interleave at the OS level. The eval-runner re-sorts by `ts_ns`
  before snapshotting.
