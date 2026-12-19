---
url: https://arxiv.org/abs/2403.04797
title: Found in the Middle: How Language Models Use Long Contexts Better via Plug-and-Play Positional Encoding
fetched_at: 2026-08-31
source_type: arxiv
relevance: info-ordering
authors: Zhenyu Zhang, Runjin Chen, Shiwei Liu, Zhewei Yao, Olatunji Ruwase, Beidi Chen, Xiaoxia Wu, Zhangyang Wang
year: 2024
venue: arXiv (UT Austin & Microsoft)
---

# Found in the Middle: How Language Models Use Long Contexts Better via Plug-and-Play Positional Encoding

This paper aims to overcome the "lost-in-the-middle" challenge of large language models (LLMs). While recent advancements have successfully enabled LLMs to perform stable language modeling with up to 4 million tokens, the persistent difficulty faced by most LLMs in identifying relevant information situated in the middle of the context has not been adequately tackled. To address this problem, this paper introduces Multi-scale Positional Encoding (Ms-PoE) which is a simple yet effective plug-and-play approach to enhance the capacity of LLMs to handle the relevant information located in the middle of the context, without fine-tuning or introducing any additional overhead. Ms-PoE leverages the position indice rescaling to relieve the long-term decay effect introduced by RoPE, while meticulously assigning distinct scaling ratios to different attention heads to preserve essential knowledge learned during the pre-training step, forming a multi-scale context fusion from short to long distance. Extensive experiments with a wide range of LLMs demonstrate the efficacy of our approach. Notably, Ms-PoE achieves an average accuracy gain of up to 3.8 on the Zero-SCROLLS benchmark over the original LLMs. Code are available at https://github.com/VITA-Group/Ms-PoE.

Comments: Submitted on 4 March 2024

## 이 출처가 "정보 배치 순서"와 관련된 이유
Ms-PoE는 RoPE의 long-term decay를 position indice rescaling으로 완화하고 attention head별로 다른 scaling ratio를 할당해 plug-and-play로 중간 위치 정보 활용을 개선한다. 정보 배치 순서 문제를 fine-tuning 없이 positional encoding 측면에서 해결한 대표 기법.
