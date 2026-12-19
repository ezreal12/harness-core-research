# FlowProbe Integration Hook Matrix — 5 Harnesses

> Goal: For each harness, identify the **canonical** read-only integration point and rate it. Findings below are grounded in actual code/docs (Pi `extensions.md`, Hermes `langfuse/plugin.yaml` + `conversation_loop.py`, OpenCode v1.18.25 SDK docs, Cursor `@cursor/sdk`, Codex `@openai/codex-sdk` + Codex hooks docs).

---

## 1. Harness-by-harness findings

### Pi (`@earendil-works/pi-coding-agent` v0.84.2)
- **Plugin system**: First-class. TypeScript extensions loaded from `~/.pi/agent/extensions/*.ts` (global), `.pi/extensions/*.ts` (project), or via `settings.json` packages array. CLI flag `pi -e ./path.ts` for ad-hoc. Loaded via `jiti` — no build step.
- **Event bus**: Rich lifecycle event set on `ExtensionAPI.on(event, handler)`:
  - **Provider-level (critical for FlowProbe)**: `before_provider_request` (full provider payload, return-replaceable), `before_provider_headers` (mutable headers), `after_provider_response` (status + headers, before stream consumed).
  - **Model**: `turn_start`/`turn_end`, `message_start`/`message_update`/`message_end`, `context` (pre-LLM messages, deep-copy mutable), `model_select`.
  - **Tool**: `tool_execution_start`/`_update`/`_end`, `tool_call` (blockable), `tool_result` (mutable result).
  - **Session**: `session_start`, `session_shutdown`, `session_compact*`, `session_before_switch`/`_fork`.
  - **Input**: `input` (raw, pre-skill-expansion, transformable/handleable).
  - **System**: `before_agent_start` (sees structured `systemPromptOptions` — exact inputs Pi uses to build prompt).
- **HTTP transport**: Uses `undici` directly (per `package.json`). No middleware layer between extension and HTTP — but `before_provider_request` fires *after* the payload is built and *before* the request is sent, so this is the canonical interception point. Replacement is possible.
- **RPC mode**: `dist/bundle/rpc-entry.js` — extensions also load in RPC headless mode (`ctx.mode === "rpc"`), making observation viable without TUI.
- **Companion package**: `@earendil-works/pi-telemetry` — explicit "vendor-neutral telemetry contracts" package; Pi is *designed* for this use case.
- **Type**: **PLUGIN_API** (canonical). Secondary **SOURCE_PATCH** is possible (full monorepo is here).

### Hermes (`NousResearch/hermes-agent`)
- **Plugin system**: Python plugins loaded from `plugins/*/` with a `plugin.yaml` manifest declaring `hooks:` list. Hermes ships ~20 first-party plugins (langfuse is one) — the *official* observation pattern is "write a plugin that subscribes to hooks".
- **Event bus** (`ctx.register_hook(name, handler)`):
  - `pre_api_request` / `post_api_request` / `api_request_error` — full request/response bodies for the LLM call.
  - `pre_llm_call` / `post_llm_call` — turn-level LLM call with `api_request_id`, `turn_id`.
  - `pre_tool_call` / `post_tool_call` — tool execution.
  - `on_session_finalize` / `on_session_end`, `subagent_start` / `subagent_stop`.
  - Plugin can also call `ctx.llm.complete()` — host-owned credentials, audit trail in `agent.log`.
