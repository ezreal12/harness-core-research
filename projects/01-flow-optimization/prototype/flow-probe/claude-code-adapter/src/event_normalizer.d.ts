import type { SupportedHookName } from "./hook_types.js";
import type { Event } from "../../schema/src/types.js";
/**
 * Map a Claude Code hook name + JSON payload into one FlowProbe Event.
 * Returns `null` for any hook name we don't recognize — the CLI must treat
 * that as "log + exit 0" so a bad router never breaks the agent loop.
 */
export declare function normalize(hookName: SupportedHookName, rawPayload: unknown): Event | null;
/**
 * Derive a deterministic session id from Claude Code's `session_id`. The
 * upstream value is already a stable UUID/ULID-shaped identifier, but
 * FlowProbe's schema allows either. We pass it through unchanged when it
 * matches the accepted pattern; we re-shape via sha256 only as a safety
 * fallback for malformed upstream ids.
 */
export declare function sessionIdFromClaude(sessionId: string): string;
//# sourceMappingURL=event_normalizer.d.ts.map