# FlowProbe Claude Code Adapter

> Read-only adapter that turns Claude Code CLI's **hooks protocol** (stdin
> JSONL → stdout optional response) into FlowProbe v1 14-event JSONL.

Status: **prototype** (Tier 3.1). Implements the 10-hook → 14-event
mapping per the Claude Code hooks documentation
(https://code.claude.com/docs/en/hooks).

## Install (two steps)

1. **Wire the adapter into Claude Code's hooks config.** Merge this
   package's `settings.json.template` into your Claude Code settings file.
   For **global registration** (every project), edit
   `~/.claude/settings.json`. For **per-project registration**, create
   `<workspace>/.claude/settings.json` and merge.

   ```json
   {
     "hooks": {
       "SessionStart":       [{ "hooks": [{ "type": "command", "command": "flow-probe-claude-code", "timeout": 5000 }] }],
       "UserPromptSubmit":   [{ "hooks": [{ "type": "command", "command": "flow-probe-claude-code", "timeout": 5000 }] }],
       "PreToolUse":         [{ "hooks": [{ "type": "command", "command": "flow-probe-claude-code", "timeout": 10000, "async": true }] }],
       "PostToolUse":        [{ "hooks": [{ "type": "command", "command": "flow-probe-claude-code", "timeout": 10000, "async": true }] }],
       "PostToolUseFailure": [{ "hooks": [{ "type": "command", "command": "flow-probe-claude-code", "timeout": 10000, "async": true }] }],
       "PreCompact":         [{ "hooks": [{ "type": "command", "command": "flow-probe-claude-code", "timeout": 5000 }] }],
       "SessionEnd":         [{ "hooks": [{ "type": "command", "command": "flow-probe-claude-code", "timeout": 5000 }] }],
       "Notification":       [{ "hooks": [{ "type": "command", "command": "flow-probe-claude-code", "timeout": 3000, "async": true }] }],
       "Stop":               [{ "hooks": [{ "type": "command", "command": "flow-probe-claude-code", "timeout": 5000 }] }],
       "SubagentStop":       [{ "hooks": [{ "type": "command", "command": "flow-probe-claude-code", "timeout": 5000 }] }]
     }
   }
   ```

   See `settings.json.template` for the full file.

2. **Make `flow-probe-claude-code` reachable on `$PATH`**. Either:

   - install globally once you have a built artifact:

     ```bash
     npm run build
     npm link                  # exposes dist/cli.js as `flow-probe-claude-code`
     ```

   - or run from this directory directly in development using the bundled
     loader so Claude Code's pipelined JSON still reaches a fully
     type-stripped CLI:

     ```bash
     FLOWPROBE_RUNS_DIR=/path/to/runs \
       node --experimental-strip-types --no-warnings \
            --loader file:///$PWD/scripts/ts-resolve-loader.mjs \
            src/cli.ts < payload.json
     ```

   Claude Code resolves `command` strings via the parent shell's `$PATH`,
   so the global name works from any working directory.

## What it does

For every agent-loop event Claude Code surfaces, the adapter:

1. Reads the JSON payload Claude Code pipes in on **stdin**.
2. Verifies the `hook_event_name` field is one of the 10 supported hooks.
3. Translates the payload into one FlowProbe v1 Event envelope.
4. Appends one **canonical-JSON** line to
   `${FLOWPROBE_RUNS_DIR}/claude-code/<sessionId>.jsonl` via
   `flowprobe-common`'s `ManifestWriter`.
5. **Always exits 0** so it never blocks the agent loop. Non-fatal
   conditions are logged to **stderr** as JSON lines; the event is
   dropped.

This is strictly **read-only**. The adapter never writes a blocking JSON
response (e.g. `decision: "block"` on `PreToolUse`) and never returns
`continue: false` on `UserPromptSubmit`. Claude Code's agent loop is
unaffected by our presence.

## 10-hook → 14-event mapping

Per the claude-code-adapter deliverable spec:

| Claude Code hook       | FlowProbe event         | Notes |
|------------------------|-------------------------|-------|
| `SessionStart`         | `run_started`           | `task_id = session_id`, `recipe.name = "claude-code-cli"`. `source` field becomes the `user_input` hash salt. |
| `UserPromptSubmit`     | `model_requested`       | `operation="chat"`, `pii_policy="hash-only"`. The raw prompt text never reaches disk; only a token estimate is recorded. |
| `PreToolUse`           | `tool_planned`          | `tool_name` from input; `arguments_redacted` hashes the raw `tool_input` JSON. `risk_class` is derived from `tool_name` (`Read`/`Glob`/`Grep` → `read`, `Write`/`Edit` → `write`, `Bash` → `execute`, `mcp__*` → `network_egress`). |
| `PostToolUse`           | `tool_completed`        | `status="ok"`, `result_redacted` hashes the raw `tool_response`. |
| `PostToolUseFailure`   | `action_recovered`      | `recovery_kind="retry"` by default, `"abandon"` when `is_interrupt=true`. `outcome="failed"`. |
| `PreCompact`           | `context_transformed`   | Single `opaque_compaction` transform; `opaque=true`, `vendor="claude-code"`. `rule = "manual-compact"` or `"auto-compact"` from `trigger`. |
| `SessionEnd`           | `run_finished`          | Session-level exit. `status` maps `clear`/`logout`/`prompt_input_exit` → `success`; unknown → `aborted`. |
| `Notification`         | `state_changed`         | `scope="session"`, `key` from `notification_type` (falls back to `"notification"`). |
| `Stop`                 | `run_finished`          | Final assistant turn ended. `status="success"`, `exit_reason="claude-code stop"`. |
| `SubagentStop`         | `run_finished`          | Nested sub-agent loop ended. `exit_reason` carries `subagent_type` + `agent_id`. |

## Context source mapping

`src/context_mapper.ts` translates Claude Code-native context-source
labels into the FlowProbe `$defs/Source` enum:

| Claude Code label   | FlowProbe source    |
|---------------------|---------------------|
| `CLAUDE.md`         | `claude_md`         |
| `user`              | `user`              |
| `assistant`         | `system`            |
| `tool_result`       | `tool_result`       |
| `sub_agent_result`  | `sub_agent_result`  |
| `permission`/`plan` | `system`            |
| `skill`             | `skill`             |
| `memory`            | `memory`            |
| `developer`         | `developer`         |
| `plugin`            | `plugin`            |

(Unknown labels fall back to `"system"` so the adapter never crashes on
an unfamiliar value.)

## Environment

| Variable             | Required | Default | Purpose                              |
|----------------------|----------|---------|-------------------------------------|
| `FLOWPROBE_RUNS_DIR` | yes      | `runs`  | Where the JSONL sink is rooted.     |

`FLOWPROBE_RUNS_DIR` may be a relative path (resolved against
`process.cwd()`) or absolute. Each session lands at
`${FLOWPROBE_RUNS_DIR}/claude-code/<sessionId>.jsonl` where `sessionId`
is Claude Code's `session_id` (passed through unchanged when it matches
the schema's accepted ULID/UUID pattern, otherwise re-hashed to a
schema-shaped UUID).

