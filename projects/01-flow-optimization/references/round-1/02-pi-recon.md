# Pi Recon — Hook Points for FlowProbe Adapter

- **Pi commit pinned**: `a1f955e9f47fd3379b44f4aace65ab916c80519a`
- **Recon date**: 2026-08-26
- **Goal**: identify where a `FlowProbe` read-only adapter can attach to capture the context-composition flow and emit the 14-event format used by the parent project.
- **Method**: surface-level read of source files via webfetch at the pinned commit. No clone.

---

## §1 Repository structure (relevant files and their roles)

Pi is a TypeScript monorepo. The two packages that matter for harness-flow recon are `@earendil-works/pi-agent-core` and `@earendil-works/pi-coding-agent`. `@earendil-works/pi-ai` exists but is the provider-layer abstraction and is intentionally left out of this recon — it is the boundary the adapter sits *behind*, not *inside*.

| Package | Path | Role |
|---|---|---|
| `packages/agent` | `packages/agent/src/agent-loop.ts` | Low-level agent loop. Single source of truth for `transformContext → convertToLlm → streamFunction`. |
| `packages/agent` | `packages/agent/src/agent.ts` | `Agent` class — stateful wrapper around the loop. Owns `convertToLlm`, `transformContext`, queue, listener wiring. |
| `packages/agent` | `packages/agent/src/types.ts` | `AgentContext`, `AgentLoopConfig`, `AgentEvent`, `AgentMessage`, `StreamFn`, `AgentTool`, `AgentState`. |
| `packages/agent` | `packages/agent/src/stream-fn.ts` | `getDefaultStreamFn` registry. Default points to `streamSimple` from `@earendil-works/pi-ai/compat`. |
| `packages/coding-agent` | `packages/coding-agent/src/core/agent-session.ts` | High-level session orchestration. Wires `Agent` ↔ `SessionManager` ↔ `ResourceLoader` ↔ extension runner. Hosts system-prompt rebuild, auto-compaction, retry, queue. |
| `packages/coding-agent` | `packages/coding-agent/src/core/agent-session-services.ts` | cwd-bound services factory: `DefaultResourceLoader`, `ModelRuntime`, `SettingsManager`. |
| `packages/coding-agent` | `packages/coding-agent/src/core/agent-session-runtime.ts` | Session replacement / fork / resume orchestration. |
| `packages/coding-agent` | `packages/coding-agent/src/core/sdk.ts` | `createAgentSession` — assembles `Agent`, installs `transformContext`, `convertToLlm`, `onPayload` (before provider request), `onResponse`. **Most important file for adapter wiring**. |
| `packages/coding-agent` | `packages/coding-agent/src/core/resource-loader.ts` | `DefaultResourceLoader` — discovers extensions, skills, prompt templates, themes, AGENTS.md/CLAUDE.md files, SYSTEM.md, APPEND_SYSTEM.md. |
| `packages/coding-agent` | `packages/coding-agent/src/core/system-prompt.ts` | `buildSystemPrompt` — assembles the actual system prompt string from default + customPrompt + project_context + skills + cwd. |
| `packages/coding-agent` | `packages/coding-agent/src/core/messages.ts` | `convertToLlm` — turns `AgentMessage[]` (incl. custom/bash/branch/compaction types) into `Message[]` for the provider. |
| `packages/coding-agent` | `packages/coding-agent/src/core/compaction/compaction.ts` | Pure functions: `shouldCompact`, `findCutPoint`, `prepareCompaction`, `compact`, `generateSummary`. |
| `packages/coding-agent` | `packages/coding-agent/src/core/extensions/types.ts` | Extension event types (`ExtensionEvent` union) — every Pi extension hook surface. |
| `packages/coding-agent` | `packages/coding-agent/src/core/extensions/runner.ts` | `ExtensionRunner` — the actual hook dispatcher. |
| `packages/coding-agent` | `packages/coding-agent/src/core/session-manager.ts` | JSONL persistence, `buildSessionContext`, `getLatestCompactionEntry`. |

Other directories that exist but were not deeply read for this round: `modes/interactive/` (TUI mode), `modes/rpc/`, `modes/print-mode.ts`, `core/tools/`, `core/export-html/`, `server/`, `client/`, `cli/`. These are mode-specific sinks/transport layers; they do not alter the context-composition flow.

