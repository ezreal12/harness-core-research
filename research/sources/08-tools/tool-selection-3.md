---
url: https://arxiv.org/abs/2306.06624
title: RestGPT: Connecting Large Language Models with Real-World RESTful APIs
fetched_at: 2026-08-31
source_type: arxiv
relevance: tool-selection
authors: Yifan Song, Weimin Xiong, Dawei Zhu, Wenhao Wu, Han Qian, Mingbo Song, Hailiang Huang, Cheng Li, Ke Wang, Rong Yao, Ye Tian, Sujian Li
year: 2023
venue: arXiv preprint
---

# RestGPT: Connecting Large Language Models with Real-World RESTful APIs

Tool-augmented large language models (LLMs) have achieved remarkable progress in tackling a broad range of tasks. However, existing methods are mainly restricted to specifically designed tools and fail to fulfill complex instructions, having great limitations when confronted with real-world scenarios. In this paper, we explore a more realistic scenario by connecting LLMs with RESTful APIs, which adhere to the widely adopted REST software architectural style for web service development. To address the practical challenges of tackling complex instructions, we propose RestGPT, which exploits the power of LLMs and conducts a coarse-to-fine online planning mechanism to enhance the abilities of task decomposition and API selection. RestGPT also contains an API executor tailored for calling RESTful APIs, which can meticulously formulate parameters and parse API responses. To fully evaluate the performance of RestGPT, we propose RestBench, a high-quality benchmark which consists of two real-world scenarios and human-annotated instructions with gold solution paths. Experiments show that RestGPT is able to achieve impressive results in complex tasks and has strong robustness, which paves a new way towards AGI.

Subjects: Computation and Language (cs.CL)

Submitted 11 Jun 2023 (v1), last revised 27 Aug 2023 (v2). arXiv:2306.06624. DOI: 10.48550/arXiv.2306.06624

## 이 출처가 "올바른 도구 선택"과 관련된 이유

RestGPT는 실제 RESTful API에 대해 "coarse-to-fine online planning" 메커니즘을 제안한다. 1단계(coarse)에서 의도에 맞는 API 카테고리/API 후보를 좁히고, 2단계(fine)에서 정확한 endpoint를 선택한다. RestBench의 gold solution path와 비교해 **API 선택 단계에서의 오류율**을 명시적으로 보고한다. 이는 "큰 도구 풀에서 coarse-to-fine 두 단계로 선택을 좁혀가는 패턴"의 대표 사례다.
