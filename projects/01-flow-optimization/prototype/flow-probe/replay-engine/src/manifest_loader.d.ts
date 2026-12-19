import type { AjvError } from "../../schema/src/validator.js";
import type { Manifest } from "../../schema/src/types.js";
export declare class ManifestValidationError extends Error {
    readonly errors: AjvError[];
    constructor(path: string, errors: AjvError[]);
}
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
export declare class ManifestLoader {
    private readonly opts;
    constructor(opts?: ManifestLoaderOptions);
    /**
     * Read a JSONL manifest from disk and return the assembled `Manifest`.
     *
     * @throws ManifestValidationError when the assembled envelope fails
     *         schema validation and `skipValidation` is false.
     */
    loadFromFile(path: string): Promise<Manifest>;
    /**
     * Parse an already-loaded JSONL string into a Manifest. Exposed for
     * tests that want to feed in synthetic lines without writing to disk.
     */
    parse(raw: string, sourceLabel?: string): Manifest;
    private parseEnvelope;
    private parseEventsOnly;
    private assertValid;
}
//# sourceMappingURL=manifest_loader.d.ts.map