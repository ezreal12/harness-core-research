import type { SupportedHookName } from "./hook_types.js";
import type { Event } from "../../schema/src/types.js";
/**
 * Map a Cursor hook name + JSON payload into one FlowProbe Event. Returns
 * `null` for any hook name we don't recognize — the CLI must treat that
 * as "log + exit 0" so a bad router never breaks Cursor's flow.
 */
export declare function normalize(hookName: SupportedHookName, rawPayload: unknown): Event | null;
/**
 * Re-export helpers so the CLI can derive the session id from a
 * Cursor `conversation_id` without re-implementing sha256.
 */
export declare function sessionIdFromConversation(conversationId: string): string;
//# sourceMappingURL=event_normalizer.d.ts.map