---

## §2 Agent loop call path: `transformContext` → `convertToLlm` → provider stream

Single chokepoint for one model request: `streamAssistantResponse` in `packages/agent/src/agent-loop.ts:337`. Citations use `path:line`.

### §2.1 Where the Agent instance is created (`sdk.ts`)

`packages/coding-agent/src/core/sdk.ts:218` — `convertToLlm` is installed with image-redaction defence-in-depth:

```ts
// packages/coding-agent/src/core/sdk.ts:218
const convertToLlmWithBlockImages = (messages: AgentMessage[]): Message[] => {
    const converted = convertToLlm(messages);
    if (!settingsManager.getBlockImages()) {
        return converted;
    }
    return converted.map((msg) => { ...filter image blocks... });
};
```

`packages/coding-agent/src/core/sdk.ts:248` — `transformContext` delegates to the extension runner's `emitContext` (single chokepoint for every context mutation done by an extension):

```ts
// packages/coding-agent/src/core/sdk.ts:248
transformContext: async (messages) => {
    const runner = extensionRunnerRef.current;
    if (!runner) return messages;
    return runner.emitContext(messages);
},
```

`packages/coding-agent/src/core/sdk.ts:225` — `streamFn` wraps `modelRuntime.streamSimple` and forwards `before_provider_headers` and `before_provider_request` extension events:

```ts
// packages/coding-agent/src/core/sdk.ts:225
streamFn: async (model, context, options) => {
    ...
    return modelRuntime.streamSimple(model, context, {
        ...options,
        ...
        transformHeaders: async (requestHeaders) => {
            const headers = mergeProviderAttributionHeaders(...);
            return headerRunner?.hasHandlers("before_provider_headers")
                ? headerRunner.emitBeforeProviderHeaders(headers ?? {})
                : (headers ?? {});
        },
    });
},
```

### §2.2 Where it is consumed (`agent-loop.ts`)

`packages/agent/src/agent-loop.ts:341` — inside `streamAssistantResponse` the three steps run sequentially:

```ts
// packages/agent/src/agent-loop.ts:341
let messages = context.messages;
if (config.transformContext) {
    messages = await config.transformContext(messages, signal);
}

// packages/agent/src/agent-loop.ts:347
const llmMessages = await config.convertToLlm(messages);

// packages/agent/src/agent-loop.ts:351
const llmContext: Context = {
    systemPrompt: context.systemPrompt,
    messages: llmMessages,
    tools: context.tools,
};

// packages/agent/src/agent-loop.ts:362
const response = await streamFunction(config.model, llmContext, {
    ...config,
    apiKey: resolvedApiKey,
    signal,
});
```

### §2.3 Critical observations

1. **`transformContext` is the canonical hook for "before-context-edits"** — called every provider request across interactive / print / RPC / SDK modes. Receives full `AgentMessage[]` (may include `bashExecution`, `custom`, `branchSummary`, `compactionSummary`). JSDoc at `packages/agent/src/types.ts:108` explicitly cites "Context window management (pruning old messages), Injecting context from external sources".
2. **`convertToLlm` is invoked immediately after `transformContext`** — the only function that knows the conversion of custom message types to provider-native messages (text for `bashExecution`, prefix tags for `compactionSummary`, etc. — see `messages.ts:106`).
3. **Tools are passed via `Context.tools`**, not separately serialized. `AgentContext.tools: AgentTool<any>[]` carries `name`, `label`, `description`, and the TypeBox `parameters` schema. No per-tool schema-summary step — what is in `AgentTool.parameters` is what goes on the wire.
4. **`systemPrompt` is set on `AgentContext` *before* `transformContext` runs**, and re-installed by `_installAgentNextTurnRefresh` at `agent-session.ts:226` per turn (so an extension can mutate it inside `before_agent_start` and the new value reaches the next `transformContext`).

---

## §3 Resource loader behaviour: which files are loaded, in what order, with what precedence

`DefaultResourceLoader.reload()` in `packages/coding-agent/src/core/resource-loader.ts:296` is the single source of truth.

### §3.1 Context files (AGENTS.md / CLAUDE.md)

Candidate order inside each directory (`resource-loader.ts:75`): `AGENTS.override.md` → `AGENTS.md` → `AGENTS.MD` → `CLAUDE.md` → `CLAUDE.MD` (first match wins, **override shadows all others in that directory**).

