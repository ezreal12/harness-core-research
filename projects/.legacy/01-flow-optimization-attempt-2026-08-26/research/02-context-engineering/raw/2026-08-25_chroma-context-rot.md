# Chroma — Context Rot: How Increasing Input Tokens Impacts LLM Performance

- URL: https://research.trychroma.com/context-rot
- fetched_at: 2026-08-25
- source_type: paper (vendor technical report)
- recency: 2025
- license: unknown (Chroma technical report)
- axis: 02

## Key claims

**Chroma Technical Report, July 14, 2025. Authors: Kelly Hong, Anton Troynikov, Jeff Huber.**

### Abstract

> Large Language Models (LLMs) are typically presumed to process context uniformly — that is, the model should handle the 10,000th token just as reliably as the 100th. However, in practice, this assumption does not hold. We observe that model performance varies significantly as input length changes, even on simple tasks.

> In this report, we evaluate 18 LLMs, including the state-of-the-art GPT-4.1, Claude 4, Gemini 2.5, and Qwen3 models. Our results reveal that models do not use their context uniformly; instead, their performance grows increasingly unreliable as input length grows.

### Design — 4 controlled experiments

1. **Needle-Question Similarity** — vary needle-question pair cosine similarity; lower similarity → faster degradation with length.
2. **Impact of Distractors** — single distractor reduces performance; 4 distractors compound.
3. **Needle-Haystack Similarity** — non-uniform effect on performance.
4. **Haystack Structure** — "structural coherence consistently hurts model performance" — shuffled haystacks produce better performance than logically structured ones.

### Tasks

- Needle-in-a-Haystack extensions (lexical + non-lexical / NoLiMa-style)
- LongMemEval — focused vs full prompt (113k tokens)
- Repeated Words — replicate sequences

### Key results

> Even a single distractor reduces performance relative to the baseline (needle only), and adding four distractors compounds this degradation further.

> Distractors do not have uniform impact. ... distractors 2 and 3 appear most frequently in hallucinated responses across models.

> Claude Sonnet 4 and Opus 4 are particularly conservative and tend to abstain when uncertain, explicitly stating that no answer can be found. In contrast, GPT models show the highest rates of hallucination, often generating confident but incorrect responses when distractors are present.

> Models perform better on shuffled haystacks than on logically structured ones.

### Conclusion

> Whether relevant information is present in a model's context is not all that matters; what matters more is how that information is presented.

### Code

https://github.com/chroma-core/context-rot
