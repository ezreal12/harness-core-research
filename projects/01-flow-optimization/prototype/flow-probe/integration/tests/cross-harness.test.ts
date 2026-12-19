/*
 * cross-harness.test.ts — §5.2 cross-harness field-group coverage.
 *
 * Loads one manifest per harness from a fixture (built programmatically
 * in `src/_fixtures.ts`) and runs `eval-runner/src/cross_harness_diff.ts`
 * to verify:
 *
 *   - All 8 P0 field groups (LANDSCAPE §3.1: source / provenance /
 *     role_and_priority / sensitivity / transform / budget / cache /
 *     effect) are covered by every harness.
 *   - The source-enum coverage matrix is computed (every observed
 *     source value × every harness).
 *
 * The byte-stable and cross-harness test work in concert: byte-stable
 * proves that *one* harness is reproducible, cross-harness proves that
 * all harnesses cover the same axes for the same task.
 */

import { describe,
  it,
} from "node:test";
import assert from "node:assert/strict";

import { diffManifests } from "../../eval-runner/src/cross_harness_diff.ts";
import { FIELD_GROUPS } from "../../eval-runner/src/types.ts";
import type { CrossHarnessDiff } from "../../eval-runner/src/types.ts";

import {
  buildHermesFixture,
  buildPiFixture,
  resetFixtureCounter,
} from "../src/_fixtures.ts";

function assertGroupsAllCovered(diff: CrossHarnessDiff): void {
  for (const group of FIELD_GROUPS) {
    const row = diff.fieldGroupCoverage[group];
    assert.ok(row, `field group '${group}' not present in coverage table`);
    for (const harness of diff.harnesses) {
      const cell = row[harness];
      assert.ok(cell, `field group '${group}' missing cell for '${harness}'`);
      assert.equal(
        cell.covered,
        true,
        `field group '${group}' not covered by '${harness}' ` +
          `(covered=${cell.covered}, fieldsObserved=${cell.fieldsObserved})`,
      );
    }
  }
}

describe("FlowProbe cross-harness field-group coverage (§5.2)", () => {
  it("Pi + Hermes cover all 8 field groups (programmatic fixtures)", () => {
    resetFixtureCounter();
    const pi = buildPiFixture();
    const hermes = buildHermesFixture();

    const diff = diffManifests([
      { harness: "pi", manifest: pi },
      { harness: "hermes", manifest: hermes },
    ]);

    assert.equal(diff.harnesses.length, 2);
    assert.deepEqual(diff.harnesses, ["pi", "hermes"]);
    assertGroupsAllCovered(diff);
    assert.equal(
      diff.passed,
      true,
      `cross-harness diff.passed should be true; notes=${diff.notes.join("; ")}`,
    );
  });

  it("source-enum coverage matrix contains every observed source × every harness", () => {
    resetFixtureCounter();
    const pi = buildPiFixture();
    const hermes = buildHermesFixture();
    const diff = diffManifests([
      { harness: "pi", manifest: pi },
      { harness: "hermes", manifest: hermes },
    ]);

    // The matrix is keyed by source enum value, then by harness.
    assert.ok(
      Object.keys(diff.sourceEnumCoverage).length > 0,
      `source-enum coverage matrix should be non-empty`,
    );

    // Pi emits agents_md + user; Hermes emits claude_md + memory.
    // Both should appear, each with a boolean flag per harness.
    const sources = Object.keys(diff.sourceEnumCoverage);
    for (const src of sources) {
      for (const harness of diff.harnesses) {
        assert.equal(
          typeof diff.sourceEnumCoverage[src]![harness],
          "boolean",
          `source coverage[${src}][${harness}] must be boolean`,
        );
      }
    }
    // Spot-check: `user` source is observed by both fixtures.
    assert.ok(
      diff.sourceEnumCoverage["user"] !== undefined,
      `source 'user' should appear in matrix`,
    );
    assert.equal(
      diff.sourceEnumCoverage["user"]!["pi"],
      true,
      `source 'user' must be covered by pi fixture`,
    );
    // Hermes-specific sources (memory, claude_md) differ from Pi (agents_md).
    assert.ok(
      diff.sourceEnumCoverage["memory"] !== undefined,
      `source 'memory' should appear in matrix (Hermes-specific)`,
    );
    assert.equal(
      diff.sourceEnumCoverage["memory"]!["hermes"],
      true,
      `source 'memory' must be covered by hermes fixture`,
    );
  });

  it("per-harness token totals are positive", () => {
    resetFixtureCounter();
    const pi = buildPiFixture();
    const hermes = buildHermesFixture();
    const diff = diffManifests([
      { harness: "pi", manifest: pi },
      { harness: "hermes", manifest: hermes },
    ]);
    assert.ok(diff.tokens["pi"]! > 0, `pi tokens should be > 0, got ${diff.tokens["pi"]}`);
    assert.ok(
      diff.tokens["hermes"]! > 0,
      `hermes tokens should be > 0, got ${diff.tokens["hermes"]}`,
    );
  });
});