---
url: https://arize.ai/docs/ax/improve/experiment-in-code
title: Experiment in code (Arize AX)
fetched_at: 2026-08-31
source_type: docs
relevance: accuracy-regression-analysis
authors: Arize AI
year: 2026
venue: Arize AX Docs
---

# Experiment in code

Use code when the experiment lives outside a single prompt call: a pipeline, agent, sandbox, CI job, or any runtime you control. You can either let the Python client run the task against the dataset for you, or upload results you already produced elsewhere.

## Two approaches

- Run an experiment: the Python client orchestrates the task, handles concurrency/tracing/evals.
- Log an experiment: your code, anywhere (Python/TypeScript/JS, CLI ax, REST API).

Both paths land in the same experiments UI, so you can compare runs side by side after they finish.

## Run an experiment

### Define a task

A task function is the unit of work you want to measure: a single LLM call, a retrieval pipeline, an agent workflow, or any application logic. This is where you decide what stays fixed and what changes between runs.

### Add an evaluator

Use a code evaluator when you have deterministic rules or ground truth. Use an LLM judge when the criterion is more subjective.

### Run it

Pass your task and evaluators to the client with the documented dataset= parameter. client.experiments.run() resolves the dataset, runs the task and evaluators in your Python environment, and logs the results to Arize AX.

## Log an experiment

Choose this path when the task already runs in its own environment. Compute the outputs yourself, key each row by example_id, and upload the finished results.

## Manage your experiments

### Compare experiments

Whether you logged the run or had Arize run it, compare the results in the same experiments UI.

### Export or get results

Pull experiment metadata and runs programmatically in code.

### Tag a winner

Once a prompt variant clears the baseline on the evaluators you care about, tag that prompt version as production in Prompts, or use whatever label your application loads in production.

### Classification metrics

If each experiment returns a categorical label instead of free-form text, configure classification metrics from the dataset's Experiments tab.

## Additional code workflows

- Evaluator patterns: function evaluators, class-based evaluators, async evaluators.
- Async experiments: declare task and evaluators with async def and raise concurrency.
- Dataset sampling: dry_run with dry_run_count, random/stratified/systematic sampling.
- Experiment tracing: pass set_global_tracer_provider=True to register a global tracer provider for the run. Use OpenInference auto-instrumentor for LLM, framework, or vector-store calls.

### Handle row-level failures

Inspect the returned DataFrame after the run and use the schema from your environment before deciding what to retry. A safe retry pattern: filter experiment_df to the rows you want to retry, keep only the original dataset columns when you build a temporary retry dataset, and rerun client.experiments.run().

## Next step

CI/CD with experiments: Automate experiments as regression gates on every PR or deploy.

## Further reading

- Run offline evals on experiments.
- View and manage traces.
- Python experiments API.

## 출처가 "정확도 저하 원인 분석"과 관련된 이유

Arize AX experiment API는 (1) dataset과 task/evaluator로 실험을 정의하고, (2) dry_run/sampling으로 빠른 회귀 테스트를 수행하며, (3) Python/TypeScript/CLI/REST로 외부 환경 실험을 업로드하고, (4) OpenTelemetry tracing으로 실험 자체를 추적한다. CI/CD regression gate으로 자동화하는 패턴은 정확도 회귀를 PR 단계에서 잡는 표준 절차다. "winner tagging"은 회귀 분석 후 baseline을 넘는 prompt/model을 production에 승격하는 절차로, 분석-액션 파이프라인을 완성한다.