# LangSmith Evaluation — raw snapshot

- URL: https://docs.smith.langchain.com/evaluation
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown
- axis: 10

## Key concepts
- "LLM outputs are non-deterministic, which makes response quality hard to assess."
- "Evaluations (evals) are a way to breakdown what 'good' looks like and measure it."
- "LangSmith Evaluation provides a framework for measuring quality throughout the application lifecycle, from pre-deployment testing to production monitoring."

## Two-mode evaluation taxonomy (LangSmith's contribution)
| | Offline Evaluation | Online Evaluation |
|---|---|---|
| Runs on | Dataset (Examples) | Tracing Project (Runs/Threads) |
| Data access | Inputs, Outputs, Reference Outputs | Inputs, Outputs only |
| When to use | Pre-deployment, during development | Production, post-deployment |
| Primary use cases | Benchmarking, unit testing, regression testing, backtesting | Real-time monitoring, production feedback, anomaly detection |
| Data requirements | Requires dataset curation | No dataset needed, evaluates live traces |

## Evaluator categories
- **Human** — annotation queues for manual scoring; supports pairwise comparison
- **Code** — deterministic rule-based checks (format, schema, compile)
- **LLM-as-judge** — can be reference-free or reference-based
- **Pairwise** — compares two outputs side by side (useful when direct scoring is hard)

## Targets
- **Datasets / Examples** = `(inputs, reference_outputs, metadata)` — offline
- **Runs** = `(inputs, outputs, intermediate_steps, metadata)` — a single execution trace
- **Threads** = collections of related runs (multi-turn)

## Key insights for this project
- LangSmith codifies that any LLM app evaluation must specify **(a) the unit** (run / thread / example / dataset), **(b) the data available at eval time**, **(c) the evaluator type**, and **(d) whether reference output is available**.
- Pairwise evaluators are preferred when absolute scoring is hard — relevant when scoring context quality.
- Evaluation lifecycle: offline → deployment → online → iteration loop
