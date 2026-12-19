---
url: https://arxiv.org/abs/2306.02561
title: LLM-Blender: Ensembling Large Language Models with Pairwise Ranking and Generative Fusion
fetched_at: 2026-08-31
source_type: arxiv
relevance: result-aggregation
authors: Dongfu Jiang, Xiang Ren, Bill Yuchen Lin
year: 2023
venue: ACL 2023 (arXiv last revised Jun 2023)
---

# LLM-Blender: Ensembling Large Language Models with Pairwise Ranking and Generative Fusion

We present LLM-Blender, an ensembling framework designed to attain consistently superior performance by leveraging the diverse strengths of multiple open-source large language models (LLMs). Our framework consists of two modules: PairRanker and GenFuser, addressing the observation that optimal LLMs for different examples can significantly vary. PairRanker employs a specialized pairwise comparison method to distinguish subtle differences between candidate outputs. It jointly encodes the input text and a pair of candidates, using cross-attention encoders to determine the superior one. Our results demonstrate that PairRanker exhibits the highest correlation with ChatGPT-based ranking. Then, GenFuser aims to merge the top-ranked candidates, generating an improved output by capitalizing on their strengths and mitigating their weaknesses. To facilitate large-scale evaluation, we introduce a benchmark dataset, MixInstruct, which is a mixture of multiple instruction datasets featuring oracle pairwise comparisons. Our LLM-Blender significantly outperform individual LLMs and baseline methods across various metrics, establishing a substantial performance gap.

## 이 출처가 "결과 통합"과 관련된 이유
LLM-Blender는 다수 LLM의 출력에 대해 (1) PairRanker로 후보 간 순위를 매기고, (2) GenFuser가 상위 후보들을 다시 생성·융합해 최종 답변을 만든다. 즉 "에이전트 결과를 어떻게 통합할 것인가"에 대한 표준 reference이며, 12.04 결과 통합에서 "쌍대 비교 랭킹 + 생성적 융합"의 대표 사례로 인용된다.
