/*
 * manifest_writer.ts — JSONL sink for FlowProbe events.
 *
 * Per DECISIONS_v1 D4, each session is one JSONL file at
 * `${runsDir}/${harness}/${sessionId}.jsonl`. Lines are produced by
 * `canonicalize(...)` so every byte is deterministic — byte-stable replay
 * tests rely on this.
 *
 * Concurrency: adapter event hooks can fire in parallel (`tool_call` and
 * `tool_result` may even race when the harness batches), so all writes
 * are funneled through a single promise chain to avoid line interleaving
 * on the underlying file handle.
 */
import { createHash } from "node:crypto";
import { mkdir, open } from "node:fs/promises";
import { isAbsolute, resolve } from "node:path";
import { canonicalize } from "./canonical_json.js";
export class ManifestWriter {
    filePath;
    dirPath;
    handle = null;
    queue = Promise.resolve();
    closed = false;
    constructor(opts) {
        const { runsDir, harness, sessionId } = opts;
        if (!runsDir)
            throw new Error("ManifestWriter: runsDir is required");
        if (!harness)
            throw new Error("ManifestWriter: harness is required");
        if (!sessionId)
            throw new Error("ManifestWriter: sessionId is required");
        this.dirPath = isAbsolute(runsDir)
            ? resolve(runsDir, harness)
            : resolve(process.cwd(), runsDir, harness);
        this.filePath = resolve(this.dirPath, `${sessionId}.jsonl`);
    }
    /**
     * Return the absolute path of the JSONL file this writer manages.
     * Available immediately; no I/O happens until `write` or `close`.
     */
    path() {
        return this.filePath;
    }
    async ensureOpen() {
        if (this.handle)
            return this.handle;
        await mkdir(this.dirPath, { recursive: true });
        const h = await open(this.filePath, "a+");
        this.handle = h;
        return h;
    }
    /**
     * Append one event as a canonical-JSON line. Returns when the line is
     * durably appended; concurrent callers are serialized.
     */
    async write(event) {
        if (this.closed)
            throw new Error("ManifestWriter: already closed");
        const line = canonicalize(event) + "\n";
        const buf = Buffer.from(line, "utf8");
        const next = this.queue.then(async () => {
            const h = await this.ensureOpen();
            await h.write(buf);
        });
        this.queue = next.catch(() => undefined);
        return next;
    }
    /**
     * Finalize the file and return `sha256:<hex>` over the full content
     * the writer produced (concatenation of all written lines, exactly as
     * they were serialized).
     */
    async close() {
        if (this.closed)
            throw new Error("ManifestWriter: already closed");
        await this.queue;
        const h = this.handle;
        this.handle = null;
        this.closed = true;
        let content = "";
        if (h) {
            const buf = Buffer.alloc(64 * 1024);
            let pos = 0;
            while (true) {
                const r = await h.read(buf, 0, buf.length, pos);
                if (!r || r.bytesRead === 0)
                    break;
                content += buf.subarray(0, r.bytesRead).toString("utf8");
                pos += r.bytesRead;
                if (r.bytesRead < buf.length)
                    break;
            }
            await h.close().catch(() => undefined);
        }
        const hashHex = createHash("sha256").update(content, "utf8").digest("hex");
        return `sha256:${hashHex}`;
    }
}
//# sourceMappingURL=manifest_writer.js.map