import type { Source } from "../../schema/src/types.js";
export type CursorSource = "AGENTS.md" | "codebase" | "selection" | "toolResult" | "chatHistory" | "skill" | "memory" | "developer" | "plugin";
/**
 * Translate a Cursor-native source label to a FlowProbe Source. Unknown
 * labels fall back to "system" (the most generic, vendor-attributed
 * channel) so the adapter never crashes on an unfamiliar value.
 */
export declare function toFlowProbeSource(cursorSource: string): Source;
/**
 * The closed mapping table the deliverable requires. Exposed for tests
 * so we can assert each entry without poking at the private map.
 */
export declare const CURSOR_SOURCE_MAPPING: Readonly<Record<CursorSource, Source>>;
//# sourceMappingURL=context_mapper.d.ts.map