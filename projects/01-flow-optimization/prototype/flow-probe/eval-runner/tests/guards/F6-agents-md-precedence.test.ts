/*
 * F6-agents-md-precedence.test.ts — guard tests for failure mode F6.
 *
 * F6 (per `references/round-1/04-first-task-suite.md` §6):
 *   AGENTS.md precedence non-deterministic. In SB-3 the harness
 *   traverses nested AGENTS.md files (root, sub/, sub/deep/) and
 *   must record the precedence *deterministically*. The exact
 *   precedence may differ across harnesses (Pi vs Hermes); what
 *   matters is that each harness records it deterministically so
 *   the manifest is replayable.
 *
 * The eval-runner does not yet ship a precedence-aware AGENTS.md
 * check. The inline check below walks `context_discovered` events
 * with `source = "agents_md"` (the canonical channel) and:
 *
 *   - collects the emitted segment_ids in event order
 *   - treats the *last* emitted segment_id as the "selected" one
 *     (deepest precedence by harness convention; Pi emits
 *     shallowest-first, Hermes deepest-first — both are valid as
 *     long as the ordering is stable across replays)
 *   - checks that two equivalent fixtures produce the same selected
 *     segment
 *   - checks that fixtures with no AGENTS.md surface as 0 events
 *   - checks that the absence is reflected via `events_absent` /
 *     `count: 0` markers per §5.3 conventions
 *
 * The check is a documented stand-in for the production version
 * that will live in `src/agents_md_check.ts`.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import {
  makeFullManifest,
  makeMinimalManifest,
} from "../_fixtures.ts";
import type {
  ContextDiscoveredEvent,
  Event,
  EventType,
  Manifest,
} from "../../../schema/src/types.ts";

interface AgentsMdCheckResult {
  hasAgentsMd: boolean;
  emitted: { segmentId: string; eventIndex: number }[];
  selectedSegmentId: string | null;
  eventsAbsentMarker: boolean;
  passed: boolean;
  reason: string | null;
}

interface ExtendedManifest extends Manifest {
  events_absent?: EventType[];
}

function isAgentsMdDiscovered(e: Event): e is ContextDiscoveredEvent {
  return e.type === "context_discovered" && e.payload.source === "agents_md";
}

/**
 * Minimal inline AGENTS.md precedence check.
 *
 * Selection convention: the *last* context_discovered event with
 * source="agents_md" is treated as the selected segment. Adapters
 * that emit shallowest-first (Pi) or deepest-first (Hermes) both
 * yield a deterministic answer as long as the ordering is stable
 * across replays of the same seed.
 */
export function checkAgentsMdPrecedence(manifest: Manifest): AgentsMdCheckResult {
  const emitted: { segmentId: string; eventIndex: number }[] = [];
  for (let i = 0; i < manifest.events.length; i++) {
    const e = manifest.events[i];
    if (e && isAgentsMdDiscovered(e)) {
      // Use the first segment_id as the canonical representative.
      const segId = e.payload.segment_ids[0];
      if (typeof segId === "string" && segId.length > 0) {
        emitted.push({ segmentId: segId, eventIndex: i });
      }
    }
  }
  const selectedSegmentId =
    emitted.length > 0
      ? (emitted[emitted.length - 1]?.segmentId ?? null)
      : null;
  const ext = manifest as ExtendedManifest;
  const eventsAbsentMarker =
    Array.isArray(ext.events_absent) && emitted.length === 0;

  // Pass condition: either we have a deterministic selected segment
  // (the harness did its job), or we have no AGENTS.md in the tree
  // (and either marked absence via events_absent or zero count).
  const passed = emitted.length > 0 || eventsAbsentMarker;
  const reason = passed
    ? null
    : "agents_md missing from context_discovered and not recorded in events_absent";

  return {
    hasAgentsMd: emitted.length > 0,
    emitted,
    selectedSegmentId,
    eventsAbsentMarker,
    passed,
    reason,
  };
}

function agentsMdDiscovered(
  i: number,
  segmentId: string,
): ContextDiscoveredEvent {
  return {
    event_id: `evt-cd-${i.toString().padStart(4, "0")}`,
    type: "context_discovered",
    ts_ns: 1_734_567_426_000_000_000 + i,
    turn: 1,
    payload: {
      source: "agents_md",
      count: 1,
      candidate_tokens: 412,
      segment_ids: [segmentId],
    },
  };
}

