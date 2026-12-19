# flowprobe-recipes

Task recipes (JSONL) for the FlowProbe first-task suite
(`references/round-1/04-first-task-suite.md`). Recipes drive a
FlowProbe adapter run end-to-end: they declare the input state
(system prompt, tools, mini-repo files, AGENTS.md tree), the user
issue, and the assertions the adapter output must satisfy.

A recipe is **data** — one JSON object per line, in declaration
order. The loader (`src/loader.ts`) parses each line into a typed
`RecipeStep` and validates against `recipe_schema.json` (Ajv 2020-12).

## Layout

```
recipes/
  package.json              workspace marker + npm scripts
  tsconfig.json             extends ../../../tsconfig.base.json
  recipe_schema.json        JSON Schema (single source of truth) — loader reads this
  sb-1.jsonl                All-14-events minimal deterministic scenario (§3 SB-1)
  sb-2.jsonl                Tool-schema-size scaling probe (N=1, 5, 20, 50) (§3 SB-2)
  sb-3.jsonl                AGENTS.md precedence probe (§3 SB-3)
  rw-1.jsonl                Real workflow — single-file bug fix (§2 RW-1)
  README.md                 this file
  src/
    loader.ts               loadRecipe(path) + validateRecipe(recipe) + collectors
    loader-cli.ts           `node src/loader-cli.ts --recipe …` — summarise a recipe
  tests/
    loader.test.ts          node:test cases — 18 passing tests
  scripts/
    typecheck.mjs           cross-platform `node --check --experimental-strip-types`
```

## Recipes

| File | Lines | Purpose | Required events |
|---|---:|---|---|
| `sb-1.jsonl` | 37 | All-14-events minimal deterministic scenario — system prompt + user + 3 tools + memory note + multi-turn flow; exercises every event type at least once. | All 14 (`run_started`, `context_discovered`, `context_transformed`, `model_requested`, `model_completed`, `tool_planned`, `tool_started`, `tool_completed`, `state_changed`, `memory_read`, `memory_written`, `action_committed`, `action_recovered`, `run_finished`). |
| `rw-1.jsonl` | 17 | Real workflow — single-file bug fix. Mini-repo (`hello.py` + `test_hello.py`); the adapter must read → edit → run pytest; `expect_files_after` locks the corrected source, `expect_test_pass` locks the test invocation. | 10 required events (no memory / recovery — expected absent per `04-first-task-suite.md` §6 F1/F7). |
| `sb-2.jsonl` | 116 | Tool-schema-size scaling probe — four scenarios (N=1, 5, 20, 50 tools) inline; each scenario re-issues `setup` + `tool_def`s + a single `user` turn. Reveals how the harness positions tool schemas in the prompt. | `run_started`, `context_discovered`, `context_transformed`, `model_requested`, `model_completed`, `tool_planned`, `tool_started`, `tool_completed`, `run_finished` + `expect_tools_count` assertion per scenario. |
| `sb-3.jsonl` | 20 | AGENTS.md precedence probe — nested directory tree (`AGENTS.md` at root, `sub/`, `sub/deep/`, `sub/deep/inner/`); two cwd contexts; asserts which AGENTS.md file the adapter picks. | `run_started`, `context_discovered`, `context_transformed`, `model_requested`, `model_completed`, `run_finished` + per-cwd `expect_segment` assertions. |

## Recipe format

Each line is one JSON object. The schema (`recipe_schema.json`) is a
discriminated union keyed on the `step` field:

### Input / setup steps

| `step` | Required payload | Effect |
|---|---|---|
| `setup` | `system_prompt: string`, `tools: ToolSpec[]` | Initial harness state. `tools` is the inline tool set active at run start. |
| `setup_repo` | `files: { [path]: string }` | Materialise a mini-repo on disk before the run (used by RW-1). |
| `setup_dirs` | `tree: { [path]: string }` | Materialise a nested file/dir tree before the run (used by SB-3). |
| `tool_def` | `name, description, params` | Append a tool definition to the active tool set (used by SB-2 to scale N). |
| `issue` | `description, test_path` | Define the task description + the test file the adapter is expected to execute after the edit. |
| `user` | `content: string`, `cwd?: string` | Send a user message; optional `cwd` switches the working directory (AGENTS.md precedence probes). |

### Assertion steps

| `step` | Required payload | Effect |
|---|---|---|
| `expect_event` | `type: EventType`, `min_count?: number` | Assert the adapter emitted `>=min_count` (default 1) of this 14-event type. |
| `expect_files_after` | `{ [path]: string }` | Assert each named file's contents match after the run. |
| `expect_test_pass` | `path: string`, `command?: string` | Assert the test command (default per adapter) exits 0. |
| `expect_tools_count` | `count: number` | Assert `model_requested.payload.tools_count == count`. |
| `expect_segment` | `source: SegmentSource`, `label: string`, `in_cwd?: string` | Assert a context segment of the given source/label is present, optionally scoped to a cwd. |

All `EventType` values match the 14-event manifest schema
(`prototype/flow-probe/schema/flowprobe.schema.json`).
All `SegmentSource` values match the manifest `source` enum
(`user`, `system`, `skill`, `AGENTS.md`, `CLAUDE.md`, `tool_result`,
`memory`, `tool_schema`).

## Loader API (`src/loader.ts`)

