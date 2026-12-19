---
url: https://arxiv.org/abs/2207.05221
title: Language Models (Mostly) Know What They Know
fetched_at: 2026-08-31
source_type: arxiv
relevance: calibration
authors: Saurav Kadavath, Tom Conerly, Amanda Askell, Tom Henighan, Dawn Drain, Ethan Perez, Nicholas Schiefer, Zac Hatfield-Dodds, Nova DasSarma, Eli Tran-Johnson, Scott Johnston, Sheer El-Showk, Andy Jones, Nelson Elhage, Tristan Hume, Anna Chen, Yuntao Bai, Sam Bowman, Stanislav Fort, Deep Ganguli, Danny Hernandez, Josh Jacobson, Jackson Kernion, Shauna Kravec, Liane Lovitt, Kamal Ndousse, Catherine Olsson, Sam Ringer, Dario Amodei, Tom Brown, Jack Clark, Nicholas Joseph, Ben Mann, Sam McCandlish, Chris Olah, Jared Kaplan
year: 2022
venue: arXiv preprint (Anthropic)
---

# Language Models (Mostly) Know What They Know

## Abstract

We study whether language models can evaluate the validity of their own claims and predict which questions they will be able to answer correctly. We first show that larger models are well-calibrated on diverse multiple choice and true/false questions when they are provided in the right format. Thus we can approach self-evaluation on open-ended sampling tasks by asking models to first propose answers, and then to evaluate the probability "P(True)" that their answers are correct. We find encouraging performance, calibration, and scaling for P(True) on a diverse array of tasks. Performance at self-evaluation further improves when we allow models to consider many of their own samples before predicting the validity of one specific possibility. Next, we investigate whether models can be trained to predict "P(IK)", the probability that "I know" the answer to a question, without reference to any particular proposed answer. Models perform well at predicting P(IK) and partially generalize across tasks, though they struggle with calibration of P(IK) on new tasks. The predicted P(IK) probabilities also increase appropriately in the presence of relevant source materials in the context, and in the presence of hints towards the solution of mathematical word problems. We hope these observations lay the groundwork for training more honest models, and for investigating how honesty generalizes to cases where models are trained on objectives other than the imitation of human writing.

## Comments

23+17 pages; refs added, typos fixed

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## Submission History

- [v1] Mon, 11 Jul 2022 22:59:39 UTC (1,249 KB)
- [v2] Wed, 13 Jul 2022 18:36:41 UTC (1,249 KB)
- [v3] Sat, 16 Jul 2022 15:24:01 UTC (1,251 KB)
- [v4] Mon, 21 Nov 2022 16:38:35 UTC (1,252 KB)

## DOI

https://doi.org/10.48550/arXiv.2207.05221

## 이 출처가 "불확실성·자신감 보정"과 관련된 이유
Anthropic의 본 논문은 P(True) / P(IK) 개념을 도입해 LLM이 자신의 답변 정답 여부를 자체 평가할 수 있는지를 체계적으로 분석한 최초의 대표 연구다. "모델이 자신이 아는 것과 모르는 것을 구분할 수 있는가"라는 calibration 핵심 질문에 대한 표준 baseline과 측정법(Expected Calibration Error, P(True), P(IK))을 제시하므로, 에이전트가 자기신뢰도를 보정해 행동 여부를 결정하는 모든 후속 작업의 출발점이다.
