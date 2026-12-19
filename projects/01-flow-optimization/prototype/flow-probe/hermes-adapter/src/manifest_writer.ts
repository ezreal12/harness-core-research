/*
 * manifest_writer.ts — local Windows-compatible JSONL sink.
 *
 * Why a local copy? The FlowProbe common package's ManifestWriter opens
 * the output file in append-only mode and then reads it back during
 * `close()` to compute the closing sha256. On Linux that's fine; on
 * Windows, mode "a" disallows reads and `close()` fails with EBADF.
 *
 * We cannot fix the common package from this adapter (project scope is
 * hermes-adapter only), so we re-implement the same wire format (one
 * canonical-JSON line per write) with a Windows-safe handle. The
 * canonical-JSON encoding is also inlined here — the common canonicalize
 * implementation is small (RFC 8785) and pulling it in keeps the adapter
 * independent of the common package's `.js`-extension import convention.
 *
 * Concurrency: writes are serialised through a single promise chain to
 * guarantee no line interleaving when callers fire `write()` in parallel.
 */

import { createHash } from "node:crypto";
import { mkdir, open, type FileHandle } from "node:fs/promises";
import { isAbsolute, resolve } from "node:path";

export interface ManifestWriterOptions {
  runsDir: string;
  harness: string;
  sessionId: string;
}

const KEY_BYTES = (a: string, b: string): number => {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
};

function sortKeys<T>(value: T): T {
  if (Array.isArray(value)) {
    const out: unknown[] = new Array(value.length);
    for (let i = 0; i < value.length; i++) out[i] = sortKeys((value as unknown[])[i]);
    return out as unknown as T;
  }
  if (value !== null && typeof value === "object") {
    const src = value as Record<string, unknown>;
    const keys = Object.keys(src).sort(KEY_BYTES);
    const sorted: Record<string, unknown> = {};
    for (const k of keys) {
      const v = src[k];
      if (v === undefined) continue;
      sorted[k] = sortKeys(v);
    }
    return sorted as unknown as T;
  }
  return value;
}

function encodeNumber(n: number): string {
  if (!Number.isFinite(n)) {
    throw new TypeError(`canonical_json: non-finite number (${String(n)})`);
  }
  if (Object.is(n, -0)) return "0";
  if (Number.isInteger(n) && Math.abs(n) < Number.MAX_SAFE_INTEGER) {
    return n.toString();
  }
  return JSON.stringify(n) as string;
}

function encodeValue(value: unknown): string {
  if (value === null) return "null";
  if (value === undefined) {
    throw new TypeError("canonical_json: top-level undefined is not valid JSON");
  }
  const t = typeof value;
  if (t === "boolean") return value ? "true" : "false";
  if (t === "number") return encodeNumber(value as number);
  if (t === "string") return JSON.stringify(value as string);
  if (t === "bigint" || t === "symbol" || t === "function") {
    throw new TypeError(`canonical_json: ${t} is not representable`);
  }
  if (Array.isArray(value)) {
    let out = "[";
    for (let i = 0; i < value.length; i++) {
      if (i > 0) out += ",";
      const item = value[i];
      out += item === undefined ? "null" : encodeValue(item);
    }
    out += "]";
    return out;
  }
  if (t === "object") {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).sort(KEY_BYTES);
    let out = "{";
    let first = true;
    for (const k of keys) {
      const v = obj[k];
      if (v === undefined) continue;
      if (!first) out += ",";
      first = false;
      out += JSON.stringify(k) + ":" + encodeValue(v);
    }
    out += "}";
    return out;
  }
  throw new TypeError(`canonical_json: cannot encode type ${String(t)}`);
}

function canonicalize(value: unknown): string {
  return encodeValue(sortKeys(value));
}

export class ManifestWriter {
  private readonly filePath: string;
  private readonly dirPath: string;
  private handle: FileHandle | null = null;
  private queue: Promise<void> = Promise.resolve();
  private closed = false;
  private contentAccum = "";

  constructor(opts: ManifestWriterOptions) {
    const { runsDir, harness, sessionId } = opts;
    if (!runsDir) throw new Error("ManifestWriter: runsDir is required");
    if (!harness) throw new Error("ManifestWriter: harness is required");
    if (!sessionId) throw new Error("ManifestWriter: sessionId is required");
    this.dirPath = isAbsolute(runsDir)
      ? resolve(runsDir, harness)
      : resolve(process.cwd(), runsDir, harness);
    this.filePath = resolve(this.dirPath, `${sessionId}.jsonl`);
  }

  path(): string {
    return this.filePath;
  }

  private async ensureOpen(): Promise<FileHandle> {
    if (this.handle) return this.handle;
    await mkdir(this.dirPath, { recursive: true });
    // "a+" allows both append and read — required for the closing sha256
    // sweep to work on Windows (mode "a" forbids reads).
    const h = await open(this.filePath, "a+");
    this.handle = h;
    return h;
  }

  async write(event: object): Promise<void> {
    if (this.closed) throw new Error("ManifestWriter: already closed");
    const line = canonicalize(event) + "\n";
    const buf = Buffer.from(line, "utf8");
    const next = this.queue.then(async () => {
      const h = await this.ensureOpen();
      await h.write(buf);
      this.contentAccum += line;
    });
    this.queue = next.catch(() => undefined);
    return next;
  }

  async close(): Promise<string> {
    if (this.closed) throw new Error("ManifestWriter: already closed");
    await this.queue;
    const h = this.handle;
    this.handle = null;
    this.closed = true;
    if (h) await h.close().catch(() => undefined);
    const hashHex = createHash("sha256").update(this.contentAccum, "utf8").digest("hex");
    return `sha256:${hashHex}`;
  }
}
