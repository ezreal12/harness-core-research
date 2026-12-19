# Raw snapshot — EAGLE-3 paper (Li et al. 2025)

- URL: https://arxiv.org/abs/2503.01840
- fetched_at: 2026-08-25
- source_type: paper (arXiv preprint)
- recency: 2025-03-03 (v1), 2025-04-23 (v3)
- license: unknown (not explicitly stated on arXiv abstract page; EAGLE repo Apache 2.0)

## Headline

"Methods like EAGLE perform autoregression at the feature level, reusing top-layer features from the target model to achieve better results than vanilla speculative sampling. ... In this paper, we introduce **EAGLE-3**, which abandons feature prediction in favor of direct token prediction and replaces reliance on top-layer features with multi-layer feature fusion via a technique named training-time test."

## Results

- Speedup ratio up to **6.5×**
- ~**1.4× improvement over EAGLE-2**
- In SGLang framework: **1.38× throughput improvement at batch size 64**
- Five tasks, both chat and reasoning models

## Why it matters

- EAGLE-2's bottleneck: limited benefit from data scaling because of feature prediction constraints
- EAGLE-3 fix: predict tokens directly + use multi-layer feature fusion (combining features from multiple transformer layers at training time)
- Code at https://github.com/SafeAILab/EAGLE

## Relevance to project

EAGLE-3 is the SOTA speculative-decoding method that vLLM (EAGLEWorkerV2), SGLang (--speculative-algorithm EAGLE3), TensorRT-LLM, and the Speculators library all integrate. Any project measuring wall-clock latency for agentic workloads should consider this as a primary lever.

The vLLM blog (2026-08-13) reports up to **2.00× throughput gain for Kimi-K2.5** and **1.79× for MiniMax-M2.5** with EAGLE3 on AMD Instinct (vLLM blog: "EAGLE3 Speculative Decoding on AMD Instinct GPUs").