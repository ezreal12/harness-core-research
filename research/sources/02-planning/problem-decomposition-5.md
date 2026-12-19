---
url: https://arxiv.org/abs/2302.04761
title: "Toolformer: Language Models Can Teach Themselves to Use Tools"
fetched_at: 2026-08-31
source_type: arxiv
relevance: problem-decomposition
authors: Timo Schick, Jane Dwivedi-Yu, Roberto Dessì, Roberta Raileanu, Maria Lomeli, Luke Zettlemoyer, Nicola Cancedda, Thomas Scialom
year: 2023
venue: arXiv
---

# Toolformer: Language Models Can Teach Themselves to Use Tools

\[Submitted on 9 Feb 2023\]

**arXiv:2302.04761** (cs.CL)

**Authors:** Timo Schick, Jane Dwivedi-Yu, Roberto Dessì, Roberta Raileanu, Maria Lomeli, Luke Zettlemoyer, Nicola Cancedda, Thomas Scialom

## Abstract

Language models (LMs) exhibit remarkable abilities to solve new tasks from just a few examples or textual instructions, especially at scale. They also, paradoxically, struggle with basic functionality, such as arithmetic or factual lookup, where much simpler and smaller models excel. In this paper, we show that LMs can teach themselves to use external tools via simple APIs and achieve the best of both worlds. We introduce Toolformer, a model trained to decide which APIs to call, when to call them, what arguments to pass, and how to best incorporate the results into future token prediction. This is done in a self-supervised way, requiring nothing more than a handful of demonstrations for each API. We incorporate a range of tools, including a calculator, a Q&A system, two different search engines, a translation system, and a calendar. Toolformer achieves substantially improved zero-shot performance across a variety of downstream tasks, often competitive with much larger models, without sacrificing its core language modeling abilities.

## Subjects

Computation and Language (cs.CL)

## 이 출처가 "문제 분해 정확성"과 관련된 이유

Toolformer는 LLM이 어떤 API를 호출할지·언제 호출할지·인자를 어떻게 넘길지를 자체 지도(self-supervised) 방식으로 학습해 외부 도구 사용을 가능하게 한다. 작업을 의미 단위로 분해하고 각 단위에 가장 적합한 도구를 매핑하는 정확성 문제를 다룬다.
