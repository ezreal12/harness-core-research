// index.ts — barrel export for the claude-code-adapter.
//
// Most consumers will import the CLI entry directly (`./cli.js`), but
// downstream tooling (replay-engine, eval-runner) can import the
// normalizer + helpers from here.
export { normalize, sessionIdFromClaude } from "./event_normalizer.js";
export { SUPPORTED_HOOKS, isSupportedHookName } from "./hook_types.js";
export { toFlowProbeSource, CLAUDE_CODE_SOURCE_MAPPING } from "./context_mapper.js";
export { enforcePolicy, redactText, redactObject, isPiiPolicy, PII_POLICIES, } from "./pii_scrubber.js";
//# sourceMappingURL=index.js.map