- **Surface area**: Both a Python library (`agent/`) and a CLI / desktop app / gateway. Plugins work everywhere because they live at the agent-core layer, not the UI.
- **Audit log**: Built-in `agent.log` already records plugin LLM calls with `plugin_id`, `purpose`, `usage`. This is a **free** `ENVIRONMENT_TAP` bonus.
- **Type**: **PLUGIN_API** (canonical — there's literally a `plugins/observability/langfuse/` to copy). Secondary **ENVIRONMENT_TAP** (read `agent.log`).

### OpenCode (`opencode-ai` v1.18.25, npm-distributed native binary)
- **Plugin system**: Plugins via `.opencode/plugins/` (auto-loaded) or via `plugins:` in `opencode.json(c)`. NPM or local paths. TypeScript, imports from `@opencode-ai/plugin`. SDK + plugin package separate (`@opencode-ai/sdk`, `@opencode-ai/plugin`).
- **Plugin hooks** (`ctx.session.hook(name, fn)` or returned hooks object):
  - `tool.execute.before` / `tool.execute.after`.
  - **Native HTTP** (critical): `http.request` (mutate headers), `http.response` (replace Response entirely — bodies are one-shot streams so plugin must clone/replace). This is direct **PLUGIN_API** access to the underlying fetch.
  - Compaction: `experimental.session.compacting` (inject `output.context` or replace `output.prompt`).
  - Events (separate stream, not hook): `session.created`, `session.compacted`, `session.idle`, `session.error`, `session.status`, `session.updated`, `file.edited`, `command.executed`, `shell.env`, `server.connected`, `tool.execute.*`.
- **Programmatic surface** (alternative): `@opencode-ai/sdk` exposes `OpenCode.create()` (in-process, no HTTP hop) plus `event.subscribe()` SSE stream over the `localhost:4096` server, AND `@opencode-ai/client` can connect to a running `opencode` instance. All session events stream as SSE.
- **HTTP provider abstraction**: Yes — `provider` config block with `options.baseURL`, `options.headers`, `options.apiKey` supports `{env:VAR}` substitution. Custom provider npm packages (`@ai-sdk/openai-compatible`, `@ai-sdk/openai`, etc.) — FlowProbe could ship an `ai-sdk`-compatible provider that wraps+forwards, achieving **DIRECT_INTERCEPT** at the provider layer. Or use a config-level `baseURL` pointing to a local proxy.
- **Binary nature**: Ships only `bin/opencode.exe`. **SOURCE_PATCH** not viable on the npm tarball itself (no source map), but plugins give full coverage.
- **Type**: **PLUGIN_API** (canonical — `http.request`/`http.response` hooks are explicitly there for this). Secondary **ENVIRONMENT_TAP** (SSE on localhost:4096) + **DIRECT_INTERCEPT** (baseURL MITM).

### Cursor (proprietary CLI + `@cursor/sdk`)
- **SDK exists**: `@cursor/sdk` (TypeScript) — wraps the same agent runtime that powers the desktop IDE, CLI, and web. Used to launch `agent` programmatically OR spawn cloud agents.
- **Hooks**: `.cursor/hooks.json` (project) / `~/.cursor/hooks.json` (user), **file-based only**. Same names as Claude Code's hook schema: `beforeShellExecution`, `preToolUse`, etc.
- **CLI**: `agent` binary. Supports `--api-key $CURSOR_API_KEY`, `--auth-token`, `-e` endpoint override.
- **ACP (Agent Client Protocol)**: `agent acp` runs Cursor over **stdio JSON-RPC 2.0** (newline-delimited). Methods: `initialize`, `authenticate`, `session/new`, `session/prompt`, `session/cancel`; notifications: `session/update` (streaming content), `session/request_permission`. Cursor also sends extension notifications: `cursor/ask_question`, `cursor/create_plan`, `cursor/update_todos`, `cursor/task`, `cursor/generate_image`.
  - **Implication**: Spawning `agent acp` and acting as the JSON-RPC *server* (or MITM the stdio stream) gives a complete read-out of every message and tool call. This is the strongest proprietary-harness hook we've seen.
- **Models**: Goes through Cursor Router (`api2.cursor.sh`) — *no* raw model endpoint documented. So **DIRECT_INTERCEPT** must go through Cursor's own backend, not via per-model provider URL.
- **Type**: **ENVIRONMENT_TAP** (`agent acp` stdio MITM, `.cursor/hooks.json` observers). The SDK is a *controller*, not an observer — FlowProbe would drive Cursor from outside, not observe it from inside.

### Codex (`@openai/codex` + `@openai/codex-sdk`)
- **Hooks (official)**: `codex/hooks` framework, events: `PreToolUse`, `PostToolUse`, `PreCompact`, `PostCompact`, `UserPromptSubmit`, `PermissionRequest`, `SubagentStart`, `SubagentStop`, `SessionStart`, `SessionEnd`, `Stop`. Discovered via `hooks.json` or `[hooks]` tables in `config.toml` next to active config layers. Can be **command hooks** (stdin JSON, stdout JSON) or **plugin-bundled**. Trust-gated; non-managed hooks require user review.
- **OpenTelemetry built-in**: `[otel]` block in config — `exporter = "otlp-http" | "otlp-grpc" | "none"`. Emits event types: `codex.conversation_starts`, `codex.api_request`, `codex.sse_event`, `codex.websocket_request`, `codex.websocket_event`, `codex.user_prompt`, `codex.tool_decision`, `codex.tool_result`. Plus metrics: `codex.api_request`, `codex.sse_event.duration_ms`, `codex.tool.call`, `hooks.run`. **This is a first-class, opt-in observability surface** — `exporter = "none"` keeps events locally.
- **CLI/Spawn**: `@openai/codex-sdk` spawns the `codex` CLI, exchanges **JSONL events over stdin/stdout**. `runStreamed()` returns async-iterable events: `item.completed`, `turn.completed`, etc.
- **Config-layer split**: Some keys (provider/auth/telemetry/notify) are *user-only* — project `.codex/config.toml` cannot redirect credentials, alter host-owned metadata, or select config profiles. Codex prints a warning if you try. This means **DIRECT_INTERCEPT** via `--config openai_base_url=...` *is allowed at user level* but not at project level.
- **Type**: **PLUGIN_API** (hooks framework — canonical). **ENVIRONMENT_TAP** (OTel logs, JSONL stdio, `~/.codex/sessions/` transcripts). **DIRECT_INTERCEPT** (baseURL override at user config layer only).

---

## 2. Integration hook matrix

| Harness | Hook Type | Effort (1–5) | Reliability (1–5) | Coverage | RE Risk | Notes |
|---|---|---|---|---|---|---|
| **Pi** | PLUGIN_API (`before_provider_request`, `after_provider_response`, `tool_call`, `tool_result`, `message_*`, `context`) | 1 | 5 | ~95% — sees all LLM calls + tools + system-prompt composition + headers + payload | 0 | Built-in telemetry package exists; canonical, stable, documented. **Best hook today.** |
| **Hermes** | PLUGIN_API (`register_hook` w/ `pre_api_request`, `post_api_request`, `pre_llm_call`, `post_llm_call`, `pre_tool_call`, `post_tool_call`) | 1 | 5 | ~95% | 0 | Reference impl: `plugins/observability/langfuse/`. `agent.log` audit trail is a free ENV_TAP bonus. |
| **OpenCode** | PLUGIN_API (`http.request`, `http.response` mutate-in-place; `tool.execute.*`; SSE `event.subscribe()`) | 2 | 4 | ~90% — needs both plugin hooks AND SSE stream because some events are stream-only, not hooks | 1 | Binary distribution; plugin must be TS, shipped as a config dir or npm package. `http.request` lets us clone headers. Coverage drops on internal SDK abstractions (cached model resolutions). |
| **Codex** | PLUGIN_API (`PreToolUse`/`PostToolUse`/`UserPromptSubmit`/etc. via `hooks.json`) **+** OTel log export (`[otel]` block) **+** JSONL stdio of spawned CLI | 2 | 4 | ~85% — hooks miss SSE stream events; OTel captures stream/API but events are coarse; transcript files give full session replay | 1 | Three complementary surfaces. OTel needs an OTLP collector; hooks need trust approval; stdio needs own spawn. |
| **Cursor** | ENVIRONMENT_TAP via **ACP stdio JSON-RPC MITM** (`agent acp` over stdio) **+** `.cursor/hooks.json` (file-based, named like Claude Code) | 3 | 3 | ~80% — ACP gives streaming + permission requests; hooks file is project/user layered. SDK exists but is a *controller*, not observer. | 3 | Proprietary; protocol may drift. **No documented raw model endpoint** — must go through Cursor's backend. Hooks file is read-only-ish for an observer (must declare handlers). |

Scale: 1 = trivial (drop in one file, done). 5 = major engineering. Reliability: 5 = official stable surface. Coverage = rough % of harness behavior observable. RE Risk: 0 = docs are public; 3 = undocumented protocol.

---

## 3. Verdict

**Easiest + deepest: Pi** — its `before_provider_request` / `after_provider_response` hook pair gives FlowProbe the verbatim provider payload (replacing `context` and `before_provider_request` payload rewrites together cover everything the LLM sees) plus `tool_call` / `tool_result` covers the tool half. `@earendil-works/pi-telemetry` exists explicitly for this purpose, the schema is TypeBox-typed, and the extension loader is hot-reloadable. Hermes is a close second because of the `langfuse` reference plugin — same shape, different language.

**Hardest: Cursor** — no source, no documented raw model endpoint, hooks are file-based policy artifacts (good for gating, awkward for observation), and the only programmatic handle is the `agent acp` JSON-RPC stream which is well-documented but proprietary and may change. MITM-ing stdio is straightforward but feels like a workaround rather than an integration.

**Most underrated: OpenCode** — its `http.request` / `http.response` plugin hooks give us direct intercept at the fetch layer with body-replacement semantics, *and* the SSE `event.subscribe()` over `localhost:4096` gives us the rest as a passive stream. Two complementary surfaces, both officially supported, both documented. The binary nature is the only friction (we ship a plugin, not a patch).

**Most mature for telemetry specifically: Codex** — OpenAI shipped an OTel exporter as a first-class config block (`[otel]`) emitting `codex.api_request`, `codex.tool_result`, `codex.sse_event`, plus 10+ metrics, *plus* a hooks framework with Claude-Code-style event names. Three surfaces stacked — observer coverage comes from combining them.