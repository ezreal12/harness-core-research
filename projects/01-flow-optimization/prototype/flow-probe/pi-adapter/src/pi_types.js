/*
 * pi_types.ts — local minimal mirrors of Pi's runtime types.
 *
 * FlowProbe's pi-adapter is a read-only attach (DECISIONS_v1 D3): we do
 * NOT install `@earendil-works/pi-agent-core` or `@earendil-works/pi-coding-agent`
 * as runtime dependencies. The adapter is consumed by user code that already
 * has Pi installed; at the wiring boundary the user passes us a Pi `AgentContext`
 * and we treat it structurally against the shapes pinned in
 * `references/round-1/02-pi-recon.md` at commit `a1f955e9f47fd3379b44f4aace65ab916c80519a`.
 *
 * These types are intentionally permissive (lots of `?` and `unknown`) — the
 * Pi side has more fields than we care about, and `transformContext` /
 * `convertToLlm` may surface custom message kinds (bashExecution, branchSummary,
 * compactionSummary) that we only need to hash, not inspect. The fields
 * documented in `pi-recon.md` §2–§5 are the ones we actually read.
 */
` only — no body. Default implementation no-ops; the
  // hook exists so callers can attach their own response-status observers.
  onAfterProviderResponse?(
    status: number,
    headers: Record<string, string>,
    ctx: PiAgentContext,
  ): Promise<void> | void;
}
;
export {};
//# sourceMappingURL=pi_types.js.map