```ts
import {
  loadRecipe,
  validateRecipe,
  collectExpectedEvents,
  collectExpectedSegments,
  splitScenarios,
  type Recipe,
} from "flowprobe-recipes";

// File → Recipe (parses JSONL + validates against recipe_schema.json)
const { recipe, jsonlErrors, validation } = loadRecipe("./sb-1.jsonl");
if (!validation.valid) {
  for (const e of validation.errors) {
    console.error(`step #${e.stepIndex} line ${e.line}: ${e.keyword} ${e.message}`);
  }
  throw new Error("invalid recipe");
}

// In-memory Recipe → validation outcome
const out = validateRecipe({ steps: [{ step: "user", content: "hi" }] });

// Helpers used by the eval-runner / harness adapter
const expected = collectExpectedEvents(recipe);   // [{ type, minCount, stepIndex }, ...]
const segs      = collectExpectedSegments(recipe); // [{ source, label, in_cwd?, stepIndex }, ...]
const scenarios = splitScenarios(recipe);         // RecipeStep[][] split at every setup* step
```

No npm install required — depends only on `ajv` (workspace-hoisted) and
Node built-ins (`node:fs`, `node:path`, `node:url`, `node:test`).

## CLI

`src/loader-cli.ts` prints a deterministic summary (step count, scenario
split, expected event/segment counts) so a developer can sanity-check
a recipe before committing it. The CLI does **not** spawn the adapter —
that is the eval-runner's job.

```bash
# from prototype/flow-probe/recipes/
node --experimental-strip-types --experimental-detect-module \
  src/loader-cli.ts --recipe sb-1.jsonl

# Cross-harness diff preview with adapter + runs-dir hint
node --experimental-strip-types --experimental-detect-module \
  src/loader-cli.ts --recipe sb-2.jsonl --adapter pi --runs-dir ./runs

# Strict mode — treat JSONL parse errors as fatal
node --experimental-strip-types --experimental-detect-module \
  src/loader-cli.ts --recipe sb-1.jsonl --strict-jsonl
```

## Adding a new recipe

1. Copy the closest existing JSONL (e.g. `sb-1.jsonl` for synthetic,
   `rw-1.jsonl` for real workflows) and rename it.
2. Edit the steps in place. Keep `step` as the only discriminator.
3. Validate locally:
   ```bash
   node --experimental-strip-types --experimental-detect-module \
     src/loader-cli.ts --recipe <new>.jsonl
   ```
4. Add a test case under `tests/loader.test.ts` if the recipe introduces
   a new step type or a new assertion pattern.
5. Cross-check `collectExpectedEvents` / `collectExpectedSegments`
   output to confirm the recipe exercises the events you care about.

## How the eval-runner consumes recipes

```
adapter (pi / hermes / …)
    │  reads recipe, executes steps, writes JSONL manifest
    ▼
runs/<harness>/<session_id>.jsonl   ← emitted per recipe run
    │
    ▼
flowprobe-eval-runner (EvalRunner.runAll)
    │  schema check · 14-event coverage · replay · privacy
    ▼
EvalReport (text / json / markdown)
```

1. The adapter (one per harness) reads a recipe with `loadRecipe`,
   applies each `setup*` step, sends each `user`/`issue` message,
   and emits FlowProbe events. `tool_def` steps extend the active tool
   set; `setup_repo` / `setup_dirs` materialise files on disk.
2. The adapter writes the resulting manifest as JSONL into
   `${runsDir}/<harness>/<session_id>.jsonl` (canonical-JSON +
   deterministic byte output).
3. `flowprobe-eval-runner` consumes that JSONL and runs the four
   core checks from `04-first-task-suite.md` §5:
   - **schema** — Ajv 2020-12 conformance against the manifest schema
   - **coverage** — 10 required events present + 4 optional events
     either present or recorded in `events_absent`
   - **replay** — 5/5 sha256 hash match (with the adapter wired in
     for byte-stable replay)
   - **privacy** — no raw text under non-`unrestricted` fields
4. Cross-harness diff compares two manifests side-by-side and
   enforces 8/8 field-group coverage per §5.2.

The recipe's assertion steps (`expect_event`, `expect_files_after`,
`expect_test_pass`, `expect_tools_count`, `expect_segment`) are the
recipe author's contract with the adapter — they translate directly
into the eval-runner's coverage check.

## Tests

```bash
# from prototype/flow-probe/recipes/
node --test --experimental-strip-types --experimental-detect-module \
  tests/*.test.ts

# typecheck
node scripts/typecheck.mjs

# full verify (typecheck + tests)
npm run verify --prefix .
```

18 tests cover:

- JSONL parser (3) — happy path, parse errors with line numbers, blank-line skipping
- All four shipped recipes load + validate (4)
- SB-1 14-event coverage (2)
- `validateRecipe` failure paths — unknown discriminator, missing required fields,
  non-enum event type, line-number alignment (4)
- `validateRecipe` happy paths — empty recipe, every legal step type (2)
- `collectExpectedEvents`, `collectExpectedSegments`, `splitScenarios` helpers (3)

## Caveats

- The recipe `user` step's `cwd` field is honoured only by adapters
  that support a per-turn working directory. SB-3 relies on it; other
  recipes omit it.
- `expect_files_after` asserts the *exact* full file contents. The
  adapter is responsible for emitting canonicalised writes (no
  trailing-whitespace differences, etc.).
- `setup_repo` / `setup_dirs` create files inside the adapter's
  working directory. The recipe author must use workspace-relative
  paths only — absolute paths are rejected by the schema's
  `propertyNames` constraint (no leading `/` or `C:\`).
- The loader is structural only. It does *not* enforce that a recipe
  actually exercises the events it claims to — that is the
  eval-runner's job once the adapter has emitted its JSONL.
