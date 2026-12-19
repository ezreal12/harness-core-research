# Raw snapshot — Anthropic "Prompt caching with Claude" product announcement

- URL: https://www.anthropic.com/news/prompt-caching
- fetched_at: 2026-08-25
- source_type: blog (vendor)
- recency: 2024-08-14 (initial); updated through 2024-12-17 GA
- license: vendor proprietary

## Headline

- Up to 90% cost reduction, 85% latency reduction for long prompts
- GA on Anthropic API (2024-12-17), preview on Amazon Bedrock + Google Cloud Vertex AI
- Initial release: Claude 3.5 Sonnet, Claude 3 Opus, Claude 3 Haiku

## Use cases highlighted

- Conversational agents
- Coding assistants
- Large document processing
- Detailed instruction sets (20+ examples)
- Agentic search and tool use
- Long-form content (books, papers, podcasts)

## Benchmarks (published by Anthropic)

| Use case | Latency w/o cache (TTFT) | Latency w/ cache (TTFT) | Cost reduction |
|---|---|---|---|
| Chat with a book (100K token cached) | 11.5s | 2.4s (-79%) | -90% |
| Many-shot prompting (10K tokens) | 1.6s | 1.1s (-31%) | -86% |
| Multi-turn conversation (10 turns, long system prompt) | ~10s | ~2.5s (-75%) | -53% |

## Pricing (initial 3.5 Sonnet)

- Input: $3 / MTok
- Cache write: $3.75 / MTok
- Cache read: $0.30 / MTok
- Output: $15 / MTok

## Customer spotlight

- Notion: using prompt caching to make Notion AI faster and cheaper (Simon Last, Co-founder)

## Status

- Initial beta: 2024-08-14
- GA on Anthropic API: 2024-12-17
- Bedrock + Vertex AI: preview at GA, GA later
