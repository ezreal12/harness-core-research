/*
 * event_coverage.ts — 14-event coverage check.
 *
 * Per `references/round-1/04-first-task-suite.md` §5.3:
 *
 *   - Required events (must appear in every complete run):
 *       run_started, context_discovered, context_transformed,
 *       model_requested, model_completed, tool_planned, tool_started,
 *       tool_completed, action_committed, run_finished
 *
 *   - Optional events (may be absent, but absence must be *recorded*
 *     via a top-level `events_absent` array on the manifest envelope):
 *       memory_read, memory_written, state_changed, action_recovered
 *
 * The runner reports both lists separately, plus an `optionalAbsentUnmarked`
 * list — optional events absent from `events[]` but not declared in
 * `events_absent`. §5.3 calls this the silent-failure case and demands
 * the suite flag it explicitly.
 */

import type { EventType, Manifest } from "../../schema/src/types.ts";
import {
  OPTIONAL_EVENTS,
  REQUIRED_EVENTS,
  type CoverageResult,
} from "./types.ts";

interface RawEnvelope {
  events_absent?: unknown;
  absent_events?: unknown;
}

function readAbsentList(manifest: Manifest): Set<EventType> {
  const candidates: unknown[] = [];
  const peek = manifest as Manifest & RawEnvelope;
  if (Array.isArray(peek.events_absent)) candidates.push(...peek.events_absent);
  if (Array.isArray(peek.absent_events)) candidates.push(...peek.absent_events);
  const out = new Set<EventType>();
  for (const item of candidates) {
    if (typeof item === "string" && isEventType(item)) {
      out.add(item);
    }
  }
  return out;
}

function isEventType(s: string): s is EventType {
  return (
    REQUIRED_EVENTS.includes(s as EventType) ||
    OPTIONAL_EVENTS.includes(s as EventType)
  );
}

/**
 * Tally required and optional event types present in `manifest.events`.
 * Optional events absent from `events[]` are split into `marked` (also
 * present in the envelope's `events_absent` list) and `unmarked`
 * (silent absence — flagged by the runner).
 */
export function checkEventCoverage(manifest: Manifest): CoverageResult {
  const present = new Set<EventType>();
  for (const evt of manifest.events) {
    if (typeof evt?.type === "string") present.add(evt.type as EventType);
  }

  const absentList = readAbsentList(manifest);

  const requiredCovered: EventType[] = [];
  const requiredAbsent: EventType[] = [];
  for (const t of REQUIRED_EVENTS) {
    if (present.has(t)) requiredCovered.push(t);
    else requiredAbsent.push(t);
  }

  const optionalCovered: EventType[] = [];
  const optionalAbsent: EventType[] = [];
  const optionalAbsentMarked: EventType[] = [];
  const optionalAbsentUnmarked: EventType[] = [];
  for (const t of OPTIONAL_EVENTS) {
    if (present.has(t)) {
      optionalCovered.push(t);
    } else {
      optionalAbsent.push(t);
      if (absentList.has(t)) optionalAbsentMarked.push(t);
      else optionalAbsentUnmarked.push(t);
    }
  }

  const covered: EventType[] = [...requiredCovered, ...optionalCovered];
  const absent: EventType[] = [...requiredAbsent, ...optionalAbsent];

  return {
    requiredCovered,
    requiredAbsent,
    optionalCovered,
    optionalAbsent,
    optionalAbsentMarked,
    optionalAbsentUnmarked,
    covered,
    absent,
    passed: requiredAbsent.length === 0 && optionalAbsentUnmarked.length === 0,
  };
}
