import type { Manifest } from "../../schema/src/types.ts";
/**
 * Build a Pi manifest for a single-turn "edit README" task. Mirrors the
 * JSONL produced by `pi-adapter/tests/extension.test.ts` first case but
 * as a fully-resolved `Manifest` (not a JSONL). Covers all 8 field
 * groups; coverage check should pass (10 required + 4 optional marked).
 */
export declare function buildPiFixture(): Manifest;
/**
 * Build a Hermes manifest for the same task. Differences vs Pi:
 *   - uses `claude_md` as the project-rules source label
 *   - emits `memory_read` / `memory_written` (Hermes has a memory module)
 *   - emits `state_changed`
 *   - `harness_version` is Hermes', not Pi's
 *
 * This fixture exists so `cross_harness_diff` has at least 2 inputs.
 */
export declare function buildHermesFixture(): Manifest;
/** Reset the in-process event_id counter (used by repeat-fixture tests). */
export declare function resetFixtureCounter(): void;
//# sourceMappingURL=_fixtures.d.ts.map