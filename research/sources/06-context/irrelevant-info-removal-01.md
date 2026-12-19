---
url: https://arxiv.org/abs/2502.18915
title: END: Early Noise Dropping for Efficient and Effective Context Denoising
fetched_at: 2026-08-31
source_type: arxiv
relevance: irrelevant-info-removal
authors: Hongye Jin, Pei Chen, Jingfeng Yang, Zhengyang Wang, Fangran Mo, Jinghan Zhang, Meng Jiang, Yifan Gao, Binxuan Huang, Xinyang Zhang, Zheng Li, Tianyi Liu, Huasheng Li, Bing Yin
year: 2025
venue: arXiv (Amazon)
---

# END: Early Noise Dropping for Efficient and Effective Context Denoising

Large Language Models (LLMs) have demonstrated remarkable performance across a wide range of natural language processing tasks. However, they are often distracted by irrelevant or noisy context in input sequences that degrades output quality. This problem affects both long- and short-context scenarios, such as retrieval-augmented generation, table question-answering, and in-context learning. We reveal that LLMs can implicitly identify whether input sequences contain useful information at early layers, prior to token generation. Leveraging this insight, we introduce Early Noise Dropping (END), a novel approach to mitigate this issue without requiring fine-tuning the LLMs. END segments input sequences into chunks and employs a linear prober on the early layers of LLMs to differentiate between informative and noisy chunks. By discarding noisy chunks early in the process, END preserves critical information, reduces distraction, and lowers computational overhead. Extensive experiments demonstrate that END significantly improves both performance and efficiency across different LLMs on multiple evaluation datasets. Furthermore, by investigating LLMs' implicit understanding to the input with the prober, this work also deepens understanding of how LLMs do reasoning with contexts internally.

Comments: arXiv v3 May 2026

## 이 출처가 "불필요 정보 제거"와 관련된 이유
END는 LLM의 초기 layer에서 informative / noisy chunk을 구분하는 linear prober를 학습해, generation 전에 noisy chunk을 제거한다. fine-tuning 없이 노이즈 청소를 수행하므로 "불필요 정보 제거"의 효율적 baseline.
