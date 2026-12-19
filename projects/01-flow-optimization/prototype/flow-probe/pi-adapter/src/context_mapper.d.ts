import type { ContextSegment } from "../../schema/src/types.js";
import type { PiAgentContext } from "./pi_types.js";
/**
 * Extract every discrete context piece assembled by Pi into a flat
 * ContextSegment[] suitable for emitting via `context_discovered` /
 * `model_requested`.
 *
 * Ordering (matches recon §4 stack order, top → bottom of the system
 * prompt; user/tool content after that):
 *   1. SYSTEM.md / customPrompt       → source=system,    tier=1
 *   2. AGENTS.md / CLAUDE.md files    → source=agents_md, tier=2
 *   3. skills                         → source=skill,     tier=3
 *   4. synthesized memory (if any)    → source=memory,    tier=4
 *   5. user messages                  → source=user,      tier=5
 *   6. tool result messages           → source=tool_result, tier=7
 *   7. final assembled system prompt  → source=system,    tier=9 (volatile)
 *
 * The returned array contains NO duplicates; each file path / message index
 * yields exactly one segment. Segment ids are deterministic in their inputs
 * so byte-stable replay is possible.
 */
export declare function mapAgentContextToSegments(agentCtx: PiAgentContext): ContextSegment[];
/**
 * Convenience helper used by `model_requested` instrumentation: hash the
 * joined content of the system prompt + tools schema for the `system_prompt_hash`
 * field, which `model_requested` carries directly.
 */
export declare function hashSystemPromptForRequest(agentCtx: PiAgentContext): string;
//# sourceMappingURL=context_mapper.d.ts.map