# NoLiMa: Long-Context Evaluation Beyond Literal Matching

- URL: https://arxiv.org/abs/2502.05167
- fetched_at: 2026-08-25
- source_type: paper
- recency: 2025 (ICML 2025)
- license: CC BY-NC-SA 4.0
- axis: 02

## Key claims

**Authors: Ali Modarressi, Hanieh Deilamsalehy, Franck Dernoncourt, Trung Bui, Ryan A. Rossi, Seunghyun Yoon, Hinrich Schütze. Adobe Research. arXiv:2502.05167 (v3, Jul 2025).**

### Abstract

> Recent large language models (LLMs) support long contexts ranging from 128K to 1M tokens. A popular method for evaluating these capabilities is the needle-in-a-haystack (NIAH) test, which involves retrieving a "needle" (relevant information) from a "haystack" (long irrelevant context). However, in these benchmarks, models can exploit existing literal matches between the needle and haystack to simplify the task. To address this, we introduce NoLiMa, a benchmark extending NIAH with a carefully designed needle set, where questions and needles have minimal lexical overlap, requiring models to infer latent associations to locate the needle within the haystack.

> We evaluate 13 popular LLMs that claim to support contexts of at least 128K tokens. While they perform well in short contexts (<1K), performance degrades significantly as context length increases. At 32K, for instance, 11 models drop below 50% of their strong short-length baselines. Even GPT-4o, one of the top-performing exceptions, experiences a reduction from an almost-perfect baseline of 99.3% to 69.7%.

### Implications for context engineering

- Pure RAG-style lexical match is NOT what long-context models actually need to handle
- Real retrieval requires semantic / latent association matching
- Even top models degrade ~30pp on non-literal retrieval at 32k
- CoT and reasoning enhancements don't fully close the gap

### Dataset and code

https://github.com/adobe-research/NoLiMa
