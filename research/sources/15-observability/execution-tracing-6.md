---
url: https://docs.helicone.ai/introduction
title: Helicone Documentation Introduction
fetched_at: 2026-08-31
source_type: docs
relevance: execution-tracing
authors: Helicone
year: 2026
venue: Helicone Docs
---

# Introduction

How developers build AI applications. Explore our docs to learn how to easily integrate Helicone into your application and explore features that will accelerate your team's development.

## Who Are We?

We are a team of passionate developers who are committed to making best in class tooling for the AI community. We believe that the future of AI is in large language models (LLMs), and we are dedicated to making LLMs more accessible to developers and enterprises.

## Getting Started

- Get Started: Quickly integrate Helicone into your application and get started.

## Integrations

- Gateway: The optimal method to integrate with Helicone is through our Gateway.
- OpenAI: Python, Node, cURL, Langchain.
- Anthropic: Python, Node, cURL, Langchain.
- Azure, Anyscale, OpenRouter, LiteLLM integrations.

## Features

- Prompts: Effortlessly monitor prompt versions and inputs.
- Custom Properties: Label and segment your requests.
- Feedback: Provide user feedback.
- Caching: Save cost and improve latency.
- Streaming: Usage statistics.
- Rate Limiting: Easily rate-limit power users.
- Retries: Smartly retry requests.
- Fine Tuning: Fine-tune a model on your logs.
- Customer Portal: Fine-tune a model on your logs.
- Key Vault: Remove request and responses.
- Jobs: Visualize chained requests.
- Omit Logs: Remove request and responses.
- User Metrics: Insights into your users.

## 출처가 "전체 실행 흐름 추적"과 관련된 이유

Helicone은 OpenAI/Anthropic/Azure/Anyscale/OpenRouter/LiteLLM 등 다양한 LLM 제공자에 대해 gateway/proxy 방식의 자동 트레이싱을 제공하며, Prompts/Custom Properties/Feedback/Caching/Streaming/Retries/Jobs(연쇄 요청 시각화) 등 실행 흐름 추적에 필요한 핵심 기능을 한 곳에 정리한다. 비-OTel 경량 트레이서 중 가장 폭넓게 쓰이는 옵션으로, 실행 흐름 추적의 lightweight 대안 사례로 인용하기 적합하다.