# flow-probe-pi-adapter

> **Status:** prototype, round 1. Read-only attach for the Pi coding agent (commit `a1f955e9f47fd3379b44f4aace65ab916c80519a`).
> Emits the FlowProbe 14-event JSONL manifest defined in `references/round-1/01-manifest-schema-v1.md`.

The adapter is a TypeScript class (`FlowProbeExtension`) that implements Pi's
`ExtensionRunner` hook surface. It is registered alongside the user's other
extensions on Pi's `AgentSession` and observes context-composition events
without modifying Pi's state (DECISIONS_v1 D3: read-only attach, no fork, no
in-tree modification).

## Install

```bash
npm install flow-probe-pi
```

Within a FlowProbe workspace (the prototype repo at
`prototype/flow-probe/`), the package is already wired through the root
`package.json` `workspaces` field.

## Wire-up

```typescript
import { FlowProbeExtension } from "flow-probe-pi";
import { getEnv } from "flow-probe-pi/node_modules/flowprobe-common";
// or, in the FlowProbe monorepo:
import { getEnv } from "flowprobe-common";

const env = getEnv();
const probe = new FlowProbeExtension({
  runsDir: env.RUNS_DIR,                                   // FLOWPROBE_RUNS_DIR
  sessionId: "01HZX3R7K0Q3F4W2M8YJBDX5PE",                  // optional; ULID if absent
  harnessVersion: "0.42.1",                                 // optional
  recipe: {
    name: "pi-coding-agent",
    commit: "a1f955e9f47fd3379b44f4aace65ab916c80519a",     // default
    source: "https://github.com/earendil-works/pi/tree/a1f955e9f47fd3379b44f4aace65ab916c80519a",
  },
  userInput: "Add a flowProbeVersion field to the README.", // optional; auto-extracted from messages
  taskId: "task-0001",                                      // optional
});

// Pi's runner accepts any object whose methods match the hook names
// declared in `packages/coding-agent/src/core/extensions/types.ts`.
agent.use(probe); // Pi's actual wiring API
```

## Hook mapping

Pi's actual extension hook names are documented in
`references/round-1/02-pi-recon.md` §8. The adapter implements the
high-level interface listed below; user wiring code (or a thin glue
extension) maps Pi's dispatcher events to these methods.

| Adapter method | Pi recon hook(s) | 14-event type(s) emitted |
|---|---|---|
| `onSessionStart(ctx)` | `session_start` (H2), `before_agent_start` (H1) | `run_started`, `context_discovered` |
| `before_provider_request(payload, ctx)` | `before_provider_request` (H5), `onPayload` (sdk.ts:267) | `model_requested` |
| `before_provider_headers(headers, ctx)` | `before_provider_headers` (H5), `transformHeaders` (sdk.ts:225) | (pass-through; no event) |
| `onContextChange(messages, ctx)` | `transformContext` (H3), `convertToLlm` (H4), `before_agent_start` (H1) | `context_discovered`, `context_transformed` |
| `onToolCall(call, ctx)` | `tool_call` (H9), `tool_execution_start` (H7) | `tool_planned` |
| `onToolResult(result, ctx)` | `tool_result` (H10), `tool_execution_end` (H8) | `tool_completed` |
| `onSessionEnd(ctx)` | `agent_end` (H15), `agent_settled` (H16) | `run_finished` |

Every handler is **pass-through** — it emits an event then returns the
original input unchanged. The adapter cannot fault Pi, even if its
internal state is corrupted.

## Output

One JSONL file per session at
`${runsDir}/pi/${sessionId}.jsonl` (DECISIONS_v1 D4). Lines are produced
via the shared `flowprobe-common` `ManifestWriter` which canonicalises
every line (RFC 8785) so byte-stable replay is possible.

Each line is a JSON object matching the discriminated union in
`flowprobe-schema/src/types.ts` (`Event` type). Use the shared
`flowprobe-schema` validator (Ajv-backed) to confirm conformance.

## Internal layout

