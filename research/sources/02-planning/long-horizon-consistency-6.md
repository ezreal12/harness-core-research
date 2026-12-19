---
url: https://arxiv.org/abs/2410.01926
title: "MARPLE: A Benchmark for Long-Horizon Inference"
fetched_at: 2026-08-31
source_type: arxiv
relevance: long-horizon-consistency
authors: Emily Jin, Zhuoyi Huang, Jan-Philipp Fränken, Weiyu Liu, Hannah Cha, Erik Brockbank, Sarah Wu, Ruohan Zhang, Jiajun Wu, Tobias Gerstenberg
year: 2024
venue: NeurIPS 2024
---

# MARPLE: A Benchmark for Long-Horizon Inference

\[Submitted on 2 Oct 2024\]

**arXiv:2410.01926** (cs.LG)

**Authors:** Emily Jin, Zhuoyi Huang, Jan-Philipp Fränken, Weiyu Liu, Hannah Cha, Erik Brockbank, Sarah Wu, Ruohan Zhang, Jiajun Wu, Tobias Gerstenberg

## Abstract

Reconstructing past events requires reasoning across long time horizons. To figure out what happened, we need to use our prior knowledge about the world and human behavior and draw inferences from various sources of evidence including visual, language, and auditory cues. We introduce MARPLE, a benchmark for evaluating long-horizon inference capabilities using multi-modal evidence. Our benchmark features agents interacting with simulated households, supporting vision, language, and auditory stimuli, as well as procedurally generated environments and agent behaviors. Inspired by classic ``whodunit'' stories, we ask AI models and human participants to infer which agent caused a change in the environment based on a step-by-step replay of what actually happened. The goal is to correctly identify the culprit as early as possible. Our findings show that human participants outperform both traditional Monte Carlo simulation methods and an LLM baseline (GPT-4) on this task. Compared to humans, traditional inference models are less robust and performant, while GPT-4 has difficulty comprehending environmental changes. We analyze what factors influence inference performance and ablate different modes of evidence, finding that all modes are valuable for performance. Overall, our experiments demonstrate that the long-horizon, multimodal inference tasks in our benchmark present a challenge to current models.

## Subjects

Machine Learning (cs.LG)

## 이 출처가 "장기 작업의 일관성 유지"와 관련된 이유

MARPLE은 장기 추론 능력을 측정하기 위한 멀티모달 벤치마크다. 에이전트가 시�레이션 가정에서 발생한 일련의 사건을 거슬러 올라가 추론해야 하며, GPT-4가 인간보다 현저히 낮은 성능을 보인다. 장기 작업의 일관성·추론 능력을 계량화하는 데 직접 사용되는 평가 도구다.