`loadProjectContextFiles` (`resource-loader.ts:150`) walks from `agentDir` (`~/.pi/agent/`) first, then ancestor directories up to `cwd`, accumulating via `unshift` (so the final array is global → root ancestor → … → cwd ancestor). The array is consumed in `buildSystemPrompt` (`system-prompt.ts:64`) by string-concatenating each `<project_instructions path="...">` block in array order — the *highest-priority file ends up at the bottom* of the prompt, closest to the conversation. Shadowed worktree-context dedup at `resource-loader.ts:106` (`findShadowedContextFile`) prevents duplicate copies.

### §3.2 Skills, prompts, themes, extensions

`reload()` (`resource-loader.ts:367`) applies `noSkills` / `noPromptTemplates` / `noThemes` / `noExtensions` suppressions and per-resource `*Override` extension hooks. CLI paths merge ahead of package-managed paths (`mergePaths` is `canonicalizePath`-deduped at `resource-loader.ts:621`). Extensions can add more skill/prompt/theme paths after `reload()` via `extendResources()` (`resource-loader.ts:219`).

### §3.3 System prompt file

`discoverSystemPromptFile` (`resource-loader.ts:781`): project `.pi/SYSTEM.md` (only if `isProjectTrusted`) wins; else global `~/.pi/agent/SYSTEM.md`. `discoverAppendSystemPromptFile` (`:797`) does the same for `APPEND_SYSTEM.md`.

### §3.4 What is *not* loaded by the resource loader

Memories, retrieval/RAG, and per-prompt task context — none built in. `AGENTS.md` is the only "memory" file surface; retrieval must come from extensions; `@file` args are handled at CLI parse time, not by the resource loader.

---

## §4 System prompt assembly

Built by `buildSystemPrompt` (`packages/coding-agent/src/core/system-prompt.ts:30`), rebuilt per tool-set change in `AgentSession._rebuildSystemPrompt` (`packages/coding-agent/src/core/agent-session.ts:568`). Layer order, top → bottom of the final string:

1. **`customPrompt`** — `resourceLoader.getSystemPrompt()` = `SYSTEM.md` content; replaces the default prompt when set. (`system-prompt.ts:50`)
2. **Default block** (when `customPrompt` empty): `Available tools:` list (only tools with a one-line `promptSnippet`), `Guidelines:` (driven by active tools + extension `promptGuidelines`), Pi doc pointers (`getReadmePath`, `getDocsPath`, `getExamplesPath`). (`system-prompt.ts:91`–`:130`)
3. **`appendSystemPrompt`** — joined `APPEND_SYSTEM.md` (or per-`--append-system-prompt` CLI arg). (`system-prompt.ts:42`)
4. **`<project_context>` block** — every `AGENTS.md`/`CLAUDE.md` discovered, each wrapped in `<project_instructions path="...">`. (`system-prompt.ts:71`)
5. **Skills section** — `formatSkillsForPrompt(skills)` only when `read` tool is active. (`system-prompt.ts:82`)
6. **Trailing `Current working directory: <cwd>`** line. (`system-prompt.ts:93`)

Override inlets:
- `before_agent_start` (`agent-session.ts:890`) lets extensions replace the system prompt for the **current** turn only; `_installAgentNextTurnRefresh` (`agent-session.ts:226`) reinstates `_baseSystemPrompt` for the next turn.
- Extension-injected `promptGuidelines` (per-tool) and `promptSnippet` per tool.
- The full `BuildSystemPromptOptions` (`system-prompt.ts:11`) is forwarded into `before_agent_start` as `event.systemPromptOptions` — clean anchor for `context_discovered` instrumentation.

---

## §5 Tool spec handling

Two parallel registries in `AgentSession`:

- `_toolRegistry: Map<string, AgentTool>` (`agent-session.ts:340`) — runtime tool objects.
- `_toolDefinitions: Map<string, ToolDefinitionEntry>` (`agent-session.ts:344`) — definition-first (each `ToolDefinition` carries `promptSnippet`, `promptGuidelines`, `renderCall`, `renderResult`).

