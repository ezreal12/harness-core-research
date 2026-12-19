---
url: https://arxiv.org/abs/2306.02561
title: "LLM-Blender: Ensembling Large Language Models with Pairwise Ranking and Generative Fusion"
fetched_at: 2026-08-31
source_type: arxiv
relevance: model-comparison-consensus
authors: Dongfu Jiang, Xiang Ren, Bill Yuchen Lin
year: 2023
venue: ACL 2023 (main conference)
---

# LLM-Blender: Ensembling Large Language Models with Pairwise Ranking and Generative Fusion

**arXiv:2306.02561** (cs.CL), submitted 5 Jun 2023 (v1), last revised 30 Jun 2023 (v3). ACL 2023.

## Abstract

We present LLM-Blender, an ensembling framework designed to attain consistently superior performance by leveraging the diverse strengths of multiple open-source large language models (LLMs). Our framework consists of two modules: PairRanker and GenFuser, addressing the observation that optimal LLMs for different examples can significantly vary. PairRanker employs a specialized pairwise comparison method to distinguish subtle differences between candidate outputs. It jointly encodes the input text and a pair of candidates, using cross-attention encoders to determine the superior one. Our results demonstrate that PairRanker exhibits the highest correlation with ChatGPT-based ranking. Then, GenFuser aims to merge the top-ranked candidates, generating an improved output by capitalizing on their strengths and mitigating their weaknesses. To facilitate large-scale evaluation, we introduce a benchmark dataset, MixInstruct, which is a mixture of multiple instruction datasets featuring oracle pairwise comparisons. Our LLM-Blender significantly outperform individual LLMs and baseline methods across various metrics, establishing a substantial performance gap.

## Notes

- PairRanker: a cross-encoder that takes (input, candidate_a, candidate_b) and outputs which is better; trained on oracle pairwise preferences.
- GenFuser: a seq2seq model that takes the top-ranked candidates and the input and generates a fused final output.
- MixInstruct benchmark: mixture of multiple instruction-following datasets with oracle pairwise preference annotations.
- Reports consistent gains over the best individual LLM and over ranking/fusion baselines.
- Project page: https://yuchenlin.xyz/LLM-Blender/

## 이 출처가 "모델 간 결과 비교·합의"과 관련된 이유

LLM-Blender는 "여러 모델의 출력을 먼저 pairwise ranking으로 점수 매긴 뒤 generative fusion으로 합친다"는 모델 간 결과 비교·합의의 표준 baseline이다. 04.04의 "쌍대 비교 랭킹 + 생성적 융합 ensemble" reference 사례로 인용되며, PairRanker는 self-consistency처럼 단일 모델 내부 voting과 달리 cross-encoder가 후보 쌍을 직접 비교한다는 점에서 외부 비교·합의 메커니즘의 대표 사례다.
