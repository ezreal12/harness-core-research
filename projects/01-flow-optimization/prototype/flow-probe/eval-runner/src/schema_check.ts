/*
 * schema_check.ts — JSONL manifest assembly + Ajv validation.
 *
 * The flowprobe adapters (pi, hermes, …) emit one canonicalised JSON
 * line per event into `${runsDir}/${harness}/${session_id}.jsonl`
 * (see `flowprobe-common/src/manifest_writer.ts`). The schema validator
 * in `flowprobe-schema/src/validator.ts` expects a single `Manifest`
 * object — an envelope (schema, session_id, harness, recipe, …) plus
 * an `events: Event[]` array. This module bridges the two formats.
 *
 * The first non-empty JSONL line may carry the envelope directly
 * (a line with `schema: "flowprobe.manifest/v1"` and top-level
 * envelope fields). When it does, we lift those fields out and treat
 * the remaining lines as event objects. When no envelope line is
 * present, we ask the caller to provide one via `envelopeHint`, or we
 * fabricate a minimal one from the JSONL header so the assembled
 * manifest still validates structurally (missing envelope fields will
 * surface as Ajv errors).
 *
 * Error lines are recorded with their 1-based JSONL line number so the
 * CLI report can pin-point the offending record.
 */

import { readFile } from "node:fs/promises";

import { validateManifest, type AjvError } from "../../schema/src/validator.ts";
import type { Event, Manifest } from "../../schema/src/types.ts";

import type { LocatedAjvError, SchemaResult } from "./types.ts";

const ENVELOPE_KEYS: readonly string[] = [
  "schema",
  "session_id",
  "harness",
  "harness_version",
  "recipe",
  "started_at",
  "flow_probe_version",
  "otel_mapping_version",
  "openinference_mapping_version",
  "environment",
  "spans",
  "trajectory",
];

/**
 * Returns true iff `obj` looks like the envelope half of a manifest
 * (carries at least one of the envelope-only keys and lacks `event_id`
 * / `type`, which would mark it as an event record).
 */
function looksLikeEnvelope(obj: unknown): obj is Partial<Manifest> {
  if (obj === null || typeof obj !== "object") return false;
  const record = obj as Record<string, unknown>;
  if (typeof record["event_id"] === "string") return false;
  if (typeof record["type"] === "string") return false;
  if (typeof record["payload"] === "object" && record["payload"] !== null) {
    return false;
  }
  let hasEnvelopeKey = false;
  for (const k of ENVELOPE_KEYS) {
    if (k in record) {
      hasEnvelopeKey = true;
      break;
    }
  }
  return hasEnvelopeKey;
}

