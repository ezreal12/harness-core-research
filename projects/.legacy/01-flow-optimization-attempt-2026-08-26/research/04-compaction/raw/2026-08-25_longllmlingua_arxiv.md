# arXiv:2310.06839 — LongLLMLingua (paper snapshot)

- URL: https://arxiv.org/abs/2310.06839
- fetched_at: 2026-08-25
- source_type: paper
- recency: 2023-10 (v1), 2024-08 (v2); accepted ACL 2024
- license: arXiv nonexclusive-distrib
- axis: 04

## Title
LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression

## Authors
Huiqiang Jiang, Qianhui Wu, Xufang Luo, Dongsheng Li, Chin-Yew Lin, Yuqing Yang, Lili Qiu (Microsoft Research)

## Abstract (verbatim)
> "In long context scenarios, large language models (LLMs) face three main challenges: higher computational cost, performance reduction, and position bias. Research indicates that LLM performance hinges on the density and position of key information in the input prompt. Inspired by these findings, we propose LongLLMLingua for prompt compression towards improving LLMs' perception of the key information to simultaneously address the three challenges. Our extensive evaluation across various long context scenarios demonstrates that LongLLMLingua not only enhances performance but also significantly reduces costs and latency. For instance, in the NaturalQuestions benchmark, LongLLMLingua boosts performance by up to 21.4% with around 4x fewer tokens in GPT-3.5-Turbo, leading to substantial cost savings. It achieves a 94.0% cost reduction in the LooGLE benchmark. Moreover, when compressing prompts of about 10k tokens at ratios of 2x-6x, LongLLMLingua can accelerate end-to-end latency by 1.4x-2.6x."

## Key facts
- Compression ratio 2x-6x on ~10k tokens gives 1.4x-2.6x end-to-end latency reduction.
- 4x token reduction → +21.4% on NaturalQuestions with GPT-3.5-Turbo.
- 94% cost reduction on LooGLE.
- Code: https://aka.ms/LongLLMLingua

## For axis 04
- Quantified tradeoff data for our project. We can cite the 21.4% gain at 4x compression and 94% cost reduction on LooGLE.
- LongLLMLingua explicitly addresses **position bias** (lost-in-the-middle) by re-ordering remaining chunks.
- Compression is **offline** (caller-triggered) — not part of model runtime.
