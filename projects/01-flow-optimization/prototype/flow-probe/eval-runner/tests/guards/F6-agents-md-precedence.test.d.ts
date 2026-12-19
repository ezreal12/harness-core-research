import type { Manifest } from "../../../schema/src/types.ts";
interface AgentsMdCheckResult {
    hasAgentsMd: boolean;
    emitted: {
        segmentId: string;
        eventIndex: number;
    }[];
    selectedSegmentId: string | null;
    eventsAbsentMarker: boolean;
    passed: boolean;
    reason: string | null;
}
/**
 * Minimal inline AGENTS.md precedence check.
 *
 * Selection convention: the *last* context_discovered event with
 * source="agents_md" is treated as the selected segment. Adapters
 * that emit shallowest-first (Pi) or deepest-first (Hermes) both
 * yield a deterministic answer as long as the ordering is stable
 * across replays of the same seed.
 */
export declare function checkAgentsMdPrecedence(manifest: Manifest): AgentsMdCheckResult;
export {};
//# sourceMappingURL=F6-agents-md-precedence.test.d.ts.map