## Turn tracking

Each CLI invocation is a **separate Node process**, so we cannot share
in-memory state across events. The prototype hard-codes `turn=0` for
every event; downstream tooling (eval-runner, replay-engine) is expected
to re-derive turn order from `ts_ns`. A future revision may add a small
sidecar `<sessionId>.turn` file if precise turn numbers become required.

## Verification

All TypeScript files must pass `node --check`:

```bash
node --check --experimental-strip-types src/cli.ts
node --check --experimental-strip-types src/event_normalizer.ts
node --check --experimental-strip-types src/hook_types.ts
node --check --experimental-strip-types src/context_mapper.ts
```

Run the test suite via Node's built-in test runner. We use a tiny loader
script (`scripts/ts-resolve-loader.mjs`) that resolves `.js` imports (the
TypeScript NodeNext convention) to their sibling `.ts` files when those
files come from upstream workspaces (`common/`, `schema/`) that have not
yet been built. This makes end-to-end testing possible without `tsc`:

```bash
npm test                            # 31 tests, no build needed
npm run build && npm run test:built # alternative — full build first
```

The loader exists because Node 24 does not propagate
`--experimental-strip-types` to `.ts` files reached through a custom ESM
`resolve` hook by default. The loader returns `format: "module-typescript"`
so Node applies type-stripping on every transitively-loaded `.ts` file. It
is intentionally tiny — zero npm dependencies, zero globals — and lives
only to make pre-build smoke tests possible.

## Claude Code hooks references

- [Hook catalogue](https://code.claude.com/docs/en/hooks)
- [Hook payload schema (Common input schema, per-hook inputs)](https://code.claude.com/docs/en/hooks#reference)
- `settings.json` schema for hooks registration is at
  https://code.claude.com/docs/en/settings#hooks

## Safety invariants

- **Always exit 0** (`src/cli.ts` end-of-file). Any unhandled synchronous
  throw is caught by `main().catch(...)` which logs and re-exits 0.
- **Never block** a Claude Code action (no `decision: "block"` /
  `continue: false` is returned).
- **Never persist original prompt text** — all user/model/result content
  is recorded as `sha256:<hex>` or `tokens` length markers only.
- **Local PII scrubber copy** — `src/pii_scrubber.ts` is a deliberate
  per-adapter local copy of the common scrubber, per FlowProbe's
  "no cross-package implementation imports" principle. The semantics are
  identical to `common/src/pii_scrubber.ts`; see the source for the
  closed field set.
- **Concurrent event races** are at most line-interleavings between two
  concurrent node processes writing the same `.jsonl` file; each
  `ManifestWriter.write()` is serialized through a single internal queue
  per handle, but two distinct processes both appending with `open("a")`
  may interleave at the OS level. The eval-runner re-sorts by `ts_ns`
  before snapshotting.

## What's NOT in scope (Tier 3.1)

This package is **mock-tested**; the test suite spawns the CLI as a
separate Node process and feeds it synthetic payloads via stdin. The
following are deliberately out of scope and tracked as follow-ups:

- **Live end-to-end test with `claude.exe`** — requires a real subscription
  + a controlled task recipe. Will be addressed in a follow-up tier
  after this scaffold lands.
- **`PostToolUse` retry semantics** — Claude Code may surface
  intermediate PostToolUse events that the adapter currently treats as
  `status: ok`; in the future we may detect re-runs and emit additional
  `state_changed` events to mark the retry boundary.
- **Sub-agent fan-out tracking** — `SubagentStop` currently maps to a
  flat `run_finished`. When the eval-runner adds span tracking, this
  should become a span-linked event whose `parent_event_id` points at the
  spawning `PreToolUse` (if `tool_name === "Agent"`) or `state_changed`
  event.