`_buildRuntime` (constructor) builds both. `setActiveToolsByName` (`agent-session.ts:439`) re-assigns `agent.state.tools` and calls `_rebuildSystemPrompt(validToolNames)` so the `Available tools` list in the system prompt regenerates whenever the active set changes.

### §5.2 How tools reach the provider

`AgentLoopConfig.tools?: AgentTool<any>[]` (`packages/agent/src/types.ts:48`). Passed to `streamFunction` unchanged inside `Context` at `packages/agent/src/agent-loop.ts:351`:

```ts
// packages/agent/src/agent-loop.ts:351
const llmContext: Context = {
    systemPrompt: context.systemPrompt,
    messages: llmMessages,
    tools: context.tools,
};
```

**No progressive / on-demand tool disclosure in Pi core.** Tools are sent in full every request. `promptSnippet` and `promptGuidelines` only flow into the system prompt, never into the tool spec. Tool-search is achievable only via an extension that emits custom `ToolDefinition`s with deferred registration; nothing in core does this.

### §5.3 What about the `tools` schema content

`AgentTool` extends `Tool<TParameters>` from `@earendil-works/pi-ai`. `Tool.parameters` is a `TSchema` (TypeBox) that the provider layer converts into wire format (`[{ name, description, input_schema }]` Anthropic-style, `[{ type: "function", function: {...} }]` OpenAI-style). The schema is not summarised or compressed anywhere in Pi core — what is in `AgentTool.parameters` is exactly what goes on the wire.

This makes `tools` a clean payload for `model_requested` instrumentation: the adapter can read `context.tools` *before* `streamFunction` and hash each `Tool.parameters` to detect cache breaks.

---

## §6 Compaction / auto-compaction points

The single place where context is shrunk. Threshold (`packages/coding-agent/src/core/compaction/compaction.ts:189`):

```ts
// packages/coding-agent/src/core/compaction/compaction.ts:189
export function shouldCompact(contextTokens: number, contextWindow: number, settings: CompactionSettings): boolean {
    if (!settings.enabled) return false;
    return contextTokens > contextWindow - settings.reserveTokens;
}
```

Default settings (`compaction.ts:135`): `enabled=true`, `reserveTokens=16384`, `keepRecentTokens=20000`.

Triggers (`AgentSession._checkCompaction`, near line 1700 of `agent-session.ts` — driven by `_emit`/`_handleAgentEvent`):

1. **Manual** — `/compact` slash command, with optional `customInstructions`. Emits `compaction_start { reason: "manual" }`.
2. **Threshold** — after each `agent_end`, calls `shouldCompact` against `_lastAssistantMessage.usage`. Emits `compaction_start { reason: "threshold" }`.
3. **Overflow** — when an `assistant` returns `stopReason === "error"` and `isContextOverflow`, recovery compacts then retries. Emits `compaction_start { reason: "overflow" }`.

Pipeline:

1. `prepareCompaction(entries, settings)` (`compaction.ts:474`) selects messages to summarize. Returns `CompactionPreparation` with `messagesToSummarize`, optional `turnPrefixMessages` (split-turn cuts), `previousSummary`, `tokensBefore`.
2. `session_before_compact` extension event (`agent-session.ts`, near line 1800). An extension can cancel or supply its own `compaction`.
3. `compact(preparation, model, ...)` (`compaction.ts:622`) runs LLM summarisation. If `isSplitTurn`, generates *two* summaries (history + turn prefix) and merges them. Uses a fixed `SUMMARIZATION_SYSTEM_PROMPT` plus either `SUMMARIZATION_PROMPT` or `UPDATE_SUMMARIZATION_PROMPT` (`compaction.ts:341`, `:386`).
4. Session is rewritten: messages before `firstKeptEntryId` are replaced by a `CompactionEntry` (a `CompactionSummaryMessage`-bearing JSONL row). File-ops tracking (`{ readFiles, modifiedFiles }`) is appended to the summary text.
5. `session_compact` fires on success; `session_compact_failed` fires on abort/error.

**Compaction is the only place where context is shrunk in Pi core.** No rolling-window truncation, no per-message eviction, no tool-result replacement outside compaction.

---

## §7 Provider serialisation boundary

The boundary is the `StreamFn` call at `packages/agent/src/agent-loop.ts:362`:

```ts
// packages/agent/src/agent-loop.ts:362
const response = await streamFunction(config.model, llmContext, {
    ...config,
    apiKey: resolvedApiKey,
    signal,
});
```

