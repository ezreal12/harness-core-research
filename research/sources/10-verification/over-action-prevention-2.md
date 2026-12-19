---
url: https://arxiv.org/abs/2304.15004
title: Are Emergent Abilities of Large Language Models a Mirage?
fetched_at: 2026-08-31
source_type: arxiv
relevance: over-action-prevention
authors: Rylan Schaeffer, Brando Miranda, Sanmi Koyejo
year: 2023
venue: arXiv preprint (NeurIPS 2023)
---

# Are Emergent Abilities of Large Language Models a Mirage?

## Abstract

Recent work claims that large language models display emergent abilities, abilities not present in smaller-scale models that are present in larger-scale models. What makes emergent abilities intriguing is two-fold: their sharpness, transitioning seemingly instantaneously from not present to present, and their unpredictability, appearing at seemingly unforeseeable model scales. Here, we present an alternative explanation for emergent abilities: that for a particular task and model family, when analyzing fixed model outputs, emergent abilities appear due to the researcher's choice of metric rather than due to fundamental changes in model behavior with scale. Specifically, nonlinear or discontinuous metrics produce apparent emergent abilities, whereas linear or continuous metrics produce smooth, continuous predictable changes in model performance. We present our alternative explanation in a simple mathematical model, then test it in three complementary ways: we (1) make, test and confirm three predictions on the effect of metric choice using the InstructGPT/GPT-3 family on tasks with claimed emergent abilities; (2) make, test and confirm two predictions about metric choices in a meta-analysis of emergent abilities on BIG-Bench; and (3) show to choose metrics to produce never-before-seen seemingly emergent abilities in multiple vision tasks across diverse deep networks. Via all three analyses, we provide evidence that alleged emergent abilities evaporate with different metrics or with better statistics, and may not be a fundamental property of scaling AI models.

## Subjects

Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## Submission History

- [v1] Fri, 28 Apr 2023 17:52:25 UTC (20,235 KB)
- [v2] Mon, 22 May 2023 15:56:25 UTC (20,235 KB)

## DOI

https://doi.org/10.48550/arXiv.2304.15004

## 이 출처가 "완료 후 추가 행동 방지"과 관련된 이유
"LLM emergent ability"는 메트릭 선택(nonlinear/discontinuous)에 의해 만들어진 환영(mirage)일 수 있다는 것을 입증. 즉 모델이 갑자기 "스스로 도구 호출을 시작한다" 같은 emergent over-action이 일어나는 것처럼 보일 때, 그것이 실제 능력이 아니라 평가 메트릭의 비선형성 때문일 수 있음을 경고한다. 에이전트가 실제로 emergent 행동을 보일 때 그것을 과잉 행동/능력 발현으로 오인하지 않도록, 측정 도구와 메트릭 자체를 의심하는 정량적 근거를 제공한다.