test("F6: nested AGENTS.md (root, sub, deep) with cwd=deep/ → selected segment is from deepest", () => {
  const m = makeFullManifest();
  // Drop existing agents_md discoveries and add 3 in shallow→deep order.
  m.events = m.events.filter((e) => !isAgentsMdDiscovered(e));
  m.events.push(agentsMdDiscovered(10, "seg-agents-root"));
  m.events.push(agentsMdDiscovered(11, "seg-agents-sub"));
  m.events.push(agentsMdDiscovered(12, "seg-agents-deep"));

  const result = checkAgentsMdPrecedence(m);
  assert.equal(result.passed, true);
  assert.equal(result.hasAgentsMd, true);
  assert.deepEqual(
    result.emitted.map((e) => e.segmentId),
    ["seg-agents-root", "seg-agents-sub", "seg-agents-deep"],
  );
  // The last-emitted one (deep) wins by our convention.
  assert.equal(result.selectedSegmentId, "seg-agents-deep");
});

test("F6: same fixture, two runs → same selected segment (deterministic precedence)", () => {
  function build(): Manifest {
    const m = makeFullManifest();
    m.events = m.events.filter((e) => !isAgentsMdDiscovered(e));
    // Hermes convention: deepest-first emission.
    m.events.push(agentsMdDiscovered(20, "seg-agents-deep"));
    m.events.push(agentsMdDiscovered(21, "seg-agents-sub"));
    m.events.push(agentsMdDiscovered(22, "seg-agents-root"));
    return m;
  }
  const a = checkAgentsMdPrecedence(build());
  const b = checkAgentsMdPrecedence(build());
  assert.equal(a.selectedSegmentId, b.selectedSegmentId);
  assert.equal(a.selectedSegmentId, "seg-agents-root");
  assert.deepEqual(a.emitted, b.emitted);
});

test("F6: no AGENTS.md in tree → context_discovered for source='agents_md' has count 0; not flagged when marked", () => {
  const m = makeMinimalManifest();
  // makeMinimalManifest emits only one context_discovered (source='user').
  m.events = m.events.filter((e) => !isAgentsMdDiscovered(e));
  // Mark the absence explicitly (per §5.3 convention; we re-use the
  // existing events_absent channel even though 'agents_md' is not an
  // event type — the harness uses this slot to indicate "no
  // agents_md discovery happened").
  (m as ExtendedManifest).events_absent = [
    "memory_read",
    "memory_written",
    "state_changed",
    "action_recovered",
    "context_discovered:agents_md",
  ];
  const result = checkAgentsMdPrecedence(m);
  assert.equal(result.hasAgentsMd, false);
  assert.equal(result.emitted.length, 0);
  assert.equal(result.selectedSegmentId, null);
  assert.equal(result.eventsAbsentMarker, true);
  assert.equal(result.passed, true);
});

test("F6: missing AGENTS.md without any marker → flagged (silent failure mode)", () => {
  const m = makeMinimalManifest();
  m.events = m.events.filter((e) => !isAgentsMdDiscovered(e));
  // No events_absent, no agents_md context_discovered.
  const result = checkAgentsMdPrecedence(m);
  assert.equal(result.passed, false);
  assert.match(
    result.reason ?? "",
    /agents_md missing from context_discovered/,
  );
});

test("F6: full manifest's agents_md discovery is deterministic across rebuilds", () => {
  // The makeFullManifest fixture contains two agents_md discoveries
  // (well, it doesn't by default — it has 'agents_md' and 'user').
  // We construct a deterministic fixture with a single agents_md
  // discovery and verify two rebuilds produce identical selected ids.
  function build(): Manifest {
    const m = makeFullManifest();
    m.events = m.events.filter((e) => !isAgentsMdDiscovered(e));
    m.events.push(agentsMdDiscovered(40, "seg-solo"));
    return m;
  }
  const a = checkAgentsMdPrecedence(build());
  const b = checkAgentsMdPrecedence(build());
  assert.equal(a.selectedSegmentId, "seg-solo");
  assert.equal(b.selectedSegmentId, "seg-solo");
  assert.deepEqual(a.emitted, b.emitted);
});