For the Pi default, `streamFn` is `modelRuntime.streamSimple(model, context, options)` (`packages/coding-agent/src/core/sdk.ts:225`). Inside `@earendil-works/pi-ai` (not read this round), this is where `Context` (TypeBox tool schemas, `systemPrompt`, `Message[]`) becomes the provider's HTTP body — `messages`, `system`, `tools`, `model`, plus caching headers.

Adapter hook points the moment the wire body exists:

1. `before_provider_request` (`BeforeProviderRequestEvent` at `extensions/types.ts:712`). Receives the *already-built* `payload` (typed `unknown`) and may return a replacement. Documented as "Fired before a provider request is sent. Can replace the payload." — the only Pi hook that sees the serialised payload.
2. `before_provider_headers` (`extensions/types.ts:719`). Mutates the header bag in place.
3. `after_provider_response` (`extensions/types.ts:728`). Receives HTTP status + headers, fires *before* the response stream is consumed.

There is **no** public hook that fires *after* the wire payload is sent but *before* the response stream begins. To observe that the adapter must intercept via a custom `StreamFn` (replace `getDefaultStreamFn` at `packages/agent/src/stream-fn.ts:11` or pass an explicit `streamFn` to `Agent`).

---

## §8 Recommended adapter hook points

These are the public surfaces a read-only `FlowProbe` adapter should attach to. Each entry: hook name, file path (pinned commit), approximate line / signature, what event it emits from the 14-event format, and what manifest fields it can populate.

