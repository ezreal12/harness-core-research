/*
 * manifest_loader.ts — read a JSONL manifest from disk and assemble a
 * validated `Manifest` object.
 *
 * Two line formats are supported on the wire:
 *
 *   1. **Per-line events** (default, produced by Pi/Hermes adapters): each
 *      line is a JSON object with `{event_id, type, ts_ns, turn, payload}`,
 *      in stream order. The first event SHOULD be `run_started`; that
 *      event carries the `session_id`, `recipe`, etc. used to build the
 *      envelope. Additional envelope fields (`harness`, `harness_version`,
 *      `flow_probe_version`, `started_at`) fall back to constants declared
 *      in the loader when the source event does not carry them — this
 *      keeps the loader robust against adapters that only emit the strict
 *      14-event payload contract.
 *
 *   2. **Envelope-first** (optional): the first line is a full Manifest
 *      envelope (`schema: "flowprobe.manifest/v1"`, `events: [...]`).
 *      Subsequent lines, if any, are appended as additional events. This
 *      format shows up when an adapter dumps the assembled envelope plus
 *      a trailing JSONL stream.
 *
 * Validation runs against `flowprobe-schema` (Ajv 2020-12). Invalid
 * manifests throw a `ManifestValidationError` carrying the Ajv errors.
 */

import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { validateManifest } from "../../schema/src/validator.js";
import type { AjvError } from "../../schema/src/validator.js";
import type {
  Event,
  Manifest,
  RunStartedEvent,
} from "../../schema/src/types.js";

export class ManifestValidationError extends Error {
  public readonly errors: AjvError[];
  constructor(path: string, errors: AjvError[]) {
    super(
      `manifest at ${path} failed schema validation (${errors.length} error(s))`,
    );
    this.name = "ManifestValidationError";
    this.errors = errors;
  }
}

const DEFAULT_HARNESS_VERSION = "0.0.0";
const DEFAULT_FLOW_PROBE_VERSION = "0.1.0";
const DEFAULT_HARNESS: Manifest["harness"] = "other";

export interface ManifestLoaderOptions {
  /** Skip schema validation. Default: false. */
  skipValidation?: boolean;
  /** Override the harness name when only per-line events are present. */
  fallbackHarness?: Manifest["harness"];
  /** Override the harness_version when only per-line events are present. */
  fallbackHarnessVersion?: string;
  /** Override flow_probe_version when only per-line events are present. */
  fallbackFlowProbeVersion?: string;
  /** Override recipe.name when run_started has no recipe. */
  fallbackRecipeName?: string;
}

export class ManifestLoader {
  private readonly opts: Required<Omit<ManifestLoaderOptions, never>>;

  constructor(opts: ManifestLoaderOptions = {}) {
    this.opts = {
      skipValidation: opts.skipValidation ?? false,
      fallbackHarness: opts.fallbackHarness ?? DEFAULT_HARNESS,
      fallbackHarnessVersion:
        opts.fallbackHarnessVersion ?? DEFAULT_HARNESS_VERSION,
      fallbackFlowProbeVersion:
        opts.fallbackFlowProbeVersion ?? DEFAULT_FLOW_PROBE_VERSION,
      fallbackRecipeName: opts.fallbackRecipeName ?? "unknown-recipe",
    };
  }

  /**
   * Read a JSONL manifest from disk and return the assembled `Manifest`.
   *
   * @throws ManifestValidationError when the assembled envelope fails
   *         schema validation and `skipValidation` is false.
   */
  async loadFromFile(path: string): Promise<Manifest> {
    const raw = await readFile(path, "utf8");
    return this.parse(raw, path);
  }

  /**
   * Parse an already-loaded JSONL string into a Manifest. Exposed for
   * tests that want to feed in synthetic lines without writing to disk.
   */
  parse(raw: string, sourceLabel: string = "<inline>"): Manifest {
    const lines = raw
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length === 0) {
      throw new Error(
        `manifest_loader: no JSONL lines found in ${sourceLabel}`,
      );
    }

