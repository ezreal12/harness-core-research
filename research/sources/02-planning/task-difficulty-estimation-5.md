---
url: https://arxiv.org/abs/2310.06770
title: "SWE-bench: Can Language Models Resolve Real-World GitHub Issues?"
fetched_at: 2026-08-31
source_type: arxiv
relevance: task-difficulty-estimation
authors: Carlos E. Jimenez, John Yang, Alexander Wettig, Shunyu Yao, Kexin Pei, Ofir Press, Karthik Narasimhan
year: 2023
venue: ICLR 2024
---

# SWE-bench: Can Language Models Resolve Real-World GitHub Issues?

\[Submitted on 10 Oct 2023, last revised 11 Nov 2024 (v3)\]

**arXiv:2310.06770** (cs.CL)

**Authors:** Carlos E. Jimenez, John Yang, Alexander Wettig, Shunyu Yao, Kexin Pei, Ofir Press, Karthik Narasimhan

## Abstract

Language models have outpaced our ability to evaluate them effectively, but for their future development it is essential to study the frontier of their capabilities. We find real-world software engineering to be a rich, sustainable, and challenging testbed for evaluating the next generation of language models. To this end, we introduce SWE-bench, an evaluation framework consisting of 2,294 software engineering problems drawn from real GitHub issues and corresponding pull requests across 12 popular Python repositories. Given a codebase along with a description of an issue to be resolved, a language model is tasked with editing the codebase to address the issue. Resolving issues in SWE-bench frequently requires understanding and coordinating changes across multiple functions, classes, and even files simultaneously, calling for models to interact with execution environments, process extremely long contexts and perform complex reasoning that goes far beyond traditional code generation tasks. Our evaluations show that both state-of-the-art proprietary models and our fine-tuned model SWE-Llama can resolve only the simplest issues. The best-performing model, Claude 2, is able to solve a mere 1.96% of the issues. Advances on SWE-bench represent steps towards LMs that are more practical, intelligent, and autonomous.

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Software Engineering (cs.SE)

## 이 출처가 "작업 난이도 추정"과 관련된 이유

SWE-bench는 12개 Python 저장소에서 추출한 2,294개의 실제 GitHub 이슈로 구성된 코딩 에이전트 벤치마크이다. 다중 함수·파일 동시 수정, 실행 환경 상호작용, 긴 컨텍스트 처리 등 난이도가 매우 높고, 최고 모델조차 1.96%만 해결해 "난이도가 높은 작업"의 정량적 기준선을 제시한다.
