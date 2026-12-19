import { type AjvError } from "../../schema/src/validator.ts";
import type { Manifest } from "../../schema/src/types.ts";
import type { LocatedAjvError, SchemaResult } from "./types.ts";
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
export declare function assembleManifest(jsonlPath: string, options?: AssembleOptions): Promise<AssembledManifest>;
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
export declare function validateManifestFromJsonl(jsonlPath: string, envelopeHint?: Partial<Manifest>): Promise<SchemaResult>;
/**
 * Build a `SchemaResult` from a pre-assembled manifest + Ajv errors.
 * Used by `EvalRunner.runAll` to avoid re-reading the JSONL file when
 * the runner already called `assembleManifest`.
 */
export declare function buildSchemaResult(assembled: AssembledManifest, ajvErrors: AjvError[] | undefined, valid: boolean): SchemaResult;
//# sourceMappingURL=schema_check.d.ts.map