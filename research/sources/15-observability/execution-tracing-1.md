---
url: https://docs.langchain.com/langsmith/observability
title: LangSmith Observability
fetched_at: 2026-08-31
source_type: docs
relevance: execution-tracing
authors: LangChain
year: 2026
venue: LangChain Docs
---

# LangSmith Observability

LangSmith Observability provides full visibility into your LLM application: from individual traces to production-wide performance metrics. Traces are the record of what your agents did in production. Use them to debug failures, monitor quality, and build the datasets you evaluate against.

LangSmith works with many frameworks and providers. Browse available integrations to connect your stack including OpenAI, Anthropic, CrewAI, Vercel AI SDK, Pydantic AI, and more.

## Get started

### Create an account

Sign up at smith.langchain.com (no credit card required). You can log in with Google, GitHub, or email.

### Create an API key

Go to your Settings page → API Keys → Create API Key. Copy the key and save it securely.

Once your account and API key are ready, set up tracing:

- Set up tracing: Add tracing to your app in minutes with environment variables, framework integrations, or the SDK.
- Trace a RAG application: Follow a step-by-step tutorial to instrument a retrieval-augmented generation app from start to finish.

## Investigate and monitor

- View traces: Filter, export, share, and compare traces via the UI or API.
- Monitor performance: Build dashboards and set alerts to track quality and catch issues early.
- Configure automations: Automate workflows with rules, webhooks, and online evaluations.
- Collect feedback: Annotate outputs and gather user feedback using queues or inline annotation.
- Find and fix failures with Engine: Automatically detect recurring issues in your traces, diagnose their root cause, and resolve them with LangSmith Engine.

## 출처가 "전체 실행 흐름 추적"과 관련된 이유

LangSmith는 LLM 애플리케이션 트레이싱의 사실상 표준 도구 중 하나로, 자동 계측(OpenAI/Anthropic/CrewAI/Vercel AI SDK/Pydantic AI 등 다양한 프레임워크), trace 필터·내보내기·공유·비교, dashboard/alert, online evaluation, Engine 기반 자동 이슈 탐지를 한 번에 제공한다. "전체 실행 흐름 추적" 항목에서 가장 광범위하게 인용되는 상용 트레이싱 백엔드의 기준 사례로 사용하기 적합하다.