# FlowProbe integration smoke tests

End-to-end smoke tests that exercise **all 10 FlowProbe packages**
together. This is the final integration step before the prototype can be
demoed.

```
integration/
├── package.json
├── tsconfig.json
├── README.md                          (this file)
├── src/
│   ├── _lib.ts                        shared subprocess + Pi-adapter helpers
│   └── _fixtures.ts                   programmatic Pi + Hermes manifests
├── tests/
│   ├── smoke.test.ts                  end-to-end (mock-server → adapter → eval)
│   ├── byte-stable.test.ts            §5.1 structural equality across 5 runs
│   └── cross-harness.test.ts          §5.2 field-group coverage matrix
└── scripts/
    ├── register_loader.mjs            Node ESM loader to remap .js → .ts
    ├── ts_resolve_hook.mjs            (copied from replay-engine)
    └── run-smoke.mjs                  CLI smoke runner
```

## Why a separate package

The integration tests are deliberately split out of the per-package
test suites so that:

- a regression in package A does not silently fail a smoke run that
  lives inside A's tests directory,
- the smoke runner can write one canonical `smoke-report.json` that
  `scripts/run-smoke.mjs` reads and pretty-prints regardless of the
  underlying `node:test` exit code, and
- byte-stable and cross-harness checks live next to the package they
  validate (`FLOWPROBE_INTEGRATION_VERBOSE=1` enables detailed logging).

## How to run

From `prototype/flow-probe/integration/` (the workspace root for this
package):

| Command                       | What it runs                                         |
| ----------------------------- | ---------------------------------------------------- |
| `npm run integration`         | The full smoke test (`tests/smoke.test.ts`)          |
| `npm run smoke`               | Same, via `scripts/run-smoke.mjs` (pretty summary)  |
| `npm run smoke:verbose`       | Same, with verbose logging and `spec` reporter       |
| `npm run byte-stable`         | §5.1 byte-stable replay test                        |
| `npm run cross-harness`       | §5.2 cross-harness field-group coverage test        |
| `npm test`                    | All three test files via `node --test`               |

Or directly:

```sh
node --import ./scripts/register_loader.mjs --experimental-strip-types \
     --test tests/smoke.test.ts
```

The `--import ./scripts/register_loader.mjs` hook remaps `.js` import
specifiers in `.ts` source files to their `.ts` counterparts on disk
(needed because `pi-adapter`, `replay-engine`, and `common` use
NodeNext `.js` extensions in their source — same convention as
`replay-engine/scripts/register_loader.mjs`).

## Expected output (PASS)

```
=== FlowProbe integration smoke ===
[runner] cwd: …/prototype/flow-probe/integration
[runner] cmd: node --import ./scripts/register_loader.mjs --experimental-strip-types --test tests/smoke.test.ts

=== Result ===
[runner] report: <LOCAL_PATH>\AppData\Local\Temp\fp-int-AbCdEf\smoke-report.json
[runner] pass:   PASS (duration=4321 ms, checks=7)
  ✓ adapter-emits-jsonl: JSONL at …\runs\pi\01HZX….jsonl contains 7 events (need ≥ 6)
  ✓ schema-validation: assembled=true, parsed=7
  ✓ event-coverage: covered 10/14; requiredMissing=(none); optionalUnmarked=(none)
  ✓ privacy-check: scanned 7 lines; clean
  ✓ replay-engine-remove: removing segment 'seg-user' (of 2) → …\runs\replay\01HZX…-remove-1-….jsonl (8 events, exit=0)
  ✓ eval-runner-on-replay: schema=true coverage=true replay=true privacy=true
  ✓ cross-harness-diff: pi: pi,hermes; tokens: {"pi":430,"hermes":514}; groups: source,provenance,role_and_priority,sensitivity,transform,budget,cache,effect

=== Artifacts ===
  adapter JSONL : …\runs\pi\01HZX….jsonl
  replay JSONL  : …\runs\replay\01HZX…-remove-1-….jsonl

=== Summary ===
  total checks : 7
  passed       : 7
  failed       : 0

FlowProbe smoke PASSED (test exit=0, report pass=true)
```

Exit code: **0**.

## What the smoke test exercises

`tests/smoke.test.ts` walks the full pipeline:

1. **Boot `mock-server`** — forks `../mock-server/src/cli.ts` on port
   19999 with `--seed 0 --deterministic` and waits for `/health` to
   return 200.
