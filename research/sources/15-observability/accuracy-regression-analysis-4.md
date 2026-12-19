---
url: https://docs.arize.com/phoenix/evaluation/llm-evals
title: Evaluation (Arize Phoenix)
fetched_at: 2026-08-31
source_type: docs
relevance: accuracy-regression-analysis
authors: Arize AI
year: 2026
venue: Arize Phoenix Docs
---

# Evaluation

Evaluations measure the quality of your AI application's outputs — whether responses are accurate, grounded, safe, or relevant to the user's intent. Unlike traditional software, LLM outputs can't be tested with simple assertions. Evaluations give you a systematic way to catch regressions, compare model or prompt changes, and build confidence before shipping.

Phoenix supports both deterministic code-based evaluators (exact match, regex, custom heuristics) and LLM-as-a-judge evaluators, where a second model scores the output against a rubric. You can run evaluations on traces from production, on experiment results, or on any dataset.

## Two Ways to Evaluate

- Client-Side Evals (SDK): Python and TypeScript SDKs for running evaluations against Phoenix traces, datasets, or any data source.
- Server-Side Evals (UI): Configure evaluators in the Phoenix UI and attach them to your datasets. Phoenix scores experiment results automatically — no code required.

## Features

- Model Agnostic via adapters (for OpenAI, LiteLLM, LangChain, AI SDK).
- Powerful input mapping system for working with complex data structures.
- Pre-built metrics for common evaluation tasks (RAG, tool-calling agents).
- Evaluators are natively instrumented via OpenTelemetry tracing for observability and dataset curation.
- Blazing fast performance — up to 20x speedup with built-in concurrency and batching.
- Built-in Explanations — all Phoenix LLM evaluations return explanations by default.

## Structured Output via Tool Calling

LLM evaluators use function calling (tool use) to extract structured judgments rather than parsing freeform text. Phoenix generates a tool from the evaluator's output config (e.g., correctness with label enum and explanation). The LLM is required to call this tool rather than respond with freeform text.

## Executors

Phoenix uses executors to run evaluations faster and more reliably:

- Rate limit handling: automatically retries when LLM providers throttle requests.
- Error management: distinguishes between temporary failures and permanent errors.
- Dynamic concurrency: adjusts parallelism based on provider performance.

## Evaluator Tracing

All evaluator runs are automatically traced via OpenTelemetry and sent to a dedicated Phoenix project. Every evaluation execution captures the input data, the exact prompts sent to the judge LLM, the model's full reasoning, the final scores, and execution timing. Use Phoenix's trace viewer to explore evaluation traces, identify systematic biases, and continuously improve evaluator performance.

For continuous monitoring of application performance — evals on production traffic with alerting and threshold-based triggers — see Arize AX Online Evals.

## 출처가 "정확도 저하 원인 분석"과 관련된 이유

Phoenix 평가 프레임워크는 (1) code-based deterministic evaluator와 (2) LLM-as-a-judge evaluator를 결합해 production trace·experiment·dataset에 대해 정확도를 측정한다. Evaluator 자체가 OpenTelemetry로 추적되므로 "어떤 judge prompt가 어떤 점수를 매겼는지"까지 따라가 회귀의 원인을 식별할 수 있다. evaluator tracing은 정확도 회귀 분석의 표준 진단 절차다.