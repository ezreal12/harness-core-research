import type { LlmConfig } from "./config.ts";
export declare const PRESETS: Record<string, Partial<LlmConfig>>;
/** Resolve a preset by name; returns the partial config or null. */
export declare function getPreset(name: string): Partial<LlmConfig> | null;
//# sourceMappingURL=presets.d.ts.map