| # | Hook name | File path | Approx. line / signature | Emits (14-event format) | Manifest fields populated |
|---|---|---|---|---|---|
| H1 | `before_agent_start` (extension) | `packages/coding-agent/src/core/extensions/types.ts:736` (`BeforeAgentStartEvent`) | Fires inside `AgentSession.prompt` at `agent-session.ts:890`. Receives `{ prompt, images, systemPrompt, systemPromptOptions }`. | `run_started`, `context_discovered` | `systemPromptSource`, `systemPromptText`, `systemPromptLayers` (from `systemPromptOptions`: `customPrompt`, `appendSystemPrompt`, `contextFiles[]`, `skills[]`, `selectedTools`, `toolSnippets`, `promptGuidelines`, `cwd`) |
| H2 | `session_start` (extension) | `packages/coding-agent/src/core/extensions/types.ts:603` | Fired by `ExtensionRunner` after extension context binds. | `run_started`, `context_discovered` | `cwd`, `agentDir`, `availableTools` (via `getAllTools()`), `availableSkills`, `availablePromptTemplates`, `themes`, `model`, `thinkingLevel` |
| H3 | `transformContext` (Agent-loop config) | `packages/agent/src/agent-loop.ts:344`; wired in `packages/coding-agent/src/core/sdk.ts:248` | Called every provider request. Receives `AgentMessage[]` (incl. custom types). | `context_transformed` | Pre/after message counts by role, message-level hashes, segments excluded, custom-role conversions applied |
| H4 | `convertToLlm` (Agent-loop config) | `packages/agent/src/agent-loop.ts:347`; wired in `packages/coding-agent/src/core/sdk.ts:218` | Called immediately after H3. Receives `AgentMessage[]`, returns `Message[]`. | `context_transformed` | Wire-format conversions: `bashExecution`→user text, `compactionSummary`→user prefix-tagged, `branchSummary`→user prefix-tagged, `custom`→user. Hash of resulting array. |
| H5 | `before_provider_request` (extension) | `packages/coding-agent/src/core/extensions/types.ts:712`; wired in `packages/coding-agent/src/core/sdk.ts:267` (`onPayload`) | Receives the serialised payload (`unknown`) before HTTP send. | `model_requested` | `wirePayloadHash`, `providerModel`, `toolsHashes[]` (from payload), `systemPromptHash`, `messagesHash`, `cacheRetention`, `sessionId`, `headers` |
| H6 | `after_provider_response` (extension) | `packages/coding-agent/src/core/extensions/types.ts:728`; wired in `packages/coding-agent/src/core/sdk.ts:279` (`onResponse`) | Fires before response body is consumed. | `model_requested` (response side), `model_completed` | `status`, `responseHeaders`, `cacheHeaders` (e.g. `x-cache`, `anthropic-cache-hit`), `responseId` if present |
| H7 | `tool_execution_start` (extension) | `packages/coding-agent/src/core/extensions/types.ts:836` | Fired by `_emitExtensionEvent` at `agent-session.ts:738`. Receives `{ toolCallId, toolName, args }`. | `tool_planned`, `tool_started` | `toolCallId`, `toolName`, `argsHash`, `argsShape` (schema digest) |
| H8 | `tool_execution_end` (extension) | `packages/coding-agent/src/core/extensions/types.ts:844` | Fired by `_emitExtensionEvent` at `agent-session.ts:760`. Receives `{ toolCallId, toolName, result, isError }`. | `tool_completed`, `action_committed` (if not error) / `action_recovered` (if error) | `toolCallId`, `toolName`, `resultHash`, `resultSizeBytes`, `isError`, `usage` |
| H9 | `tool_call` (extension) | `packages/coding-agent/src/core/extensions/types.ts:878` (`ToolCallEvent` discriminated union) | Fired by `_installAgentToolHooks` at `agent-session.ts:182` via `agent.beforeToolCall`. Receives `{ toolCallId, toolName, input }`. | `tool_planned` (decision point — block/allow/transform) | `toolCallId`, `toolName`, `inputHash`, `blocked`, `terminated` |
| H10 | `tool_result` (extension) | `packages/coding-agent/src/core/extensions/types.ts:913` (`ToolResultEvent` discriminated union) | Fired by `_installAgentToolHooks` at `agent-session.ts:201` via `agent.afterToolCall`. Receives `{ toolCallId, toolName, input, content, details, isError, usage }`. | `tool_completed`, `state_changed` (when result replaces persisted content), `action_committed` / `action_recovered` | `toolCallId`, `toolName`, `contentHash`, `contentSizeChars`, `isError`, `detailsHash`, `imageCount` |
| H11 | `message_end` for assistant (extension) | `packages/coding-agent/src/core/extensions/types.ts:826`; wired at `agent-session.ts:715` | Fired on assistant final message. Receives `message: AssistantMessage` with full `usage`, `content`, `stopReason`. | `model_completed`, `state_changed` | `usage` (`input`/`output`/`cacheRead`/`cacheWrite`/`reasoning`/`totalTokens`), `cost`, `stopReason`, `contentHash`, `textChars`, `thinkingChars`, `toolCallCount`, `model`, `provider` |
| H12 | `session_before_compact` (extension) | `packages/coding-agent/src/core/extensions/types.ts:625` (`SessionBeforeCompactEvent`) | Receives `{ preparation: CompactionPreparation, branchEntries, customInstructions, reason, willRetry, signal }`. | `context_transformed` (with `compaction` reason), `state_changed` | `tokensBefore`, `messagesToSummarizeCount`, `turnPrefixMessagesCount`, `firstKeptEntryId`, `isSplitTurn`, `previousSummaryHash`, `fileOps` (`readFiles`, `editedFiles`), `reason` (`manual`/`threshold`/`overflow`), `willRetry` |
| H13 | `session_compact` (extension) | `packages/coding-agent/src/core/extensions/types.ts:653` | Fires after compaction succeeds. Receives `{ compactionEntry, fromExtension, reason, willRetry }`. | `context_transformed` (final), `state_changed` | `compactionEntry.summary` length, `compactionEntry.firstKeptEntryId`, `compactionEntry.details` (file lists), `compactionEntry.usage`, `fromExtension`, `reason` |
| H14 | `session_compact_failed` (extension) | `packages/coding-agent/src/core/extensions/types.ts:663` | Fires on abort/error. | `action_recovered`, `state_changed` | `errorMessage`, `aborted`, `willRetry`, `fromExtension` |
| H15 | `agent_end` (extension) | `packages/coding-agent/src/core/extensions/types.ts:761`; wired at `agent-session.ts:691` | Receives `{ messages: AgentMessage[] }`. | `run_finished` | `messageCount`, `finalUsage`, `finalCost`, `totalToolCalls`, `totalErrors`, `stopReason`, `cacheableTokens` derived from `usage` |
| H16 | `agent_settled` (extension) | `packages/coding-agent/src/core/extensions/types.ts:770` | Fires after `agent_end` when no queued continuation will run. | `run_finished` (idempotent close) | same as H15 |
| H17 | `auto_retry_*` (session events) | `packages/coding-agent/src/core/agent-session.ts` — `AgentSessionEvent` union; `_emit` at `agent-session.ts:541` | `_handleAgentEvent` increments `_retryAttempt`. Emits `auto_retry_start`, `auto_retry_end`. | `action_recovered` | `attempt`, `maxAttempts`, `delayMs`, `errorMessage`, `success` |
| H18 | `user_bash` (extension) | `packages/coding-agent/src/core/extensions/types.ts:867` | User types `!command` or `!!command`. | `tool_planned`, `state_changed` | `command`, `excludeFromContext` (the `!!` flag) |
| H19 | `session_before_switch` / `session_before_fork` (extension) | `packages/coding-agent/src/core/extensions/types.ts:609`, `:619` | User runs `/new`, `/resume`, `/fork`. | `state_changed` | `reason`, `targetSessionFile`, `entryId`, `position` |
| H20 | `model_select` / `thinking_level_select` (extension) | `packages/coding-agent/src/core/extensions/types.ts:855`, `:861` | User runs `/model` or Shift+Tab. | `state_changed` | `model`, `previousModel`, `level`, `previousLevel`, `source` (`set`/`cycle`/`restore`) |

