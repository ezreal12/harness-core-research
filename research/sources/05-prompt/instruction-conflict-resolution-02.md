---
url: https://arxiv.org/abs/2404.13208
title: The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions
fetched_at: 2026-08-31
source_type: arxiv
relevance: instruction-conflict-resolution
authors: Eric Wallace, Kai Xiao, Reimar Leike, Lilian Weng, Johannes Heidecke, Alex Beutel
year: 2024
venue: OpenAI; arXiv (cs.CR)
---

# The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions

## Abstract

Today's LLMs are susceptible to prompt injections, jailbreaks, and other attacks that allow adversaries to overwrite a model's original instructions with their own malicious prompts. In this work, we argue that one of the primary vulnerabilities underlying these attacks is that LLMs often consider system prompts (e.g., text from an application developer) to be the same priority as text from untrusted users and third parties. To address this, we propose an instruction hierarchy that explicitly defines how models should behave when instructions of different priorities conflict. We then propose a data generation method to demonstrate this hierarchical instruction following behavior, which teaches LLMs to selectively ignore lower-privileged instructions. We apply this method to GPT-3.5, showing that it drastically increases robustness -- even for attack types not seen during training -- while imposing minimal degradations on standard capabilities.

## Submission

- **arXiv ID:** 2404.13208 (cs.CR)
- **Submitted:** 19 Apr 2024
- **Subjects:** Cryptography and Security (cs.CR); Computation and Language (cs.CL); Machine Learning (cs.LG)
- **Authors' affiliation:** OpenAI

## 이 출처가 "지시 충돌 해소"와 관련된 이유

본 논문은 "system / developer / user / tool" 등 우선순위가 다른 여러 출처의 지시가 충돌할 때 LLM이 어떤 쪽을 우선해야 하는지 **명시적 계층(instruction hierarchy)** 으로 정의하고, 그 데이터 생성·학습 절차를 제시한다. 지시 충돌 해소를 "우선순위 규칙"으로 모델 차원에서 해결한 대표 사례이며, 이후 GPT-4o 등 모델에 직접 반영되어 본 카테고리의 핵심 레퍼런스가 된다.