function isPlainRecord(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

/**
 * Parse a single JSONL line. Returns either:
 *   - `{ ok: true, value }` on success
 *   - `{ ok: false, error }` when the line is not valid JSON
 *   - `{ ok: false, empty: true }` for blank lines (skipped)
 */
function parseLine(raw: string):
  | { ok: true; value: unknown }
  | { ok: false; empty: boolean; error: string } {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return { ok: false, empty: true, error: "empty line" };
  try {
    return { ok: true, value: JSON.parse(trimmed) };
  } catch (err) {
    return {
      ok: false,
      empty: false,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export interface AssembleOptions {
  /**
   * Caller-supplied envelope. Used when the JSONL file contains only
   * event lines (no envelope line at the top). Keys in `envelopeHint`
   * override any that may also appear on a discovered envelope line.
   */
  envelopeHint?: Partial<Manifest>;
  /**
   * When true, lines that look like envelopes but are not the first
   * line are reported as parse errors (they would corrupt the events
   * array). When false (default), only the first envelope-style line
   * is consumed; later ones are treated as events, which will then
   * fail Ajv's strict event-payload validation.
   */
  strictEnvelopes?: boolean;
}

export interface AssembledManifest {
  manifest: Manifest;
  envelopeLine: number | null;
  eventLines: number[];
  parseErrors: LocatedAjvError[];
  rawLines: number;
}

/**
 * Read a JSONL file and assemble a `Manifest` object suitable for
 * passing to `validateManifest`. Each JSONL line is recorded with its
 * 1-based offset so the caller can attribute Ajv errors back to the
 * originating file position.
 *
 * The function never throws — JSON parse errors are returned as
 * `LocatedAjvError` entries so the caller can keep going and surface
 * all problems in a single CLI invocation.
 */
export async function assembleManifest(
  jsonlPath: string,
  options: AssembleOptions = {},
): Promise<AssembledManifest> {
  const raw = await readFile(jsonlPath, "utf8");
  const lines = raw.split(/\r?\n/);

  const events: Event[] = [];
  const eventLines: number[] = [];
  let envelope: Partial<Manifest> | null = null;
  let envelopeLine: number | null = null;
  const parseErrors: LocatedAjvError[] = [];
  let parsedLines = 0;

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    const parsed = parseLine(lines[i] ?? "");
    if (!parsed.ok) {
      if (parsed.empty) continue;
      parseErrors.push({
        keyword: "json",
        instancePath: "",
        schemaPath: "",
        params: {},
        message: parsed.error,
        line: lineNum,
        eventType: null,
        eventId: null,
      } as LocatedAjvError);
      continue;
    }
    parsedLines += 1;
    const value = parsed.value;
    if (envelope === null && looksLikeEnvelope(value)) {
      envelope = value as Partial<Manifest>;
      envelopeLine = lineNum;
      continue;
    }
    if (!isPlainRecord(value)) {
      parseErrors.push({
        keyword: "type",
        instancePath: "",
        schemaPath: "",
        params: { type: typeof value },
        message: "JSONL line is not an object",
        line: lineNum,
        eventType: null,
        eventId: null,
      } as LocatedAjvError);
      continue;
    }
    if (options.strictEnvelopes && looksLikeEnvelope(value)) {
      parseErrors.push({
        keyword: "envelope",
        instancePath: "",
        schemaPath: "",
        params: {},
        message: "envelope line found after the first record",
        line: lineNum,
        eventType: null,
        eventId: null,
      } as LocatedAjvError);
      continue;
    }
    events.push(value as Event);
    eventLines.push(lineNum);
  }

  const merged: Partial<Manifest> = {
    ...(envelope ?? {}),
    ...(options.envelopeHint ?? {}),
    events,
  };

  // Manifest with `events` array; required envelope fields may still be
  // missing — Ajv will report them.
  const manifest = merged as Manifest;

  return {
    manifest,
    envelopeLine,
    eventLines,
    parseErrors,
    rawLines: parsedLines,
  };
}

/**
 * Validate every JSONL line in `jsonlPath` and return a `SchemaResult`
 * describing both assembly errors (JSON parse failures, missing
 * envelope) and Ajv validation errors against `flowprobe-schema`.
 *
 * `envelopeHint` is merged into the assembled manifest before
 * validation; useful when the JSONL contains only events (no envelope
 * line at the top) and the caller has the envelope from a sidecar
 * metadata file.
 */
export async function validateManifestFromJsonl(
  jsonlPath: string,
  envelopeHint?: Partial<Manifest>,
): Promise<SchemaResult> {
  const assembled = await assembleManifest(jsonlPath, { envelopeHint });
  const validated = validateManifest(assembled.manifest);
  return buildSchemaResult(
    assembled,
    validated.errors as AjvError[] | undefined,
    validated.valid,
  );
}

/**
 * Build a `SchemaResult` from a pre-assembled manifest + Ajv errors.
 * Used by `EvalRunner.runAll` to avoid re-reading the JSONL file when
 * the runner already called `assembleManifest`.
 */
export function buildSchemaResult(
  assembled: AssembledManifest,
  ajvErrors: AjvError[] | undefined,
  valid: boolean,
): SchemaResult {
  const errors: LocatedAjvError[] = [...assembled.parseErrors];
  if (valid) {
    return {
      valid: errors.length === 0,
      errors,
      parsedLines: assembled.rawLines,
      assembled: true,
    };
  }
  for (const e of ajvErrors ?? []) {
    errors.push(locateAjvError(e, assembled));
  }
  return {
    valid: false,
    errors,
    parsedLines: assembled.rawLines,
    assembled: true,
  };
}

function locateAjvError(
  e: AjvError,
  assembled: AssembledManifest,
): LocatedAjvError {
  const m = /^\/events\/(\d+)(?:\/|$)/.exec(e.instancePath);
  if (m && m[1] !== undefined) {
    const idx = Number.parseInt(m[1], 10);
    const line = assembled.eventLines[idx] ?? null;
    const evt = assembled.manifest.events[idx];
    return {
      ...e,
      line,
      eventType: evt?.type ?? null,
      eventId: typeof evt?.event_id === "string" ? evt.event_id : null,
    };
  }
  return {
    ...e,
    line: assembled.envelopeLine,
    eventType: null,
    eventId: null,
  };
}
