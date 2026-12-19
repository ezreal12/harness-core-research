---
url: https://www.anthropic.com/news/prompt-caching
title: Prompt caching with Claude
fetched_at: 2026-08-31
source_type: blog
relevance: token-optimization
authors: Anthropic
year: 2025
venue: Anthropic Blog (updated Aug 14, 2025; original Aug 2024)
---

# Prompt caching with Claude

Claude caches frequently used context between API calls, reducing costs and latency for long prompts.

***Update****: Prompt caching is Generally Available on the Anthropic API. Prompt caching is also available in preview in Amazon Bedrock and on Google Cloud's Vertex AI. (December 17, 2024)

*Prompt caching, which enables developers to cache frequently used context between API calls, is now available on the Anthropic API. With prompt caching, customers can provide Claude with more background knowledge and example outputs—all while reducing costs by up to 90% and latency by up to 85% for long prompts. Prompt caching is available today in public beta for Claude 3.5 Sonnet, Claude 3 Opus, and Claude 3 Haiku.

## When to use prompt caching

Prompt caching can be effective in situations where you want to send a large amount of prompt context once and then refer to that information repeatedly in subsequent requests, including:

- **Conversational agents:** Reduce cost and latency for extended conversations, especially those with long instructions or uploaded documents.
- **Coding assistants:** Improve autocomplete and codebase Q&A by keeping a summarized version of the codebase in the prompt.
- **Large document processing:** Incorporate complete long-form material including images in your prompt without increasing response latency.
- **Detailed instruction sets:** Share extensive lists of instructions, procedures, and examples to fine-tune Claude's responses.
- **Agentic search and tool use:** Enhance performance for scenarios involving multiple rounds of tool calls and iterative changes, where each step typically requires a new API call.
- **Talk to books, papers, documentation, podcast transcripts, and other long-form content:** Bring any knowledge base alive by embedding the entire document(s) into the prompt.

Early customers have seen substantial speed and cost improvements with prompt caching:

| Use case | Latency w/o caching (TTFT) | Latency w/ caching (TTFT) | Cost reduction |
|---|---|---|---|
| Chat with a book (100,000 token cached prompt) | 11.5s | 2.4s (-79%) | -90% |
| Many-shot prompting (10,000 token prompt) | 1.6s | 1.1s (-31%) | -86% |
| Multi-turn conversation (10-turn convo with long system prompt) | ~10s | ~2.5s (-75%) | -53% |

## How we price cached prompts

Cached prompts are priced based on the number of input tokens you cache and how frequently you use that content. Writing to the cache costs 25% more than our base input token price for any given model, while using cached content is significantly cheaper, costing only 10% of the base input token price.

**Claude 3.5 Sonnet** (200K context)
- Input: $3 / MTok
- Cache write: $3.75 / MTok; Cache read: $0.30 / MTok
- Output: $15 / MTok

**Claude 3 Opus** (200K context)
- Input: $15 / MTok
- Cache write: $18.75 / MTok; Cache read: $1.50 / MTok
- Output: $75 / MTok

**Claude 3 Haiku** (200K context)
- Input: $0.25 / MTok
- Cache write: $0.30 / MTok; Cache read: $0.03 / MTok
- Output: $1.25 / MTok

## Customer spotlight: Notion

Notion is adding prompt caching to Claude-powered features for its AI assistant, Notion AI. With reduced costs and increased speed, Notion is able to optimize internal operations and create a more elevated and responsive user experience for their customers.

> "We're excited to use prompt caching to make Notion AI faster and cheaper, all while maintaining state-of-the-art quality." — Simon Last, Co-founder at Notion

## Get started

Documentation: https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching

## 이 출처가 "토큰 사용 최적화"와 관련된 이유

이 문서는 Anthropic이 운영하는 prompt caching 기능이 동일 컨텍스트를 반복적으로 보낼 때 입력 토큰 비용을 최대 90%, TTFT 지연을 최대 85%까지 줄인다는 공식 벤치마크를 제시한다. 토큰 사용 최적화 2차 항목의 핵심 사례로, 캐시 쓰기 비용이 25% 비싸지만 읽기 비용이 1/10 수준이라는 가격 구조도 함께 인용할 수 있다.
