import type { Manifest } from "../../../schema/src/types.ts";
interface BudgetViolation {
    eventId: string;
    field: string;
    value: number;
    rule: string;
}
interface BudgetCheckResult {
    passed: boolean;
    violations: BudgetViolation[];
    totalIncluded: number;
    totalExcluded: number;
    totalUsageInput: number | null;
}
/**
 * Minimal inline budget-invariant check.
 *
 * Rules enforced:
 *   1. included_tokens ≥ 0, excluded_tokens ≥ 0, cacheable_tokens ≥ 0
 *      on every model_requested event.
 *   2. tool_schema_tokens ≥ 0 on every attached ContextSegment.budget
 *      (extended envelope).
 *   3. run_finished.total_usage.{input,output}_tokens ≥ 0.
 *   4. The sum of model_requested.included_tokens across the run must
 *      not exceed run_finished.total_usage.input_tokens (else the
 *      runner is double-counting or the harness mis-reported).
 */
export declare function checkBudgetInvariant(manifest: Manifest): BudgetCheckResult;
export {};
//# sourceMappingURL=F5-budget-invariant.test.d.ts.map