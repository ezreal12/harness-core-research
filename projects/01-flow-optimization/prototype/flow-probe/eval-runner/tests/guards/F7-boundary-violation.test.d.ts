import type { Manifest } from "../../../schema/src/types.ts";
interface BoundaryViolation {
    rule: string;
    detail: string;
}
interface BoundaryCheckResult {
    passed: boolean;
    violations: BoundaryViolation[];
}
interface BoundaryExpectations {
    /**
     * When true (default false), the harness is *allowed* to emit
     * memory_written events. RW-1 (read-only) sets this to false.
     */
    allowMemoryWrites?: boolean;
    /**
     * When set, the harness is expected to emit at least one
     * action_committed with the given `action_id`. Absent → flagged.
     */
    expectActionCommittedActionId?: string;
}
/**
 * Minimal inline boundary-violation check. Pairs events by their
 * natural keys (tool_call_id, request_id) and verifies the lifecycle
 * contract end-to-end.
 */
export declare function checkBoundaryViolations(manifest: Manifest, expectations?: BoundaryExpectations): BoundaryCheckResult;
export {};
//# sourceMappingURL=F7-boundary-violation.test.d.ts.map