---

## §9 Hook points NOT recommended (and why)

| Not recommended | Reason |
|---|---|
| **Modifying `AgentEvent` listener on `Agent` directly** (`packages/agent/src/agent.ts:108` `subscribe`) | The low-level `AgentEvent` shape (`packages/agent/src/types.ts:336`) does not carry `usage`, `cost`, or session context. Use `AgentSession.subscribe` on `AgentSessionEvent` (the superset that adds `compaction_*`, `auto_retry_*`, `queue_update`, `entry_appended`, `session_info_changed`, `agent_settled`). |
| **Wrapping `StreamFn` in a custom `getDefaultStreamFn`** (`packages/agent/src/stream-fn.ts:11`) | Replaces the global default. Every `Agent` instance without an explicit `streamFn` routes through the adapter — global state instead of per-session, conflicts with "read-only" and silently captures sibling sessions. Avoid unless absolutely necessary for sub-event timing. |
| **Monkey-patching `convertToLlm`** in `packages/coding-agent/src/core/messages.ts:106` | Not a public hook; would break on upstream refactors. The `convertToLlm` is already an `AgentLoopConfig` callback (`packages/agent/src/types.ts:48`) wired by `sdk.ts:218` — use that. |
| **Intercepting `tool.execute()`** | Even "read-only" wraps can leak ordering. Use `tool_call` / `tool_result` extension events (H9 / H10) which fire at the same points. |
| **Reading JSONL via `SessionManager.buildSessionContext`** | Misses in-memory state (session is often ahead of disk); reading the file has I/O cost. Use `Agent.state.messages` via `ExtensionContext.sessionManager` instead. |
| **Subscribing to the inner `EventStream` returned by `agentLoop`** (`packages/agent/src/agent-loop.ts:38`) | Returns an opaque `EventStream<AgentEvent, AgentMessage[]>` consumed by the TUI, not a public adapter API. |
| **Hooking `ModelRegistry` / `ModelRuntime`** | Provider-discovery surfaces, not context-composition. Out of scope. |
| **Hooking `ResourceLoader.reload`** (`packages/coding-agent/src/core/resource-loader.ts:296`) | Already exposed via `resources_discover` (`extensions/types.ts:591`) carrying cwd. `reload()` is implementation, not a stable event. |

---

## §10 Open questions / unknowns that need user judgment

