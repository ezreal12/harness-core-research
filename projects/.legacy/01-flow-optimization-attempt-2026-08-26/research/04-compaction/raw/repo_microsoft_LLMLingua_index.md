# microsoft/LLMLingua — GitHub repo snapshot

- URL: https://github.com/microsoft/LLMLingua
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2023-2024 (LLMLingua), 2024 (LongLLMLingua, LLMLingua-2), 2025 (SecurityLingua)
- license: MIT
- axis: 04

## Repo summary
- 6.6k stars, 418 forks, 85 commits
- License: MIT
- Series: LLMLingua, LongLLMLingua, LLMLingua-2, SecurityLingua

## TL;DR (verbatim)
- "LLMLingua utilizes a compact, well-trained language model (e.g., GPT2-small, LLaMA-7B) to identify and remove non-essential tokens in prompts. This approach enables efficient inference with large language models (LLMs), achieving up to 20x compression with minimal performance loss."

## Papers
- **LLMLingua** (EMNLP 2023) — Jiang, Wu, Lin, Yang, Qiu. "Compressing Prompts for Accelerated Inference of Large Language Models."
- **LongLLMLingua** (ACL 2024, ICLR ME-FoMo 2024) — Jiang, Wu, Luo, Li, Lin, Yang, Qiu. "LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression." Improves RAG by up to 21.4% using 1/4 tokens; 94.0% cost reduction on LooGLE; 1.4x-2.6x end-to-end latency speedup at 2x-6x compression on 10k-token prompts.
- **LLMLingua-2** (ACL 2024 Findings) — Pan, Wu, Jiang, et al. "LLMLingua-2: Data Distillation for Efficient and Faithful Task-Agnostic Prompt Compression." BERT-class encoder, 3x-6x faster than LLMLingua.
- **SecurityLingua** (CoLM 2025) — Li, Ahn, Jiang, Abdi, Yang, Qiu. "Efficient Defense of LLM Jailbreak Attacks via Security-Aware Prompt Compression." 100x less token cost vs LLM guardrails.

## Granularity & triggers
- Compression is **token-level** (or coarse-grained: section-level via `<llmlingua>` tags) — not message-level.
- The user (caller) controls `target_token` or `rate` parameter; there is no automatic trigger from the model side.
- `force_tokens` parameter lets caller pin punctuation/symbols to survive compression.

## For axis 04
- The cleanest reference for "prompt compression as a separate pre-LLM step" — orthogonal to message-level summarization done by Claude/GPT/Gemini.
- LongLLMLingua is the de-facto standard for RAG prompt compression: it re-orders chunks by question-relevance before compressing — a useful pattern to compare against in our project.
- Triggers: explicit, per-call. No automatic thresholding.
