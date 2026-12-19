import type { Source } from "../../schema/src/types.js";
/**
 * Translate a Claude Code context-source label to a FlowProbe Source.
 * Unknown labels fall back to "system" so the adapter never crashes on an
 * unfamiliar value.
 */
export declare function toFlowProbeSource(claudeCodeSource: string): Source;
/**
 * The closed mapping table. Exposed for tests so we can assert each entry
 * without poking at the private map.
 */
export declare const CLAUDE_CODE_SOURCE_MAPPING: Readonly<Record<string, Source>>;
//# sourceMappingURL=context_mapper.d.ts.map