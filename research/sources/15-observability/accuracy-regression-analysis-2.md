---
url: https://docs.langchain.com/langsmith/online-evaluations-llm-as-judge
title: Set up LLM-as-a-judge online evaluators (LangSmith)
fetched_at: 2026-08-31
source_type: docs
relevance: accuracy-regression-analysis
authors: LangChain
year: 2026
venue: LangChain Docs
---

# Set up LLM-as-a-judge online evaluators

Online evaluations provide real-time feedback on your production traces. This is useful to monitor the performance of your application continuously—to identify issues, measure improvements, and ensure consistent quality over time.

LLM-as-a-judge evaluators use an LLM to evaluate traces as a scalable substitute for human-like judgment. This guide covers run-level evaluators that evaluate a single run.

When an online evaluator runs on any run within a trace, the trace will be auto-upgraded to extended data retention. This upgrade will impact trace pricing, but ensures that traces meeting your evaluation criteria (typically those most valuable for analysis) are preserved for investigation.

## View online evaluators

Head to the Tracing Projects tab and select a tracing project. Click the Evaluators tab.

## Add an online evaluator

1. Navigate to the Tracing page and select a tracing project.
2. Click the Evaluators tab.
3. Click + Evaluator to open the Add Evaluator panel.
4. Choose Create from scratch: LLM-as-a-Judge Evaluator; Attach an existing evaluator; or Create from a template.
5. Name your evaluator.

## Apply a filter to runs that trigger the evaluator

You may want to apply an evaluator based on:
- Runs where a user left feedback indicating the response was unsatisfactory.
- Runs that invoke a specific tool call.
- Runs that match a particular piece of metadata.

## Configure a sampling rate

For example, set a filter to only apply the evaluator to 10% of traces by setting sampling rate to 0.1.

## Apply a rule to past runs

Toggle Apply to past runs and enter a Backfill from date. Only possible upon rule creation.

## Set a spend limit

Cap LLM cost on this evaluator's attached projects and datasets per week. By default, the organization-wide evaluator limit applies.

## Configure the LLM-as-a-judge evaluator

View LLM-as-a-judge evaluators for more information.

## Map multimodal content to evaluator

If your traces contain multimodal content like images, audio, or documents, you can include this content in your evaluator prompts.

## 출처가 "정확도 저하 원인 분석"과 관련된 이유

Run-level LLM-as-a-judge evaluator는 모든 production trace에 자동 점수를 매기거나 샘플링·필터로 부분 점수를 매긴다. 이 점수는 시간에 따라 dashboard에서 정확도 추세 추적, 특정 prompt 변경의 비교, 자동 alert/webhook으로 회귀 감지를 가능하게 한다. 정확도 회귀 분석의 1차 신호 수집 단계로 인용할 수 있다.