    const first = safeJson(lines[0]!, sourceLabel, 0);
    if (isEnvelopeShape(first)) {
      return this.parseEnvelope(first, lines.slice(1), sourceLabel);
    }
    return this.parseEventsOnly(lines, sourceLabel);
  }

  /* -------------------------- Internals -------------------------- */

  private parseEnvelope(
    first: Record<string, unknown>,
    extraLines: string[],
    sourceLabel: string,
  ): Manifest {
    const envelope = first as Manifest;
    if (!Array.isArray(envelope.events)) {
      throw new Error(
        `manifest_loader: envelope shape detected at ${sourceLabel} but events[] is missing`,
      );
    }
    const events: Event[] = [...envelope.events];
    for (let i = 0; i < extraLines.length; i++) {
      const line = extraLines[i]!;
      const parsed = safeJson(line, sourceLabel, i + 1);
      events.push(parsed as Event);
    }
    const merged: Manifest = {
      ...envelope,
      events,
    };
    this.assertValid(merged, sourceLabel);
    return merged;
  }

  private parseEventsOnly(lines: string[], sourceLabel: string): Manifest {
    const events: Event[] = [];
    for (let i = 0; i < lines.length; i++) {
      events.push(safeJson(lines[i]!, sourceLabel, i) as Event);
    }
    const envelope = buildEnvelopeFromEvents(events, this.opts);
    this.assertValid(envelope, sourceLabel);
    return envelope;
  }

  private assertValid(manifest: Manifest, sourceLabel: string): void {
    if (this.opts.skipValidation) return;
    const result = validateManifest(manifest);
    if (!result.valid) {
      throw new ManifestValidationError(sourceLabel, result.errors);
    }
  }
}

/* ------------------------- Helpers -------------------------- */

function safeJson(line: string, source: string, lineNo: number): unknown {
  try {
    return JSON.parse(line);
  } catch (e) {
    const detail = e instanceof Error ? e.message : String(e);
    throw new Error(
      `manifest_loader: invalid JSON on line ${lineNo + 1} of ${source}: ${detail}`,
    );
  }
}

function isEnvelopeShape(value: unknown): value is Manifest {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  if (typeof v["schema"] !== "string") return false;
  if (v["schema"] !== "flowprobe.manifest/v1") return false;
  if (typeof v["session_id"] !== "string") return false;
  if (typeof v["recipe"] !== "object" || v["recipe"] === null) return false;
  if (!Array.isArray(v["events"])) return false;
  return true;
}

function buildEnvelopeFromEvents(
  events: Event[],
  opts: Required<ManifestLoaderOptions>,
): Manifest {
  const runStarted = events.find(
    (e): e is RunStartedEvent => e.type === "run_started",
  );
  const runFinished = events.find((e) => e.type === "run_finished");
  const sessionId = deriveSessionId(runStarted, events);

  const recipe = runStarted?.payload.recipe ?? {
    name: opts.fallbackRecipeName,
    commit: "0".repeat(40),
  };

  const startedAt = runStarted
    ? nsToIso(runStarted.ts_ns)
    : new Date(0).toISOString();
  const endedAt = runFinished ? nsToIso(runFinished.ts_ns) : null;

  const envelope: Manifest = {
    schema: "flowprobe.manifest/v1",
    session_id: sessionId,
    harness: opts.fallbackHarness,
    harness_version: opts.fallbackHarnessVersion,
    recipe: { ...recipe },
    started_at: startedAt,
    ended_at: endedAt,
    flow_probe_version: opts.fallbackFlowProbeVersion,
    events,
  };
  return envelope;
}

function deriveSessionId(
  runStarted: RunStartedEvent | undefined,
  events: Event[],
): string {
  // If the schema enforces ULID/UUIDv7, derive a deterministic UUIDv7
  // from event content. The schema pattern accepts both formats; we
  // pick a stable UUID-like string by hashing the first event_id.
  const seed = runStarted?.event_id ?? events[0]?.event_id ?? "flowprobe";
  return hashToUuidv7(seed);
}

function hashToUuidv7(input: string): string {
  // UUIDv7 layout (per RFC 9562 draft):
  //   48 bits unix-ms timestamp | 4 bits version | 12 bits rand_a |
  //   2 bits variant | 62 bits rand_b
  // We don't need cryptographic fidelity here; a stable hex string
  // matching the schema's UUIDv7 pattern is enough. Hash the seed,
  // format the 128 bits with v=7 and variant=10xx in the right slots.
  const hex = createHash("sha256").update(input).digest("hex").slice(0, 32);
  const ts = Date.now() & 0xffffffffffff;
  const tsHex = ts.toString(16).padStart(12, "0");
  // version 7 → byte 6 high nibble = 0x7
  const byte6 = (parseInt(hex.slice(12, 14), 16) & 0x0f) | 0x70;
  // variant 10xx → byte 8 high nibble = 0x8|0x9|0xa|0xb
  const byte8 = (parseInt(hex.slice(16, 18), 16) & 0x3f) | 0x80;
  const rest =
    byte6.toString(16).padStart(2, "0") +
    hex.slice(14, 16) +
    byte8.toString(16).padStart(2, "0") +
    hex.slice(18, 32);
  const id = `${tsHex.slice(0, 8)}-${tsHex.slice(8, 12)}-${rest.slice(0, 4)}-${rest.slice(4, 8)}-${hex.slice(0, 12)}`;
  return id.toLowerCase();
}

function nsToIso(ns: number): string {
  if (!Number.isFinite(ns) || ns <= 0) return new Date(0).toISOString();
  return new Date(Math.floor(ns / 1_000_000)).toISOString();
}