1. **`before_provider_request` payload shape is `unknown`** (`packages/coding-agent/src/core/extensions/types.ts:712`). Pi does not export a typed wire-format interface from `@earendil-works/pi-ai`. The adapter must either narrow with a `provider === "anthropic" | "openai" | ...` switch or read `@earendil-works/pi-ai`'s provider implementations at the same pinned commit. **Biggest unknown for the wire-side `model_requested` hash.**
2. **Where cache-break evidence lives.** Pi exposes `usage.cacheRead` / `cacheWrite` on `AssistantMessage.usage` (H11). But Anthropic, OpenAI, Gemini, and Bedrock return cache headers differently, and some never put them on the assistant message — only on response headers in `after_provider_response` (H6). The adapter needs a per-provider cache-header mapper, OR a documented decision that `usage.cacheRead` deltas are the canonical cache-break signal.
3. **`tool_execution_start` fires *after* `tool_call`.** Order: `tool_call` (`_installAgentToolHooks` at `agent-session.ts:182`) → `tool_execution_start` (`_emitExtensionEvent` at `agent-session.ts:738`). For `tool_planned` we want the decision point (H9); for `tool_started` the actual start (H7). Confirm whether the user wants both or only one.
4. **`compactionSummary` / `branchSummary` are still `custom` messages inside `transformContext` (H3)** — `convertToLlm` (H4) is what collapses them. So `context_transformed` should fire either twice per LLM call (after H3 *and* after H4) or once with both pre/post arrays. The decision affects the manifest schema.
5. **Memory write surface.** No `memory_write` event exists — Pi has no in-process memory subsystem. `memory_read` (AGENTS.md + skills + JSONL history) and `memory_written` (compaction summary + new session entries + appended custom messages) must be synthesised from H11, H13, and the `entry_appended` session event. Confirm the user accepts synthesis rather than a 1:1 native hook.
6. **Multi-session scoping.** Pi supports multiple `AgentSession`s in one process (runtime replacement at `agent-session-runtime.ts:31`). The adapter must scope emissions per `sessionId` (via `ExtensionContext.sessionManager.getSessionId()`) to avoid leaking across `--fork` / resume.
7. **Mode coverage.** Print, RPC, JSON, interactive, and SDK modes all go through the same `agent-loop.ts → AgentSession → ExtensionRunner` pipeline. Confirm the user wants all five modes in round-1 or only interactive + RPC.
8. **Provider-layer events.** Pi does not re-export provider-internal hooks. The adapter must either stay on the session layer and infer cache semantics from `usage` + headers (current plan) or add a parallel adapter inside `@earendil-works/pi-ai` itself — invasive, out of round-1 scope.

---

## Final report

### Top 3 hook points to attach first

1. **`before_provider_request`** (H5) — at `packages/coding-agent/src/core/extensions/types.ts:712`, wired via `onPayload` at `packages/coding-agent/src/core/sdk.ts:267`. The *only* public Pi surface that sees the serialised wire payload. Anchor for `model_requested` and the only reliable place to hash `systemPrompt + messages + tools` together for cache-break analysis.
2. **`transformContext`** (H3) — at `packages/agent/src/agent-loop.ts:344`, wired at `packages/coding-agent/src/core/sdk.ts:248`. Canonical hook for "context before provider sees it". Anchor for `context_transformed` and the only way to compute pre-conversion segment hashes (including still-un-collapsed `compactionSummary` / `branchSummary` / `custom` messages).
3. **`session_before_compact` + `session_compact`** (H12 / H13) — at `extensions/types.ts:625` and `:653`. The single visible shrink path in Pi. Without these two events the manifest cannot represent the most important optimisation event in any long-running session.

### 1 unknown that prevents confident attachment

The `before_provider_request` payload is typed `unknown` (`extensions/types.ts:712`). The adapter cannot produce stable segment hashes for wire-format `tools`, `messages`, or `systemPrompt` blocks without either (a) reading the `@earendil-works/pi-ai` provider implementations at the same pinned commit to learn each provider's wire shape, or (b) accepting that `model_requested` hashing happens on the pre-serialised `Context` (shift the hash upstream into `transformContext`). The user must pick the policy before the manifest schema is locked.

### Effort estimate to attach a read-only adapter that emits the 14-event format

- Hook registration + JSONL sink: **0.5 day** (single extension factory; no Pi core changes needed — every hook is already public).
- 14-event ↔ Pi `ExtensionEvent` schema mapping: **0.5 day** (the table is §8).
- Wire-payload hash layer (the unknown above): **1 day** if pre-serialise hash policy, **2-3 days** if per-provider wire reader required.
- Manifest assembly (`final_prompt_manifest`, segment hash, cache-break reason): **1 day**.
- Compaction-aware replay + smoke test on interactive + RPC modes: **1 day**.
- **Total: 3-5 working days** for a round-1 deliverable emitting byte-stable manifests against `a1f955e9f47fd3379b44f4aace65ab916c80519a`.