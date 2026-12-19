# LongLLMLingua — raw snapshot

- URL: https://arxiv.org/abs/2310.06839
- fetched_at: 2026-08-25
- source_type: paper
- recency: 2023-10 v1 / 2024-08 v2 / ACL 2024
- license: nonexclusive-distrib (arXiv)
- axis: 10 (cross-axis to 04 — compaction)

## Key facts
- Authors: Huiqiang Jiang, Qianhui Wu, Xufang Luo, Dongsheng Li, Chin-Yew Lin, Yuqing Yang, Lili Qiu (Microsoft)
- Code: https://aka.ms/LongLLMLingua

## Quotes from abstract
- "In long context scenarios, large language models (LLMs) face three main challenges: higher computational cost, performance reduction, and position bias."
- "Research indicates that LLM performance hinges on the density and position of key information in the input prompt."
- "We propose LongLLMLingua for prompt compression towards improving LLMs' perception of the key information to simultaneously address the three challenges."

## Key numbers
- "In the NaturalQuestions benchmark, LongLLMLingua boosts performance by up to **21.4%** with around 4x fewer tokens in GPT-3.5-Turbo"
- "94.0% cost reduction in the LooGLE benchmark"
- "When compressing prompts of about 10k tokens at ratios of 2x-6x, LongLLMLingua can accelerate end-to-end latency by 1.4x-2.6x"

## Why this matters for evaluation
- LongLLMLingua includes an extensive **evaluation suite** across long-context benchmarks (NaturalQuestions, LooGLE, NarrativeQA, etc.) — i.e., the paper doubles as a **comparison of how compression affects evaluation results**
- The paper demonstrates that benchmarks differ in their sensitivity to compression — a context-quality perspective
- The "3 challenges" framing (cost, performance, position bias) is itself a benchmark-design lesson: benchmarks should report all three dimensions
