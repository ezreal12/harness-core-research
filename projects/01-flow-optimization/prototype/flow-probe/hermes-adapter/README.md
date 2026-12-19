# FlowProbe Hermes Adapter

Read-only observation middleware for the [Hermes](https://github.com/NousResearch/hermes-agent) AI harness
(pinned commit `530028c213ae9eed5d7f1a826451e0edf24a11d2`).

The adapter emits FlowProbe's [14-event manifest](../../schema/flowprobe.schema.json) as one JSON line per
event into `${runsDir}/hermes/${sessionId}.jsonl`. It does not modify Hermes, does not install any new
hooks into `invoke_hook`, and does not monkey-patch the harness. The harness remains the single source
of truth for hook ordering and payload contents.

## Architecture

Hermes is a Python harness with a native observer pattern. Node 24 is the only available interpreter in
this environment, so the adapter is split into two cooperating layers:

```
                                python observer.py | node flowprobe-hermes-bridge
                                �────────────────────┐         ┌────────────────────────┐
                                │ Layer 1: Python    │  stdout │ Layer 2: TS Bridge     │
Hermes  ─── invoke_hook ───►    │ observer.py        │ ──────► │ src/bridge.ts          │
   (in-process Python)          │  (registers via    │   JSON  │  (parses → normalises  │
                                │   register_observer)│   lines │   → PII-scrubs → JSONL)│
                                └────────────────────┘         └────────────────────────┘
                                                                       │
                                                                       ▼
                                                  ${runsDir}/hermes/${sessionId}.jsonl
                                                                       │
                                                                       ▼
                                                       common/manifest_writer.ts (Windows-safe local copy)
```

- **Layer 1** — `python/observer.py` (97 lines): imports `hermes_agent.hooks.register_observer`,
  registers one callback per of the 14 hook names, and writes a single JSON line per call to stdout
  (flushed after every line). No buffering.
- **Layer 2** — `src/bridge.ts` (subprocess wrapper) + `src/event_normalizer.ts` (Python dict →
  FlowProbe event envelope) + `src/context_mapper.ts` (Hermes tier → ContextSegment) +
  `src/manifest_writer.ts` + `src/pii_scrubber.ts` (Windows-safe local copies of common helpers;
  see "Why a local copy?" below) + `src/cli.ts` (entry point).

### Why a local copy of common's manifest_writer / pii_scrubber?

The upstream `common/src/manifest_writer.ts` opens the JSONL file in append-only mode and then reads
it back during `close()` to compute a closing `sha256` digest. On Linux that is fine; on Windows,
mode `"a"` forbids reads and `close()` fails with `EBADF`. The hermes adapter scope does not permit
editing `common`, so we ship local copies that open with `"a+"` (append + read) and accumulate
content in memory for the digest. Behaviour and JSON output are byte-identical to the common
package at the 2026-08-26 commit.

The TS bridge additionally needs `event_normalizer.ts` to import `ulid()` from
`common/src/hash.ts`. That file has no internal `.js` imports and resolves cleanly through the
`scripts/ts_resolve_hook.mjs` loader registered via `scripts/register_loader.mjs`.

## Installation

```bash
# User side
pip install hermes-agent            # the harness under observation
# (one-time) npm install in this workspace
```

The adapter itself has no npm dependencies beyond `ajv` (already declared at the workspace root).

## Invocation

There are two equivalent entry points:

### A. Pipe the observer directly into the bridge

```bash
python -m hermes_agent.run --task "<task>" \
    | python prototype/flow-probe/hermes-adapter/python/observer.py \
    | node prototype/flow-probe/hermes-adapter/dist/cli.js \
        --observer prototype/flow-probe/hermes-adapter/python/observer.py \
        --runs-dir ./runs
```

### B. Spawn the observer from the bridge (default)

The bridge spawns `python observer.py` for you:

```bash
node prototype/flow-probe/hermes-adapter/dist/cli.js \
    --observer prototype/flow-probe/hermes-adapter/python/observer.py \
    --runs-dir ./runs
```

Or, with env vars:

```bash
export FLOWPROBE_RUNS_DIR=./runs
node prototype/flow-probe/hermes-adapter/dist/cli.js \
    --observer prototype/flow-probe/hermes-adapter/python/observer.py
```

### CLI options

| flag | env var | default | meaning |
|---|---|---|---|
| `--observer <path>` | — | (required) | Path to `python/observer.py` |
| `--runs-dir <dir>` | `FLOWPROBE_RUNS_DIR` | cwd | Where to write `${dir}/hermes/${sessionId}.jsonl` |
| `--python <path>` | — | `python` | Interpreter that runs the observer |
| `--session-id <id>` | — | random ULID | Override the session id |
| `--harness <name>` | — | `hermes` | Harness label in the JSONL path |
| `--recipe-name <name>` | — | `hermes-agent` | Recipe name on the run_started envelope |
| `--recipe-commit <sha>` | — | `530028c…` | Pinned Hermes commit |
| `-h`, `--help` | — | — | Print help |

## Output

Each JSONL line is a canonical-JSON-encoded FlowProbe event. The file starts with `run_started`, ends
with `run_finished`, and has the other 12 events in between in causal order. Each event carries
`event_id` (ULID), `type` (one of 14), `ts_ns` (ns since epoch), `turn` (0 for session-level events),
and a typed `payload`.

The closing sha256 of the file is printed to the bridge's stdout when the child exits.

## 14-hook → 14-event mapping

| Hermes hook (Python observer) | FlowProbe event type | source site (recon §9) |
|---|---|---|
| `on_run_start` | `run_started` | `conversation_loop.py:1766` (entry of `run_conversation`) |
| `select_context` | `context_discovered` | `conversation_loop.py:2395` (engine `select_context`) |
| `transform_context` | `context_transformed` | `conversation_loop.py:2395`, `:2407`, `:2467` |
| `pre_api_request` | `model_requested` | `conversation_loop.py:2981` (`invoke_hook("pre_api_request")`) |
| `post_api_response` | `model_completed` | `conversation_loop.py:6674` (`invoke_hook("post_api_request")`) |
| `tool_planned` | `tool_planned` | `conversation_loop.py:6916` (post-validation, pre-dispatch) |
| `tool_started` | `tool_started` | `model_tools.py:1384` (pre-dispatch) |
| `tool_completed` | `tool_completed` | `model_tools.py:1136` (canonical post-hook) |
| `state_changed` | `state_changed` | `prompt_caching.build_prompt_cache_plan`; `context_engine` |
| `memory_read` | `memory_read` | `turn_context.py:1244` (`pre_llm_call` + memory prefetch) |
| `memory_written` | `memory_written` | `agent.memory_manager` writes; `system_prompt.py:832` |
| `action_committed` | `action_committed` | `conversation_loop.py:7333` (`_execute_tool_calls`) |
| `action_recovered` | `action_recovered` | `turn_context.py:464`; API failover `:2837`; interrupt `:4331` |
| `on_run_end` | `run_finished` | `conversation_loop.py:8398` (post `finalize_turn`) |

## Read-only attach note

This adapter never edits a Hermes file. The observer imports `hermes_agent.hooks.register_observer`
which is the harness's documented public hook registration API. We add callbacks only; we do not
remove or replace any existing callback, do not wrap `invoke_hook`, and do not mutate the harness
process tree. If `hermes_agent` is uninstalled or `register_observer` is renamed, the observer
exits with a clear error message rather than failing silently.

## Tests

The adapter ships with 39 `node:test` cases under `tests/`:

```bash
npm test            # runs all *.test.ts
npm run syntax-check  # node --check on every src/*.ts
```

The bridge test uses `tests/fixtures/fake_observer.mjs` (a Node script) as a stand-in for the
Python observer because the test environment has no Python interpreter. The fake script emits the
same JSON line shape that `observer.py` produces, so the bridge exercises real parsing and
normalisation paths.

## Layout

```
prototype/flow-probe/hermes-adapter/
├── package.json
├── tsconfig.json
├── python/
│   └── observer.py            # Layer 1 — Python observer (97 lines)
├── scripts/
│   ├── register_loader.mjs    # registers ts_resolve_hook with Node module loader
│   ├── syntax_check.mjs       # syntactic check of every src/*.ts
│   └── ts_resolve_hook.mjs    # remaps .js → .ts for cross-package imports
├── src/
│   ├── bridge.ts              # subprocess lifecycle + JSONL sink
│   ├── cli.ts                 # CLI entry point
│   ├── context_mapper.ts      # Hermes stable/context/volatile → ContextSegments
│   ├── event_normalizer.ts    # Python dict → FlowProbe 14-event envelope
│   ├── index.ts               # barrel re-exports
│   ├── manifest_writer.ts     # Windows-safe JSONL sink (local copy of common)
│   └── pii_scrubber.ts        # PII policy enforcement (local copy of common)
└── tests/
    ├── bridge.test.ts         # spawn fake observer, parse, write JSONL
    ├── context_mapper.test.ts # tier mapping tests
    ├── event_normalizer.test.ts # one test per hook name + envelope contract
    └── fixtures/
        └── fake_observer.mjs  # Node stand-in for python/observer.py
```
