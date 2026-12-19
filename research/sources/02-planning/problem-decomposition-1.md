---
url: https://arxiv.org/abs/2303.17580
title: "HuggingGPT: Solving AI Tasks with ChatGPT and its Friends in Hugging Face"
fetched_at: 2026-08-31
source_type: arxiv
relevance: problem-decomposition
authors: Yongliang Shen, Kaitao Song, Xu Tan, Dongsheng Li, Weiming Lu, Yueting Zhuang
year: 2023
venue: arXiv
---

# HuggingGPT: Solving AI Tasks with ChatGPT and its Friends in Hugging Face

\[Submitted on 30 Mar 2023, last revised 3 Dec 2023 (v4)\]

**arXiv:2303.17580** (cs.CL)

**Authors:** Yongliang Shen, Kaitao Song, Xu Tan, Dongsheng Li, Weiming Lu, Yueting Zhuang

## Abstract

Solving complicated AI tasks with different domains and modalities is a key step toward artificial general intelligence. While there are numerous AI models available for various domains and modalities, they cannot handle complicated AI tasks autonomously. Considering large language models (LLMs) have exhibited exceptional abilities in language understanding, generation, interaction, and reasoning, we advocate that LLMs could act as a controller to manage existing AI models to solve complicated AI tasks, with language serving as a generic interface to empower this. Based on this philosophy, we present HuggingGPT, an LLM-powered agent that leverages LLMs (e.g., ChatGPT) to connect various AI models in machine learning communities (e.g., Hugging Face) to solve AI tasks. Specifically, we use ChatGPT to conduct task planning when receiving a user request, select models according to their function descriptions available in Hugging Face, execute each subtask with the selected AI model, and summarize the response according to the execution results. By leveraging the strong language capability of ChatGPT and abundant AI models in Hugging Face, HuggingGPT can tackle a wide range of sophisticated AI tasks spanning different modalities and domains and achieve impressive results in language, vision, speech, and other challenging tasks, which paves a new way towards the realization of artificial general intelligence.

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Computer Vision and Pattern Recognition (cs.CV); Machine Learning (cs.LG)

## 이 출처가 "문제 분해 정확성"과 관련된 이유

HuggingGPT는 사용자 요청을 LLM이 받아 1) 작업 계획(task planning), 2) 모델 선택, 3) 부분 작업 실행, 4) 응답 요약의 4단계로 자동 분해한다. 멀티모달 복합 작업을 다수의 단일 모델 작업으로 분해해 정렬·통합하는 대표 사례로, 작업 분해 정확성이 시스템 전체 성능의 핵심임을 보여준다.
