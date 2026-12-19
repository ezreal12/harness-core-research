# FlowProbe (scaffold only)

> Status: **scaffold only**. Other agents will fill in `schema/`, `common/`, `mock-server/`, `replay-engine/`, `eval-runner/`, and the five `*-adapter/` packages.

## What this is

FlowProbe is a **read-only observation middleware** for AI agent harnesses (Claude Code, Cursor, OpenCode, Pi, Hermes, Codex). It records 14-event context-composition flows as JSONL so that the same task can be replayed across harnesses and one context segment can be removed/swapped to measure its causal effect.

See the parent project docs for full context:

- `../../OVERVIEW.md` — what we're building and why (especially §3 and §4)
- `../../README.md` — project scope and what this is *not*
- `../../references/round-1/DECISIONS_v1.md` — locked decisions before code

## Location

This workspace lives at:

```
<REPO_ROOT>\projects\01-flow-optimization\prototype\flow-probe\
```

## Structure

Mirrors `OVERVIEW.md` §3.1 + §3.2:

```
prototype/flow-probe/
├── README.md                  (this file)
├── .gitignore                 (excludes dist/, node_modules/, *.log, runs/*.jsonl)
├── schema/                    manifest JSON Schema + generated TS types
├── common/                    canonical_json, pii_scrubber, JSONL sink, event ids
├── mock-server/               deterministic mock LLM (OpenAI-compatible)
├── replay-engine/             counterfactual replay
├── eval-runner/               schema coverage, byte-stable snapshot, privacy checks
├── pi-adapter/                read-only Pi adapter (Claude Code compatible)
├── hermes-adapter/            read-only Hermes adapter
├── cursor-adapter/            read-only Cursor adapter
├── opencode-adapter/          read-only OpenCode adapter
├── codex-adapter/             read-only Codex adapter
├── recipes/                   task recipes (JSONL: sb-1.jsonl, rw-1-swe.jsonl, ...)
└── runs/                      run output (JSONL per harness/session — gitignored)
```

Each subdirectory is an npm workspace package named `flowprobe-<dirname>` with its own `tsconfig.json` extending the root `tsconfig.base.json`.

## Layered architecture

Per `OVERVIEW.md` §4:

1. **Recipe Loader** — reads JSONL from `recipes/`
2. **Harness + Adapter (5 kinds)** — read-only attach, emit 14-event stream
3. **LLM Provider** — OpenRouter API or local `mock-server`
4. **Sink** — JSONL writer + `canonical_json` + `pii_scrubber` (`common/`)
5. **Replay Engine** — counterfactual (`replay-engine/`)
6. **Eval Runner** — schema + 14-event coverage + byte-stable snapshot (`eval-runner/`)

## Commands

Run from `prototype/flow-probe/`'s parent (`<REPO_ROOT>\projects\01-flow-optimization\`):

| Command | What it does |
|---|---|
| `npm run build` | `tsc -b` — build all workspace subprojects |
| `npm run typecheck` | `tsc --noEmit` — type-check without emitting |
| `npm test` | `node --test prototype/flow-probe/**/*.test.js` (assumes `npm run build` first) |

The test script uses the `.js` fallback form (Node's built-in test runner, no tsx). Other agents may swap to `--import tsx` once TypeScript source tests exist and tsx is installed.

## Environment variables

Per `DECISIONS_v1.md` D7, all FlowProbe-specific vars use the `FLOWPROBE_*` prefix. See that doc for the full table. The two most relevant during scaffold work:

| Variable | Default | Purpose |
|---|---|---|
| `FLOWPROBE_RUNS_DIR` | `round-1/runs` | where adapters write `<harness>/<session>.jsonl` |
| `FLOWPROBE_RECIPES_DIR` | `round-1/recipes` | recipe loader source |

## Notes for the next agent

- `schema/`, `common/`, `mock-server/`, `replay-engine/`, `eval-runner/`, and the five `*-adapter/` directories are intentionally empty — they are owned by other agents.
- The data directories `recipes/` and `runs/` have placeholder `package.json` + empty-include `tsconfig.json` so they don't break `tsc -b`. Adjust as needed.
- `ajv@8.20.0` is hoisted to the root `node_modules/` (already present). All workspace packages can `import Ajv from 'ajv'` without re-installing.
- TypeScript / tsx are *declared* as devDependencies but **not installed**. The user will install offline before running `npm run build` / `npm run typecheck`.
- The 14-event manifest schema (`flowprobe.schema.json`, JSON Schema 2020-12) is the single source of truth — start there.

## Supported LLM providers

FlowProbe talks to every LLM through the same `LLMProvider` interface
(`common/src/llm-provider/interface.ts`). Set `FLOWPROBE_LLM_PROVIDER`
or the relevant `*_API_KEY` env var to pick one — see `.env.example`.

| Provider | Preset name | Wire protocol | Docs |
|---|---|---|---|
| MiniMax (default) | `minimax` | Anthropic Messages | [MINIMAX.md](./MINIMAX.md) |
| OpenRouter | `openrouter` | OpenAI chat completions | (upstream: https://openrouter.ai) |
| OpenAI | `openai` | OpenAI chat completions | (upstream: https://platform.openai.com) |
| Mock (offline/tests) | `mock` | n/a | — |

Auto-detect order (when `FLOWPROBE_LLM_PROVIDER` is unset):

1. `MINIMAX_API_KEY`     -> Anthropic-compatible endpoint
2. `OPENROUTER_API_KEY`  -> OpenAI-compatible endpoint
3. `OPENAI_API_KEY`      -> OpenAI direct
4. (none)                -> `mock` provider
