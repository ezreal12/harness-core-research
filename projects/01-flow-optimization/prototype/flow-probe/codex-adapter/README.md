# flowprobe-codex-adapter

Read-only subprocess wrapper around the OpenAI Codex CLI. Translates
Codex's `--json` event stream into FlowProbe's 14-event JSONL manifest.

> **Status:** v0.1 prototype. Adheres to `references/round-1/01-manifest-schema-v1.md`.

## What it is

```text
┌────────────────────┐   stdout (JSONL)   ┌────────────────────┐
│  codex exec --json │ ─────────────────▶ │   CodexWrapper     │
└────────────────────┘                    │  (this package)    │
                                          └──────────┬─────────┘
                                                     │
                                          ┌──────────▼─────────┐
                                          │   event_normalizer │
                                          └──────────┬─────────┘
                                                     │
                                          ┌──────────▼─────────┐
                                          │   JsonlWriter      │ ─▶ <runs>/codex/<session>.jsonl
                                          └────────────────────┘
```

`flowprobe-codex-adapter` is **not** an in-process attach — it spawns
the Codex CLI as a subprocess, parses its `--json` event stream, and writes
a deterministic JSONL manifest compatible with the FlowProbe replay engine
and eval runner. The Codex CLI is the user's responsibility (install
yourself; this package never invokes `npm install` for it).

## Install

The adapter is one of the FlowProbe workspace packages. From the
prototype root (`01-flow-optimization/`):

```powershell
npm install              # installs all workspaces including this one
```

To use the CLI outside the workspace, link it after `npm install`:

```powershell
npm run -w flowprobe-codex-adapter build
npm install -g flowprobe-codex-adapter
```

The Codex CLI itself is a separate dependency. Install it from
<https://github.com/openai/codex> and make sure `codex` is on `$PATH`
(or pass `--codex-bin <absolute-path>`).

## Usage (CLI)

```powershell
# 1. Run Codex and capture the manifest.
flow-probe-codex `
  --codex-bin codex `
  --prompt "fix the bug in foo.py" `
  --runs-dir ./runs `
  --session-id rw-1-foo

# 2. Inspect the manifest.
Get-Content ./runs/codex/rw-1-foo.jsonl | ForEach-Object { $_ | ConvertFrom-Json }

# 3. Hand to the eval runner (sibling package).
node --import tsx ../eval-runner/src/cli.ts validate ./runs/codex/rw-1-foo.jsonl
```

### CLI flags

| Flag | Required | Description |
|---|---|---|
| `--codex-bin <path>` | yes | path to the Codex CLI (e.g. `codex` or absolute) |
| `--prompt <text>`    | yes | forwarded as `--prompt` to Codex |
| `--runs-dir <dir>`   | yes | output directory (writes `<runs-dir>/codex/<session>.jsonl`) |
| `--session-id <id>`  | no  | default: random UUID |
| `--cwd <dir>`        | no  | Codex working directory (default: cwd) |
| `-- <args...>`       | no  | extra args appended after `--prompt` |
| `-h, --help`         | no  | show help and exit |

### Exit codes

| Code | Meaning |
|------|---------|
| 0 | success — JSONL written, `run_finished.status = success` |
| 2 | bad CLI arguments |
| 3 | Codex subprocess failed (`run_finished.status = error`) |
| 4 | Codex subprocess exited without `thread.completed` (`run_finished.status = timeout`) |
| 5 | Codex subprocess aborted (cancel / signal) |

## Usage (programmatic)

```ts
import { CodexWrapper } from "flowprobe-codex-adapter";

const wrapper = new CodexWrapper("codex", {
  runsDir: "./runs",
  sessionId: "rw-1-foo",
  prompt: "fix the bug in foo.py",
});

const summary = await wrapper.run();
console.log(summary.status, summary.eventCount, summary.jsonlPath);

// Cancel mid-run (e.g. on a timeout).
setTimeout(() => void wrapper.cancel(), 30_000);
```

`run()` returns `CodexWrapperSummary` with:

- `status: "success" | "error" | "timeout" | "aborted"`
- `exitCode: number | null`
- `signal: NodeJS.Signals | null`
- `finished: RunFinishedPayload` (the `payload` of the final `run_finished` event)
- `jsonlPath: string` (absolute path of the written JSONL)
- `eventCount: number`
- `durationMs: number`

## The 14-event mapping

Codex's `--json` event stream is a series of typed JSON objects. Each
maps to one or more FlowProbe events per §4 of
`01-manifest-schema-v1.md`:

