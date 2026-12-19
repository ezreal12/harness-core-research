---
url: https://arxiv.org/abs/2206.10498
title: "PlanBench: An Extensible Benchmark for Evaluating Large Language Models on Planning and Reasoning about Change"
fetched_at: 2026-08-31
source_type: arxiv
relevance: task-difficulty-estimation
authors: Karthik Valmeekam, Matthew Marquez, Alberto Olmo, Sarath Sreedharan, Subbarao Kambhampati
year: 2022
venue: NeurIPS 2023 Track on Datasets and Benchmarks
---

# PlanBench: An Extensible Benchmark for Evaluating Large Language Models on Planning and Reasoning about Change

\[Submitted on 21 Jun 2022 (v1), last revised 26 Nov 2023 (v4)\]

**arXiv:2206.10498** (cs.CL)

**Authors:** Karthik Valmeekam, Matthew Marquez, Alberto Olmo, Sarath Sreedharan, Subbarao Kambhampati

## Abstract

Generating plans of action, and reasoning about change have long been considered a core competence of intelligent agents. It is thus no surprise that evaluating the planning and reasoning capabilities of large language models (LLMs) has become a hot topic of research. Most claims about LLM planning capabilities are however based on common sense tasks-where it becomes hard to tell whether LLMs are planning or merely retrieving from their vast world knowledge. There is a strong need for systematic and extensible planning benchmarks with sufficient diversity to evaluate whether LLMs have innate planning capabilities. Motivated by this, we propose PlanBench, an extensible benchmark suite based on the kinds of domains used in the automated planning community, especially in the International Planning Competition, to test the capabilities of LLMs in planning or reasoning about actions and change. PlanBench provides sufficient diversity in both the task domains and the specific planning capabilities. Our studies also show that on many critical capabilities-including plan generation-LLM performance falls quite short, even with the SOTA models. PlanBench can thus function as a useful marker of progress of LLMs in planning and reasoning.

## Comments

NeurIPS 2023 Track on Datasets and Benchmarks

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI)

## 이 출처가 "작업 난이도 추정"과 관련된 이유

PlanBench는 자동계획(automated planning) 커뮤니티에서 사용하는 도메인을 기반으로 LLM의 계획 생성 능력을 체계적으로 평가하는 벤치마크이다. 난이도가 다른 여러 계획 작업(plan generation, plan reuse 등)을 정의하고, 도메인 복잡도가 올라갈수록 LLM의 성능이 급격히 떨어진다는 사실을 실험적으로 보여준다. 따라서 작업 난이도를 어떻게 정의하고 측정하는지에 대한 표준 벤치마크 역할을 한다.