2. **Run the Pi adapter** — drives `FlowProbeExtension` in-process
   through one representative session, emitting 7 events into
   `${tmp}/runs/pi/${sessionId}.jsonl` (≥ 6 required).
3. **Schema validation** — `eval-runner/src/schema_check.ts::validateManifestFromJsonl`.
4. **Event coverage** — `eval-runner/src/event_coverage.ts::checkEventCoverage`
   plus an envelope-aware manifest assembly step.
5. **Privacy check** — `eval-runner/src/privacy_check.ts::checkPrivacy`.
6. **Replay engine** — forks `../replay-engine/src/cli.ts` with
   `--remove seg-user --mock-url …/v1`, captures the produced
   `${tmp}/runs/replay/…jsonl`.
7. **Eval-runner on replay** — `EvalRunner::runAll` over the replay
   JSONL with `replayCount=1` (subprocess replay is the suite's job;
   the runner hashes the file we already produced).
8. **Cross-harness diff** — programmatic Pi + Hermes manifests flow
   through `eval-runner/src/cross_harness_diff.ts::diffManifests`. All
   8 LANDSCAPE §3.1 field groups must be covered by both harnesses.
9. **Final report** — `smoke-report.json` written to `${tmp}/`.
10. **Cleanup** — mock-server killed, tmp dir removed.

The test passes iff all 7 individual checks pass.

## `tests/byte-stable.test.ts` (§5.1)

Boots `mock-server --seed 42 --deterministic` once, drives the Pi
adapter 5 times, then asserts:

- all 5 JSONLs contain ≥ 6 events,
- all 5 structural snapshots (segment hashes, included tokens,
  model_call_count, tool names, source enums, system_prompt_hash)
  match the first snapshot,
- spot-checks: `model_call_count == 1`, `included_tokens > 0`,
  `user` source observed, ≥ 1 tool emitted.

**Why structural, not raw bytes?** ULIDs (`common/hash.ts::ulid`) use
`Date.now()` and `ts_ns` is `process.hrtime.bigint()` + epoch. Across 5
runs both differ, so raw SHA-256 cannot match. Per the rubric, what
must be stable is the *cache prefix / token count / call count*, which
is exactly what the structural snapshot compares.

Pinning the clock would make raw bytes match — that's a follow-up for a
later round (would require a `FLOWPROBE_REPLAY_DETERMINISTIC` clock hook
in `common/hash.ts` + `pi-adapter/src/event_emitter.ts`).

## `tests/cross-harness.test.ts` (§5.2)

Loads programmatic Pi + Hermes manifests from
`src/_fixtures.ts::buildPiFixture` / `buildHermesFixture` and runs
`diffManifests`. Asserts:

- `FIELD_GROUPS` × all harnesses = all green,
- source-enum coverage matrix is non-empty with boolean cells,
- per-harness `included_tokens` > 0,
- spot-checks: `user` covered by both, `memory` covered by Hermes only.

The fixtures are in-memory (no on-disk `recipes/*.jsonl` required)
because the `recipes/` package is currently empty in this scaffold.

## Known limitations

- **Only the Pi adapter is exercised end-to-end.** The other four
  adapters (hermes, cursor, opencode, codex) currently have empty
  `src/` directories. The cross-harness check uses programmatic Hermes
  fixtures because the Python hermes-adapter is not yet wired in.
- **No real wire-format validation against OpenAI / Anthropic** — the
  mock-server is OpenAI-compatible; the Responses API path is
  exercised as a single request/reply cycle.
- **Clock is not pinned** — `byte-stable.test.ts` compares structural
  snapshots, not raw JSONL bytes. This is documented in the test file
  header.
- **`recipes/sb-1.jsonl` is generated in-memory** rather than loaded
  from disk. The recipes package currently has only `package.json` and
  `tsconfig.json`; materialising the fixture from `drivePiAdapter` is
  equivalent for the smoke test's purposes.
- **Replay timeout is the eval-runner default (30 s)** — when the
  mock-server is busy or the system is slow, this can blow up the
  smoke run. Tune via `EvalRunner::runAll({ replayTimeoutMs: … })` if
  CI flakes.

## Cleanup

The smoke runner removes its tmp workspace in `after()`. On a hard
crash the directory is left behind (PowerShell `fp-int-*` directories
under `%TEMP%`); remove with:

```sh
Remove-Item -Recurse -Force "$env:TEMP\fp-int-*"
```