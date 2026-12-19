# `@flowprobe/opencode-adapter`

Read-only adapter for [OpenCode](https://opencode.ai/) (sst/opencode). Watches
OpenCode's plugin hooks, emits the canonical 14-event FlowProbe manifest as
JSONL, and never modifies harness behaviour.

```
prototype/flow-probe/opencode-adapter/
├── package.json          private ESM workspace; "flowprobe-opencode-adapter"
├── tsconfig.json         extends ../../../tsconfig.base.json (strict ES2022)
├── src/
│   ├── plugin.ts         OpenCode plugin default export; wires hooks to emitter
│   ├── event_emitter.ts  OpenCodeEventEmitter: maps 8 hooks → 14-event stream
│   ├── tool_mapper.ts    OpenCode tool {id, name, args} → FlowProbe tool payload
│   ├── context_mapper.ts OpenCode chat.messages / system prompt → ContextSegments
│   ├── types.ts          Local mirror of @opencode-ai/plugin hook shapes
│   ├── index.ts          barrel re-export
│   └── cli.ts            demo loader: node --experimental-strip-types src/cli.ts --demo
└── tests/
    ├── plugin.test.ts        9 tests — invoke each hook handler
    ├── event_emitter.test.ts 8 tests — 8 hook handlers → event types
    ├── tool_mapper.test.ts   16 tests — 4 tool categories + risk_class mapping
    └── context_mapper.test.ts 9 tests — chat.messages → ContextSegments
```

## What the adapter observes

OpenCode exposes a typed plugin system (`@opencode-ai/plugin`). The adapter
attaches via OpenCode's `Hooks` interface and is **strictly read-only** — every
hook handler returns without mutating its `input` or `output` argument. The
emitter is the only side-effect.

### Hook → 14-event mapping

| OpenCode hook                                | Events emitted                            | Mode      |
|----------------------------------------------|-------------------------------------------|-----------|
| `auth`                                       | —                                         | pass-through |
| `chat.message` (first call per session)      | `run_started`                             | observe |
| `chat.message` (every call)                  | `context_discovered`                      | observe |
| `chat.params`                                | `context_transformed` (one per segment) + `model_requested` | observe |
| `chat.headers`                               | —                                         | pass-through |
| `tool.execute.before`                        | `tool_planned`                            | observe |
| `tool.execute.after`                         | `tool_completed`                          | observe |
| `experimental.chat.messages.transform`       | —                                         | pass-through |
| `experimental.chat.system.transform`         | —                                         | pass-through |

The four pass-through hooks are present in the returned hooks object so the
OpenCode plugin contract is satisfied, but they emit no FlowProbe events.

Of the 14 manifest event types, this read-only adapter emits **6**: `run_started`,
`context_discovered`, `context_transformed`, `model_requested`, `tool_planned`,
`tool_completed`. The remaining 8 (`model_completed`, `tool_started`,
`state_changed`, `memory_read`, `memory_written`, `action_committed`,
`action_recovered`, `run_finished`) are emitted by other adapters (Pi, Hermes,
Cursor) where the harness exposes a stronger hook surface.

## Tool risk-class mapping

| OpenCode tool name | FlowProbe `risk_class` | `approval_required` |
|--------------------|------------------------|---------------------|
| `read`             | `read`                 | `false`             |
| `write`            | `write`                | `true`              |
| `bash`             | `execute`              | `true`              |
| `webfetch`         | `network_egress`       | `true`              |
| anything else      | `execute`              | `true`              |

Every `tool_planned` event carries a fresh ULID `tool_call_id` so the matching
`tool_completed` can be reconciled by id even when the harness races multiple
tool calls in one turn.

## Wiring (how OpenCode users install this plugin)

OpenCode loads plugins from two locations:

1. **Local plugin files** dropped into `.opencode/plugins/` (project) or
   `~/.config/opencode/plugins/` (global).
2. **npm packages** listed in `opencode.json` under `plugin: [...]`.

This adapter ships as a single TypeScript file (`src/plugin.ts`) that
exports the default async function OpenCode expects. Users have two install
paths:

### Option A — drop the file into the OpenCode plugin directory

Copy `src/plugin.ts` (or a pre-built `.js` from `dist/`) into:

- project-level: `.opencode/plugins/flowprobe.ts`, **or**
- global: `~/.config/opencode/plugins/flowprobe.ts`

OpenCode picks up the file on next startup. The file must be runnable as an
ES module — `package.json` already has `"type": "module"`.

### Option B — install via npm and reference from `opencode.json`

```jsonc
// opencode.json
{
  "$schema": "https://opencode.ai/config.json",
  "plugin": ["flowprobe-opencode-adapter"]
}
```

OpenCode runs `bun install` at startup and resolves the package from
`~/.cache/opencode/node_modules/`.

### Environment configuration

The adapter reads `FLOWPROBE_RUNS_DIR` from `process.env` (default: `"runs"`).
JSONL files end up at `${FLOWPROBE_RUNS_DIR}/opencode/<session_id>.jsonl`. Each
session is one file, one event per line, canonical-JSON (RFC 8785) so two
adapters observing the same hook payload produce byte-identical output.

```bash
export FLOWPROBE_RUNS_DIR=/var/log/flowprobe/opencode
```

## Demo / smoke test

```bash
cd prototype/flow-probe/opencode-adapter
node --experimental-strip-types src/cli.ts --demo
```

Loads the plugin with a synthetic `OpenCodePluginInput`, fires a representative
sequence of hook payloads (chat.message, chat.params, tool.execute.before,
tool.execute.after, plus the four pass-through hooks), then closes the JSONL
writer and prints the per-session sha256.

Expected output (paths abbreviated):

```
plugin default export loaded; type = object
FlowProbe opencode-adapter demo run
  runs dir        : /tmp/flowprobe-opencode-XXXXXX
  session paths   : { "demo-session": ".../opencode/demo-session.jsonl" }
  close sha256s   : { "demo-session": "sha256:5175..." }
```

## Running the tests

```bash
cd prototype/flow-probe/opencode-adapter
node --experimental-strip-types --test tests/*.test.ts
```

Test counts (42 total):

- `tool_mapper.test.ts` — 16 cases (4 tool categories → risk_class + ULID +
  redaction + completion)
- `context_mapper.test.ts` — 9 cases (chat.messages / system prompt →
  ContextSegments with correct tiers)
- `event_emitter.test.ts` — 8 cases (8 hook handlers → correct event types)
- `plugin.test.ts` — 9 cases (full default export wired into synthetic OpenCode
  context, JSONL files contain the expected events, input/output objects are
  never mutated)

## Read-only contract

The adapter does **not**:

- mutate any `input` or `output` argument passed by OpenCode
- overwrite OpenCode state, env vars, auth, headers, or messages
- intercept the LLM call (no `chat.headers` / `chat.params` rewrites)
- inject new tool definitions (`tool` field of the hooks object is omitted)

It only **observes** by writing JSONL. The plugin's `chat.headers`,
`chat.message`, `chat.params`, `experimental.chat.messages.transform`, and
`experimental.chat.system.transform` handlers either call into the emitter
(to record an event) or return immediately; none of them touch their outputs.

## Implementation notes

- **No npm packages added.** The adapter imports only Node built-ins and the
  workspace-local `@flowprobe/common` (already in the prototype tree). The
  OpenCode SDK's types are mirrored locally in `src/types.ts` so we don't add
  `@opencode-ai/plugin` to the dependency closure.
- **Schema types** are imported from the workspace-local `flowprobe-schema`
  package (`src/types.ts`), type-only via `import type`. The 14-event schema
  (`flowprobe.manifest/v1`) is the single source of truth.
- **ManifestWriter Node 24 compatibility.** The upstream `@flowprobe/common`
  `ManifestWriter.close()` reads back the file via the open file handle
  (`FileHandle.read`), which fails with `EBADF` on Windows + Node 24 because
  the file is opened in append mode (`"a"`). The adapter wraps `close()` in
  `closeManifestWriter()` which computes the sha256 via `fs.readFile` instead,
  and silently absorbs the upstream `EBADF` so the adapter is portable.
- **Multiple sessions.** `OpenCodeEventEmitter` instances are keyed by
  OpenCode's `sessionID`. Concurrent sessions each get their own writer and
  JSONL file.
