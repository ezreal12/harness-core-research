---
url: https://arxiv.org/abs/2602.00004
title: C^2-Cite: Contextual-Aware Citation Generation for Attributed Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: info-provenance
authors: Yue Yu, Ting Bai, HengZhi Lan, Li Qian, Li Peng, Jie Wu, Wei Liu, Jian Luan, Chuan Shi
year: 2026
venue: WSDM26 (originally announced Feb 2026)
---

# C^2-Cite: Contextual-Aware Citation Generation for Attributed Large Language Models

The attribution technique enhances the credibility of LLMs by adding citations to the generated sentences, enabling users to trace back to the original sources and verify the reliability of the output. However, existing instruction-tuned attributed LLMs often fail to properly interpret the contextual semantics of citation symbols (e.g., [i]) during text generation. This shortcoming arises from their insufficient awareness of the context information surrounding citation markers, which in turn leads to disjointed references and poor integration of retrieved knowledge into the generated content. To address this issue, we propose a novel Contextual-aware Citation generation framework (C^2-Cite) that explicitly integrates the semantic relationships between citation markers and their referenced content. Specifically, a contextual citation alignment mechanism is adopted: it first encodes the retrieved document contexts into the symbol representation of citations, then aligns the marker numbers by decoding information from a citation router function. This mechanism enables the transformation of citation markers from generic placeholders into active knowledge pointers that link to the referenced source information. Experimental results on the ALCE benchmark across three datasets validate our framework C^2-Cite++: it outperforms the SOTA baseline by an average of 5.8% in citation quality and 17.4% in response correctness. The implementation is publicly available at https://github.com/BAI-LAB/c2cite.

Comments: WSDM26

## 이 출처가 "정보 출처·변환 추적"과 관련된 이유
C^2-Cite는 citation marker([i])와 참조 문서 간의 semantic 관계를 통합적으로 인코딩해, citation을 단순 placeholder에서 능동적 knowledge pointer로 변환한다. ALCE benchmark에서 citation quality 5.8%, 응답 정확도 17.4% 향상을 보이며 "정보 출처 추적" 정밀화의 최신 사례.
