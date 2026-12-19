---
url: https://arxiv.org/abs/2410.10813
title: "LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory"
fetched_at: 2026-08-31
source_type: arxiv
relevance: memory-retrieval
authors: ["Di Wu", "Hongwei Wang", "Wenhao Yu", "Yuwei Zhang", "Kai-Wei Chang", "Dong Yu"]
year: 2024
venue: ICLR 2025
---

# LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory

**arXiv:2410.10813 (cs.CL), ICLR 2025**

## Abstract (verbatim)
"Recent large language model (LLM)-driven chat assistant systems have integrated memory components to track user-assistant chat histories, enabling more accurate and personalized responses. However, their long-term memory capabilities in sustained interactions remain underexplored. We introduce LongMemEval, a comprehensive benchmark designed to evaluate five core long-term memory abilities of chat assistants: information extraction, multi-session reasoning, temporal reasoning, knowledge updates, and abstention. With 500 meticulously curated questions embedded within freely scalable user-assistant chat histories, LongMemEval presents a significant challenge to existing long-term memory systems, with commercial chat assistants and long-context LLMs showing a 30% accuracy drop on memorizing information across sustained interactions. We then present a unified framework that breaks down the long-term memory design into three stages: indexing, retrieval, and reading. Built upon key experimental insights, we propose several memory design optimizations including session decomposition for value granularity, fact-augmented key expansion for indexing, and time-aware query expansion for refining the search scope. Extensive experiments show that these optimizations greatly improve both memory recall and downstream question answering on LongMemEval. Overall, our study provides valuable resources and guidance for advancing the long-term memory capabilities of LLM-based chat assistants, paving the way toward more personalized and reliable conversational AI. Our benchmark and code are publicly available at https://github.com/xiaowu0162/LongMemEval."

## Authors / Status
- Di Wu, Hongwei Wang, Wenhao Yu, Yuwei Zhang, Kai-Wei Chang, Dong Yu.
- ICLR 2025 채택. v1: 2024-10-14; v2: 2025-03-04.
- 코드/데이터: https://github.com/xiaowu0162/LongMemEval

## 평가 대상 5개 능력과 3단계 프레임워크
**5개 능력 (core abilities)**: information extraction, multi-session reasoning, temporal reasoning, knowledge updates, abstention.
**3단계 프레임워크**: indexing → retrieval → reading.
**500개 정제된 질문**, 사용자-어시스턴트 chat history 안에 매립됨. 상용 chat 어시스턴트와 long-context LLM 모두 sustained interaction에서 정확도가 약 30% 하락.

## 최적화 기법
- **Session decomposition**: 값 단위를 세밀하게 쪼갬.
- **Fact-augmented key expansion**: 인덱싱 단계에서 사실로 키 확장.
- **Time-aware query expansion**: 검색 범위를 시간 인지적으로 정제.

## 이 출처가 "필요한 기억의 검색"과 관련된 이유
LongMemEval은 retrieval 자체를 단일 평가가 아니라 indexing→retrieval→reading 3단계로 분해해 측정한다. Mem0·MemAgent·Zep·ChatGPT 등 상용 시스템들이 sustained interaction에서 같은 질문을 놓치는 패턴을 보이고, session decomposition·fact-augmented key·time-aware query expansion 등 retrieval 품질을 직접 끌어올리는 최적화 3종을 함께 제안한다. 즉 "기억은 저장했는데 검색이 안 된다"는 failure mode의 표준 벤치마크.
