# flowprobe-eval-runner

The last verification layer of the FlowProbe prototype. It consumes the
JSONL session manifests emitted by the Pi and Hermes adapters and asserts
they meet the four contracts from
`references/round-1/04-first-task-suite.md` §5:

1. **Schema conformance** — every line is parseable, the assembled
   manifest validates against `flowprobe-schema`'s Ajv 2020-12 dialect,
   and every event matches its discriminated-union payload.
2. **14-event coverage** — the 10 required events all fire; the 4
   optional events are either present or recorded as absent via the
   `events_absent` envelope meta-field.
3. **Byte-stable replay** — five runs of the same recipe + adapter
   produce JSONL with the same sha256. Subprocess invocation is
   opt-in; the reference runner only hashes the input file and lets
   the user wire `adapterCmd` for real adapter replays.
4. **Privacy preservation** — every field whose effective
   `pii_policy` is `local-only` / `hash-only` / `aggregate-only`
   carries only redacted values (`[redacted]`, `sha256:…`, `<count:N>`,
   `[omitted]`).

The runner also surfaces an optional **cross-harness diff** (§5.2)
that compares two or more manifests side-by-side and asserts every
harness covers all 8 P0 field groups
(`source`, `provenance`, `role_and_priority`, `sensitivity`,
`transform`, `budget`, `cache`, `effect`).

## Layout

```
src/
  index.ts              barrel — re-exports the public surface
  runner.ts             EvalRunner class — runAll() entry point
  schema_check.ts       JSONL → Manifest assembly + Ajv validation
  event_coverage.ts     14-event coverage check
  replay_check.ts       byte-stable sha256 replay
  privacy_check.ts      raw-text leak detection
  cross_harness_diff.ts per-group / per-source comparison
  report.ts             text / json / markdown formatter
  cli.ts                `flow-probe-eval` command
  types.ts              public types + EvalReport envelope
tests/
  _fixtures.ts          schema-conformant Manifest builders
  schema_check.test.ts
  event_coverage.test.ts
  replay_check.test.ts
  privacy_check.test.ts
  cross_harness_diff.test.ts
  runner.test.ts
  cli.test.ts
```

## CLI usage

```bash
# Pass the JSONL produced by the Pi / Hermes adapter and emit a
# human-readable report.
node --experimental-strip-types --experimental-detect-module \
  src/cli.ts \
  --jsonl ./runs/pi/sess-001.jsonl \
  --format text

# Cross-harness diff: assemble pi + hermes manifests and require
# every harness to cover every field group.
node --experimental-strip-types --experimental-detect-module \
  src/cli.ts \
  --jsonl ./runs/pi/sess-001.jsonl \
  --jsonl-other pi=./runs/pi/sess-001.jsonl \
  --jsonl-other hermes=./runs/hermes/sess-001.jsonl \
  --format markdown

# Wire a real adapter for byte-stable replay verification.
# `--adapter-cmd` spawns the adapter once per replay; `--adapter-arg`
# appends one argument to the command vector (repeat for multi-arg
# invocations).
node --experimental-strip-types --experimental-detect-module \
  src/cli.ts \
  --jsonl ./runs/pi/sess-001.jsonl \
  --adapter-cmd node \
  --adapter-arg ../pi-adapter/scripts/replay.mjs \
  --adapter-arg --seed=42 \
  --replay-count 5
```

### Exit codes

| code | meaning |
|---|---|
| 0 | all checks passed |
| 1 | one or more checks failed (still pretty-prints the report) |
| 2 | invocation error (missing file, bad args, etc.) |

### Output formats

- `--format text` (default): human-readable, pipe-friendly
- `--format json`: machine-readable `EvalReport` (full schema)
- `--format markdown`: GitHub-flavoured — check table + violation
  rows for embedding in PR comments

## Programmatic API

```ts
import { EvalRunner, formatReport } from "flowprobe-eval-runner";

const runner = new EvalRunner();
const report = await runner.runAll("./runs/pi/sess-001.jsonl", {
  replayCount: 5,
  adapterCmd: {
    cmd: "node",
    args: ["../pi-adapter/scripts/replay.mjs"],
    outputPath: "./runs/pi/sess-001.replayed.jsonl",
  },
  crossHarness: [
    { harness: "pi",    manifest: piManifestObj    },
    { harness: "hermes", manifest: hermesManifestObj },
  ],
});

console.log(formatReport(report, "text"));
process.exit(report.pass ? 0 : 1);
```

Individual checks are exported too — `checkEventCoverage`,
`checkByteStableReplay`, `checkPrivacy`, `diffManifests` — so library
consumers can wire them into CI pipelines without the full
`EvalRunner`.

## Pass/fail criteria (from `04-first-task-suite.md` §5)

| Check | Pass condition |
|---|---|
| Schema (`schema_check.ts`) | All JSONL lines parse; assembled `Manifest` validates against `flowprobe-schema`'s Ajv schema; no envelope errors. |
| Coverage (`event_coverage.ts`) | 10 required events present; 4 optional events either present or declared in `events_absent`. |
| Replay (`replay_check.ts`) | 5/5 sha256 hashes of replay output match the input hash (with `FLOWPROBE_REPLAY_DETERMINISTIC=1`). |
| Privacy (`privacy_check.ts`) | No raw text under any field whose effective `pii_policy ≠ unrestricted`. |
| Cross-harness (`cross_harness_diff.ts`) | 8/8 field groups non-empty in Pi and Hermes (per §5.2). |

A failure in any of the four core checks flips `report.pass` to false.
The `summary` block lists which checks passed and which failed.

## How adapter tests integrate

The adapter packages (`pi-adapter`, `hermes-adapter`) emit JSONL to
`${FLOWPROBE_RUNS_DIR}/<harness>/<session_id>.jsonl` via the shared
`flowprobe-common/src/manifest_writer.ts` (canonical-JSON, deterministic
byte output, sha256-on-close).

The eval-runner consumes those files directly. A typical CI flow:

1. Run adapter under test against a fixture recipe (e.g. SB-1 in
   `references/round-1/04-first-task-suite.md`).
2. Wait for `manifest_writer.close()` to return its final sha256.
3. Spawn `flow-probe-eval --jsonl <path>` and assert exit 0.
4. For cross-harness reproducibility (§5.7), invoke the runner
   once per harness on the same recipe and require both reports to
   pass.

The replay subprocess (opt-in via `--adapter-cmd`) is the canonical way
to satisfy §5.1 byte-stable replay. Adapters that want CI-friendly
defaults can wire their own subprocess entry points and pass them via
`adapterCmd` in `EvalRunner.runAll`'s options.

## Local development

```bash
# Syntax check every .ts file in src/ and tests/.
npm run typecheck

# Run all tests.
npm test

# All-in-one (typecheck + tests).
npm run verify
```

Tests use only `node:test` and `node:assert/strict` (no Jest, no Mocha).
Run with `--experimental-strip-types --experimental-detect-module` so
`.ts` imports resolve under Node 22 LTS / Node 24.

## Limitations

- The cross-harness diff credits field-group coverage from event
  payloads (a loose proxy). Adapters that carry full segment bodies
  via the optional top-level `segments` field are credited more
  accurately.
- Privacy policy detection falls back to schema §8 defaults when the
  event has no explicit `payload.pii_policy`. Adapter authors should
  always set `pii_policy` on every event payload for the strictest
  enforcement.
- Byte-stable replay requires deterministic mock mode
  (`FLOWPROBE_REPLAY_DETERMINISTIC=1`). When `adapterCmd` is omitted,
  the runner trivially passes — wire up subprocess invocation in CI.
