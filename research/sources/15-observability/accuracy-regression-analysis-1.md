---
url: https://docs.langchain.com/langsmith/online-evaluations-multi-turn
title: Set up multi-turn online evaluators (LangSmith)
fetched_at: 2026-08-31
source_type: docs
relevance: accuracy-regression-analysis
authors: LangChain
year: 2026
venue: LangChain Docs
---

# Set up multi-turn online evaluators

Multi-turn online evaluators allow you to evaluate entire conversations between a human and an agent—not just individual exchanges. They measure end-to-end interaction quality across all turns in a thread.

You can use multi-turn evaluations to measure:

1. Semantic Intent: What the user was trying to do.
2. Semantic Outcome: What actually happened, did the task succeed.
3. Trajectory: How the conversation unfolded, including trajectory of tool calls.

## How it works

Multi-turn online evaluators follow this evaluation lifecycle:

1. Trace ingestion: Each turn in a conversation is traced as a separate run and associated with a thread using a shared thread ID.
2. Idle time detection: After the last trace in a thread is ingested, LangSmith waits for the configured idle time to elapse. This idle period signals that the conversation is complete and ready for evaluation. Default idle time is 10 minutes, minimum 2 minutes.
3. Message assembly: LangSmith collects the messages from each trace in the thread and assembles them into a single conversation history. Because consecutive traces in a thread often resend prior history, LangSmith deduplicates overlapping messages.
4. LLM-as-a-judge evaluation: The assembled conversation is passed to your configured LLM-as-a-judge prompt.
5. Feedback recording: The evaluator writes feedback to LangSmith using the feedback key you configured, associated with the thread.

This lifecycle means that multi-turn evaluators run once per completed thread, not once per trace.

## Prerequisites

- Your tracing project must be using threads.
- The top-level inputs and outputs of each trace in a thread must have a messages key. We support messages in LangChain, OpenAI Chat Completions, and Anthropic Messages formats.

## Configuration

1. Navigate to the Tracing page and select a tracing project.
2. Click the Evaluators tab, then click + Evaluator. Select LLM-as-a-Judge Evaluator under Create from scratch. Under Source, select Threads.
3. Name your evaluator.
4. Apply Filters or a Sampling Rate.
5. Configure an idle time (default 10 min, minimum 2 min).
6. Configure your model (Threads tend to get long, so use a model with a higher context window like GPT-5.4 mini or Gemini 2.5 Flash with 1M+ token context windows).
7. Configure your LLM-as-a-judge prompt. Define what you want to evaluate. You can also configure which parts of the assembled conversation are passed to the evaluator through the all_messages variable:
   - All messages: full conversation as a list of JSON message objects in OpenAI chat format.
   - Human and AI pairs: only user and assistant messages.
   - First human and last AI: only first user message and last assistant reply.
8. Set up your feedback configuration. Configure a name for the feedback key, the format for the feedback.
9. Save your evaluator.

## Limits

- Runs must be less than one week old.
- Maximum of 500 threads processed at once.
- Maximum of 10 multi-turn online evaluators per workspace.

## Troubleshooting

- Checking the status of your evaluator: Evaluator logs.
- Inspect the data sent to the evaluator: Evaluator traces tab.

## 출처가 "정확도 저하 원인 분석"과 관련된 이유

멀티턴 온라인 평가는 (1) 한 세션의 모든 turn을 thread로 묶고, (2) idle time 이후 LLM-as-a-judge로 intent/outcome/trajectory를 자동 평가하고, (3) feedback을 trace에 기록해 dash-board/filter에서 시간에 따른 정확도 추세를 본다. 이는 정확도가 떨어진 세션·세션 패턴을 탐지하는 표준 절차이며, 회귀 분석을 위한 ground-truth 레이블로 활용된다.