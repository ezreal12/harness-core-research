# Cursor — Documentation (Cline SDK overview cross-reference)

- URL: https://docs.cline.bot/cline-sdk/overview
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2026
- license: Apache-2.0 (Cline)
- axis: 01-harness-implementations

## Key claims

"The Cline SDK is an open source framework for building agentic applications, and is the same harness used in the Cline IDE extensions and CLI."

Packages:
- `@cline/sdk` — re-exports `@cline/core`
- `@cline/core` — Node runtime for sessions, built-in tools, persistence, hub support, automation
- `@cline/agents` — browser-compatible stateless agent execution loop
- `@cline/llms` — provider gateway and model catalogs
- `@cline/shared` — types, schemas, tool helpers, hooks, storage helpers

## Architecture significance

- Cline now exposes its **core agent runtime as a Node.js SDK** — the harness is the same code that runs in the VS Code extension, JetBrains plugin, CLI, and Kanban.
- The `@cline/agents` package is a "stateless agent execution loop" — i.e., the harness core has been decoupled from session persistence.
- `@cline/shared` includes **hooks** as a public API → hooks are part of the SDK surface.

## Notable for axis 01

- Confirms Cline's "agent core + multiple surfaces" pattern (CLI / VS Code / JetBrains / Kanban all use the same engine).
- "Stateless agent loop" + "session persistence" being separate packages is the right separation for axis-12 (session state) and axis-03 (observability).
- The SDK is offered via `npm install @cline/sdk` and exposed with an explicit Agent class accepting `providerId`, `modelId`, `apiKey`, `maxIterations` — clean surface for context composition experiments.