```
pi-adapter/
  src/
    extension.ts        — FlowProbeExtension class (the public surface)
    event_emitter.ts    — PiEventEmitter (constructs Event envelopes)
    context_mapper.ts   — Pi AgentContext → FlowProbe ContextSegment[]
    pi_types.ts         — local mirrors of Pi's runtime types
    index.ts            — barrel re-export
  tests/
    extension.test.ts
    event_emitter.test.ts
    context_mapper.test.ts
  package.json
  tsconfig.json
  README.md
```

`context_mapper.ts` produces `ContextSegment[]` with tier mapping per
the recon §6 table: `system root = 1, AGENTS.md = 2, skill = 3,
memory = 4, user = 5, tool_result = 7, volatile = 9`. Sensitivity
defaults: `system → public`, `user / tool_result → personal`,
`memory → secret`.

## Privacy

Every event is run through `flowprobe-common`'s `enforcePolicy()` before
it reaches the JSONL sink. The default `pii_policy` per event type is
defined in `01-manifest-schema-v1.md` §8: `local-only` for `user_input`
and `summary_redacted`, `aggregate-only` for `model_requested`,
`hash-only` for `context_transformed`. Adapter consumers can override
per-segment by setting `pii_policy` on the event envelope.

## Constraints / known gaps

- We do NOT install `@earendil-works/pi-agent-core` or
  `@earendil-works/pi-coding-agent`. The adapter treats `PiAgentContext`,
  `PiAgentMessage`, `PiToolCall`, etc. as structural types defined in
  `src/pi_types.ts`. At the wiring boundary, user code passes its Pi
  instance; the adapter never depends on Pi's types directly.
- `before_provider_request` receives `payload: unknown` because Pi's
  wire shape is provider-dependent (pi-recon §10 Q1). The adapter
  records `messages_count`, `tools_count`, and a `system_prompt_hash`
  but does NOT introspect the payload beyond these top-level counts —
  the byte-stable hash policy is deferred to project 02's exporter.
- The adapter does not emit `model_completed` directly from
  `before_provider_request` — that lifecycle belongs to
  `after_provider_response` (recon §8 H6). Wiring code should call
  `probe.emitModelCompleted(...)` from a separate hook, or use the
  `PiEventEmitter` returned via `probe.emitter()` (not exposed in v1;
  see `event_emitter.ts` for direct usage).
- Compaction (recon §6 / §8 H12/H13/H14) is not yet wired; the hook
  methods accept `ctx.sessionManager` but no events are emitted from
  the compaction pipeline. Round-2 work.

## Tests

```bash
# Type-check (no compile):
node --check --experimental-strip-types src/*.ts tests/*.ts

# After workspace `npm install` + tsc build (the standard flow):
npm install && npm run -ws build
node --test tests/*.test.js

# Direct-run (will fail without tsc — expected):
# Source files use NodeNext `.js` extensions for sibling imports, so
# Node's experimental-strip-types cannot auto-resolve them. The two
# source files that have *only* type-only sibling imports
# (`context_mapper.ts`, `event_emitter.ts`) DO load under
# `--experimental-strip-types`; the rest require tsc output.
node --experimental-strip-types --test tests/context_mapper.test.ts tests/event_emitter.test.ts
```

Tests use `node:test` only. Each emitted event is validated against
`flowprobe-schema/src/validator.ts` (Ajv 2020-12 dialect). Cross-package
imports assume the workspace `npm install` has linked
`flowprobe-common` and `flowprobe-schema` as siblings.

`context_mapper.test.ts` and `event_emitter.test.ts` pass under
`--experimental-strip-types` today (verified: 27 / 27 tests green).
`extension.test.ts` requires the standard `npm run -ws build` flow.

## References

- `references/round-1/01-manifest-schema-v1.md` — 14-event schema
- `references/round-1/02-pi-recon.md` — full Pi recon at the pinned commit
- `references/round-1/DECISIONS_v1.md` — D3 (Pi adapter = npm package)
- `prototype/flow-probe/common/` — `canonical_json`, `hash`, `pii_scrubber`, `ManifestWriter`
- `prototype/flow-probe/schema/` — Ajv validator + TS types