| Codex event                 | FlowProbe event(s)                                                     |
|----------------------------|------------------------------------------------------------------------|
| `thread.started`            | `run_started`                                                          |
| `turn.started`              | `context_discovered` + `model_requested`                               |
| `item.created` (`message`) | `context_discovered`                                                   |
| `item.created` (`tool_call`) | `tool_planned`                                                        |
| `item.created` (`reasoning`) | `context_discovered` (source=system)                                 |
| `item.completed` (`message`) | `context_discovered` (re-emitted as state-equivalent)                |
| `item.completed` (`tool_result`) | `tool_completed` (+ implicit `tool_started` paired by `call_id`)  |
| `item.completed` (`tool_call`) | (paired by `call_id` with the matching `tool_result`)               |
| `turn.completed`            | `model_completed`                                                      |
| `thread.completed`          | terminal `run_finished` payload (return value, not emitted mid-stream)|
| `error`                     | `state_changed` (session scope)                                        |
| `log`                       | dropped (debug info, not user data)                                    |

`run_finished` itself is emitted by the wrapper as the final line of the
JSONL so every file ends with a terminal event for replay tooling.

## Context-segment mapping

Per §5 of the task brief, Codex items map to `ContextSegment`s with the
following `source` / tier / sensitivity:

| Codex item               | source          | tier | sensitivity   |
|--------------------------|-----------------|------|---------------|
| `message` role=developer | `system`        | 1    | `public`      |
| `message` role=system    | `system`        | 1    | `public`      |
| `message` role=user      | `user`          | 10   | `personal`    |
| `message` role=assistant | `user` (history)| 10   | `personal`    |
| `tool_call`              | `tool_result`   | 8    | `org_internal`|
| `tool_result`            | `tool_result`   | 8    | `org_internal`|
| `reasoning` (plain)      | `system`        | 2    | `personal`    |
| `reasoning` (encrypted)  | `system`        | 2    | `secret`      |

`tier` follows the schema §3 convention (1=system root, 10=volatile tail).
`sensitivity` follows the default rules in §8.

## Files

| File | Purpose |
|---|---|
| `src/types.ts`             | Codex event/item types + narrow FlowProbe event-type mirror |
| `src/context_mapper.ts`    | `mapItem` dispatches Codex items to `ContextSegment`s |
| `src/event_normalizer.ts`  | pure: Codex event → FlowProbe events; runs the full state machine |
| `src/jsonl_writer.ts`      | minimal JSONL sink (avoids a Node 24/Windows bug in `common/ManifestWriter`) |
| `src/wrapper.ts`           | `CodexWrapper` class (subprocess + parser + sink + cancel) |
| `src/cli.ts`               | CLI entry point |
| `src/index.ts`             | barrel re-export |
| `tests/fixtures/mock_codex.mjs` | stand-in Codex CLI that replays canned JSONL |
| `tests/fixtures/codex_shim.cmd` | Windows shim so the wrapper can spawn the mock |
| `tests/fixtures/happy_path.jsonl` | full Codex event sequence for happy-path tests |
| `tests/fixtures/minimal.jsonl` | thread.started + turn.started/completed + thread.completed |
| `tests/fixtures/no_finish.jsonl` | sequence without `thread.completed` (exercises synthesized error) |
| `tests/context_mapper.test.ts`  | 17 cases covering all item types + tier/sensitivity rules |
| `tests/event_normalizer.test.ts`| 15 cases covering every Codex event type + happy path sequence |
| `tests/wrapper.test.ts`    | 8 cases covering spawn → JSONL → cancel → synthesized error |

## Develop

```powershell
# Type-check (no emit).
node --check --experimental-strip-types src\*.ts

# Run all tests (no build needed; Node strips TS types natively).
node --experimental-strip-types --test tests\*.test.ts

# Build (uses the workspace tsconfig).
npm run build
```

## Caveats

- **Subprocess wrapper, not in-process attach.** Codex's `--json` mode is
  the only contract this adapter depends on. The CLI must be installed
  separately.
- **`codexBin` argv.** The wrapper invokes `<codexBin> exec --json --prompt
  <text> <extras>`. If you point `codexBin` at a Windows `.cmd` shim, the
  wrapper auto-sets `shell: true` so Node can find it.
- **No streaming JSONL.** Events are written one-per-line, but the wrapper
  waits for `thread.completed` before closing the file. If you need
  incremental consumption, open the JSONL mid-run (it's appended).
- **Privacy.** `pii_policy` defaults to `hash-only` for item content and
  `local-only` for `user_input`. Override per-segment by extending
  `context_mapper.ts` — the redactor is in `flowprobe-common`.
- **Windows-specific notes.** The bundled `JsonlWriter` exists because
  `flowprobe-common`'s `ManifestWriter` re-reads the file in `close()` to
  compute a sha256, and that pattern fails on Node 24 / Windows (the
  `"a"`-mode handle is not readable there). On macOS / Linux you can
  swap back to `ManifestWriter` without code changes.

## See also

- `references/round-1/01-manifest-schema-v1.md` — the 14-event schema
- `references/round-1/cross-harness-survey.md` — Codex's position in the
  FlowProbe landscape (§3.2 documents Codex's skill support)
- `prototype/flow-probe/eval-runner/` — schema validation, byte-stable
  snapshot comparison, privacy verification
- `prototype/flow-probe/replay-engine/` — counterfactual replay across
  harnesses
