# Lunary — Observability (vendor docs)
- fetched_at: 2026-08-25
- source_type: vendor-docs
- url: https://docs.lunary.ai/features/observability
- recency: 2026

## 3 main observability features
1. **Analytics** — auto-captured: costs, usage (# LLM calls, tokens), latency, errors, users.
2. **Logs** — auto-captured LLM requests and responses.
3. **Tracing** — "helpful to debug more complex AI agents."

## Tracing primitives
- **Agents** — `lunary.wrapAgent()` / `@lunary.agent()`. Auto-tracks input, outputs, errors.
- **Chains** — `lunary.wrapChain()` / `@lunary.chain()`. Sequence of operations as single unit.
- **Tools** — `lunary.wrapTool()` / `@lunary.tool()`. Tracked and tied to parent agent automatically.

## Nesting behavior
"If a wrapped tool is executed inside a wrapped agent, the tool will be automatically tied to the agent without the need to manually reconcile them."

## Notes for axis 03
- Captures: requests, responses, errors; sub-tools/agents auto-tied.
- Replay: not explicit; trace UI mentioned.
- Sub-agent: explicit wrapAgent() pattern with auto-parent linking.
- Simpler than OpenInference — function-level hierarchy, not span-level.
