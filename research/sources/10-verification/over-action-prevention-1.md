---
url: https://arxiv.org/abs/2212.08073
title: Constitutional AI: Harmlessness from AI Feedback
fetched_at: 2026-08-31
source_type: arxiv
relevance: over-action-prevention
authors: Yuntao Bai, Saurav Kadavath, Sandipan Kundu, Amanda Askell, Jackson Kernion, Andy Jones, Anna Chen, Anna Goldie, Azalia Mirhoseini, Cameron McKinnon, Carol Chen, Catherine Olsson, Christopher Olah, Danny Hernandez, Dawn Drain, Deep Ganguli, Dustin Li, Eli Tran-Johnson, Ethan Perez, Jamie Kerr, Jared Mueller, Jeffrey Ladish, Joshua Landau, Kamal Ndousse, Kamile Lukosuite, Liane Lovitt, Michael Sellitto, Nelson Elhage, Nicholas Schiefer, Noemi Mercado, Nova DasSarma, Robert Lasenby, Robin Larson, Sam Ringer, Scott Johnston, Shauna Kravec, Sheer El Showk, Stanislav Fort, Tamera Lanham, Timothy Telleen-Lawton, Tom Conerly, Tom Henighan, Tristan Hume, Samuel R. Bowman, Zac Hatfield-Dodds, Ben Mann, Dario Amodei, Nicholas Joseph, Sam McCandlish, Tom Brown, Jared Kaplan
year: 2022
venue: arXiv preprint (Anthropic)
---

# Constitutional AI: Harmlessness from AI Feedback

## Abstract

As AI systems become more capable, we would like to enlist their help to supervise other AIs. We experiment with methods for training a harmless AI assistant through self-improvement, without any human labels identifying harmful outputs. The only human oversight is provided through a list of rules or principles, and so we refer to the method as 'Constitutional AI'. The process involves both a supervised learning and a reinforcement learning phase. In the supervised phase we sample from an initial model, then generate self-critiques and revisions, and then finetune the original model on revised responses. In the RL phase, we sample from the finetuned model, use a model to evaluate which of the two samples is better, and then train a preference model from this dataset of AI preferences. We then train with RL using the preference model as the reward signal, i.e. we use 'RL from AI Feedback' (RLAIF). As a result we are able to train a harmless but non-evasive AI assistant that engages with harmful queries by explaining its objections to them. Both the SL and RL methods can leverage chain-of-thought style reasoning to improve the human-judged performance and transparency of AI decision making. These methods make it possible to control AI behavior more precisely and with far fewer human labels.

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI)

## Submission History

- [v1] Thu, 15 Dec 2022 06:19:23 UTC (1,083 KB)

## DOI

https://doi.org/10.48550/arXiv.2212.08073

## 이 출처가 "완료 후 추가 행동 방지"와 관련된 이유
Constitutional AI는 "원칙 목록(constitution)"으로 모델의 행동 범위를 명시적으로 제한하고, RLAIF(RL from AI Feedback)를 통해 자기 답변을 헌장 규칙으로 자기비판/수정하게 만든다. 에이전트가 자기 행동의 과잉(over-action)을 원칙 기반 제약으로 막는 표준 메커니즘이며, "이 행동이 원칙에 부합하는가?"라는 자기 검토 단계를 항상 거치게 해 임의 행동 발생을 방지하는 대표적 설계 패턴이다.
