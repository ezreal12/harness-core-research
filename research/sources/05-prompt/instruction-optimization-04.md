---
url: https://aclanthology.org/2024.acl-long.395/
title: Prompt Optimization via Adversarial In-Context Learning
fetched_at: 2026-08-31
source_type: conference
relevance: instruction-optimization
authors: Xuan Long Do, Yiran Zhao, Hannah Brown, Yuxi Xie, James Xu Zhao, Nancy F. Chen, Kenji Kawaguchi, Michael Shieh, Junxian He
year: 2024
venue: ACL 2024 (Long Papers)
---

# Prompt Optimization via Adversarial In-Context Learning

## Abstract

We propose a new method, Adversarial In-Context Learning (adv-ICL), to optimize prompts for in-context learning (ICL). Inspired by adversarial learning, adv-ICL is implemented as a two-player game between a generator and discriminator, with LLMs acting as both. In each round, given an input prefixed by task instructions and several exemplars, the generator produces an output. The discriminator then classifies the generator's input-output pair as model-generated or real data. Based on the discriminator's loss, a prompt modifier LLM proposes possible edits to the generator and discriminator prompts, and the edits that most improve the adversarial loss are selected. We show that applying adv-ICL results in significant improvements over state-of-the-art prompt optimization techniques for both open and closed-source models on 13 generation and classification tasks including summarization, arithmetic reasoning, machine translation, data-to-text generation, and the MMLU and big-bench hard benchmarks. In addition, our method is computationally efficient, easily extensible to other LLMs and tasks, and effective in low-resource settings.

## Venue / Metadata

- **Anthology ID:** 2024.acl-long.395
- **Venue:** ACL 2024 (62nd Annual Meeting of the Association for Computational Linguistics), Volume 1: Long Papers
- **Pages:** 7308–7327
- **Date:** August 2024, Bangkok, Thailand
- **DOI:** 10.18653/v1/2024.acl-long.395

## 이 출처가 "지시 구성 최적화"와 관련된 이유

adv-ICL은 두 LLM을 generator / discriminator로 두고 prompt modifier가 자동으로 지시문을 편집·선택하는 "적대적" 자동 최적화 기법이다. 본 카테고리 "지시 구성 최적화"에서 사람이 일일이 few-shot 예시를 고르는 대신, 적대적 손실을 기준으로 자동으로 고품질 예시·지시문을 골라내는 대표 사례로 인용된다.
