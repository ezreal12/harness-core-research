export interface ManifestWriterOptions {
    runsDir: string;
    harness: string;
    sessionId: string;
}
export declare class ManifestWriter {
    private readonly filePath;
    private readonly dirPath;
    private handle;
    private queue;
    private closed;
    constructor(opts: ManifestWriterOptions);
    /**
     * Return the absolute path of the JSONL file this writer manages.
     * Available immediately; no I/O happens until `write` or `close`.
     */
    path(): string;
    private ensureOpen;
    /**
     * Append one event as a canonical-JSON line. Returns when the line is
     * durably appended; concurrent callers are serialized.
     */
    write(event: object): Promise<void>;
    /**
     * Finalize the file and return `sha256:<hex>` over the full content
     * the writer produced (concatenation of all written lines, exactly as
     * they were serialized).
     */
    close(): Promise<string>;
}
//# sourceMappingURL=manifest_writer.d.ts.map