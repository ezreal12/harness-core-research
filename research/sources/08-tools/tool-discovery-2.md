---
url: https://arxiv.org/abs/2302.04761
title: Toolformer: Language Models Can Teach Themselves to Use Tools
fetched_at: 2026-08-31
source_type: arxiv
relevance: tool-discovery
authors: Timo Schick, Jane Dwivedi-Yu, Roberto Dessì, Roberta Raileanu, Maria Lomeli, Luke Zettlemoyer, Nicola Cancedda, Thomas Scialom
year: 2023
venue: arXiv preprint (Meta AI)
---

# Toolformer: Language Models Can Teach Themselves to Use Tools

Language models (LMs) exhibit remarkable abilities to solve new tasks from just a few examples or textual instructions, especially at scale. They also, paradoxically, struggle with basic functionality, such as arithmetic or factual lookup, where much simpler and smaller models excel. In this paper, we show that LMs can teach themselves to use external tools via simple APIs and achieve the best of both worlds. We introduce Toolformer, a model trained to decide which APIs to call, when to call them, what arguments to pass, and how to best incorporate the results into future token prediction. This is done in a self-supervised way, requiring nothing more than a handful of demonstrations for each API. We incorporate a range of tools, including a calculator, a Q&A system, two different search engines, a translation system, and a calendar. Toolformer achieves substantially improved zero-shot performance across a variety of downstream tasks, often competitive with much larger models, without sacrificing its core language modeling abilities.

Subjects: Computation and Language (cs.CL)

Submitted 9 Feb 2023. arXiv:2302.04761. DOI: 10.48550/arXiv.2302.04761

## 이 출처가 "사용 가능한 도구 발견"과 관련된 이유

Toolformer는 자기지도 방식으로 LLM이 "주어진 도구 후보(계산기, 검색기, QA 시스템 등)" 중 어떤 도구를 호출할지 자체적으로 결정하도록 학습하는 패러다임을 확립했다. 핵심 contribution 중 하나가 "어떤 도구가 사용 가능한지"에 대한 명시적 후보 셋과 그 위에 호출 여부를 결정하는 분류기(in-sampling with execution feedback) 메커니즘이며, 도구 후보를 LLM의 vocabulary에 인라인으로 노출하는 "API 호출 토큰 삽입" 방식을 제시했다. 이후 tool-use 학습 연구의 사실 표준 베이스라인이 됐다.
