---
url: https://arxiv.org/abs/2311.05772
title: "ADaPT: As-Needed Decomposition and Planning with Language Models"
fetched_at: 2026-08-31
source_type: arxiv
relevance: problem-decomposition
authors: Archiki Prasad, Alexander Koller, Mareike Hartmann, Peter Clark, Ashish Sabharwal, Mohit Bansal, Tushar Khot
year: 2023
venue: NAACL 2024 Findings
---

# ADaPT: As-Needed Decomposition and Planning with Language Models

\[Submitted on 8 Nov 2023, last revised 8 Apr 2024 (v2)\]

**arXiv:2311.05772** (cs.AI)

**Authors:** Archiki Prasad, Alexander Koller, Mareike Hartmann, Peter Clark, Ashish Sabharwal, Mohit Bansal, Tushar Khot

## Abstract

Large Language Models (LLMs) are increasingly being used for interactive decision-making tasks requiring planning and adapting to the environment. Recent works employ LLMs-as-agents in broadly two ways: iteratively determining the next action (iterative executors) or generating plans and executing sub-tasks using LLMs (plan-and-execute). However, these methods struggle with task complexity, as the inability to execute any sub-task may lead to task failure. To address these shortcomings, we introduce As-Needed Decomposition and Planning for complex Tasks (ADaPT), an approach that explicitly plans and decomposes complex sub-tasks as-needed, i.e., when the LLM is unable to execute them. ADaPT recursively decomposes sub-tasks to adapt to both task complexity and LLM capability. Our results demonstrate that ADaPT substantially outperforms established strong baselines, achieving success rates up to 28.3% higher in ALFWorld, 27% in WebShop, and 33% in TextCraft -- a novel compositional dataset that we introduce. Through extensive analysis, we illustrate the importance of multilevel decomposition and establish that ADaPT dynamically adjusts to the capabilities of the executor LLM as well as to task complexity.

## Subjects

Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Machine Learning (cs.LG)

## 이 출처가 "문제 분해 정확성"과 관련된 이유

ADaPT는 LLM이 실행하지 못하는 부분 작업이 발견되면 그때만 재귀적으로 분해하는 "필요 시 분해(as-needed decomposition)" 전략이다. 과도한 분해와 분해 부족 사이의 균형을 잡아 ALFWorld·WebShop·TextCraft 모두에서 큰 폭의 성공률 향상을 보고한다. 분해 정확성을 능동적으로 조정하는 최신 기법이다.
