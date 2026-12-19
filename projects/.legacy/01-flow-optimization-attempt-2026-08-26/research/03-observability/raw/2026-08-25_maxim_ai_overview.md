# Maxim AI — Platform Overview (vendor docs)
- fetched_at: 2026-08-25
- source_type: vendor-docs
- url: https://www.getmaxim.ai/docs/
- recency: 2026

## Summary
"Maxim AI is an end-to-end platform for the simulation, evaluation and observability of AI agents and applications, which helps development teams build and deploy reliable generative AI products faster."

## Components
1. **Experimentation** — Playground++ for prompt engineering, version control, deployment variables, experimentation strategies.
2. **Evaluation** — Unified framework for machine + human evaluations; off-the-shelf evaluators from store; custom evaluators.
3. **Observability** — Real-time production logs, distributed tracing, periodic quality checks.
4. **Data engine** — Multi-modal dataset curation; synthetic dataset generation; labeling & feedback.

## Observability details
- "Create multiple repositories for multiple apps for your production data that can be logged and analyzed using distributed tracing."
- "Live issues can be tracked, debugged, and resolved quickly."
- "In-production quality can be measured using automated evaluations based on custom rules."
- "Datasets can be curated with ease for evaluation and fine-tuning needs."

## Notes for axis 03
- Maxim AI has its own observability suite separate from the Bifrost gateway.
- Captures: distributed tracing of production data + multi-repo.
- Replay: not explicit; quality-loop oriented.
- Sub-agent: not explicit, but "distributed tracing" suggests parent/child span model.

## Related (Maxim Bifrost)
- Maxim's Bifrost is a separate gateway product (URL: getmaxim.ai).
- Out of scope for observability axis but listed for completeness.
