/*
 * jsonl_writer.ts — minimal JSONL sink used by the Codex wrapper.
 *
 * Mirrors the surface area of `common/src/manifest_writer.ts` that the
 * wrapper actually uses (`write`, `path`, `close`) but without the
 * read-back-to-sha256 step inside `close()`. The `common` ManifestWriter
 * opens files with mode `"a"` and re-reads them in `close()` to compute
 * a content hash; that pattern fails on Node 24 / Windows because the
 * `"a"` handle is not readable. We avoid the issue here by tracking
 * bytes-as-they-are-written and hashing that buffer in-memory. Each
 * Codex run owns its own file under `<runsDir>/codex/<sessionId>.jsonl`
 * and never re-opens an existing one, so opening with mode `"w"` is
 * correct (truncate-on-open).
 *
 * Output is byte-identical to `ManifestWriter` for the same logical
 * events: `canonicalize(event) + "\n"` per line.
 */

import { createHash } from "node:crypto";
import { mkdir, open, type FileHandle } from "node:fs/promises";
import { isAbsolute, resolve } from "node:path";

import { canonicalize } from "../../common/src/canonical_json.ts";

export interface JsonlWriterOptions {
  runsDir: string;
  harness: string;
  sessionId: string;
}

export interface JsonlCloseResult {
  sha256: string;
  bytes: number;
  path: string;
}

export class JsonlWriter {
  private readonly filePath: string;
  private readonly dirPath: string;
  private handle: FileHandle | null = null;
  private queue: Promise<void> = Promise.resolve();
  private closed = false;
  private contentParts: Buffer[] = [];
  private bytesWritten = 0;

  constructor(opts: JsonlWriterOptions) {
    const { runsDir, harness, sessionId } = opts;
    if (!runsDir) throw new Error("JsonlWriter: runsDir is required");
    if (!harness) throw new Error("JsonlWriter: harness is required");
    if (!sessionId) throw new Error("JsonlWriter: sessionId is required");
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
    const h = await open(this.filePath, "w");
    this.handle = h;
    return h;
  }

  async write(event: object): Promise<void> {
    if (this.closed) throw new Error("JsonlWriter: already closed");
    const line = canonicalize(event) + "\n";
    const buf = Buffer.from(line, "utf8");
    this.contentParts.push(buf);
    this.bytesWritten += buf.byteLength;
    const next = this.queue.then(async () => {
      const h = await this.ensureOpen();
      await h.write(buf);
    });
    this.queue = next.catch(() => undefined);
    return next;
  }

  async close(): Promise<JsonlCloseResult> {
    if (this.closed) throw new Error("JsonlWriter: already closed");
    await this.queue;
    const h = this.handle;
    this.handle = null;
    this.closed = true;
    if (h) await h.close();
    const sha = createHash("sha256");
    for (const part of this.contentParts) sha.update(part);
    return {
      sha256: `sha256:${sha.digest("hex")}`,
      bytes: this.bytesWritten,
      path: this.filePath,
    };
  }
}
