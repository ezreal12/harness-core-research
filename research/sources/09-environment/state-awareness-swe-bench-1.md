---
url: https://arxiv.org/abs/2310.06770
title: SWE-bench: Can Language Models Resolve Real-World GitHub Issues?
fetched_at: 2026-08-31
source_type: arxiv
relevance: state-awareness
authors: Carlos E. Jimenez, John Yang, Alexander Wettig, Shunyu Yao, Kexin Pei, Ofir Press, Karthik Narasimhan
year: 2023
venue: ICLR 2024
---

# SWE-bench: Can Language Models Resolve Real-World GitHub Issues?

## Abstract

Language models have outpaced our ability to evaluate them effectively, but for their future development it is essential to study the frontier of their capabilities. We find real-world software engineering to be a rich, sustainable, and challenging testbed for evaluating the next generation of language models. To this end, we introduce SWE-bench, an evaluation framework consisting of 2,294 software engineering problems drawn from real GitHub issues and corresponding pull requests across 12 popular Python repositories. Given a codebase along with a description of an issue to be resolved, a language model is tasked with editing the codebase to address the issue. Resolving issues in SWE-bench frequently requires understanding and coordinating changes across multiple functions, classes, and even files simultaneously, calling for models to interact with execution environments, process extremely long contexts and perform complex reasoning that goes far beyond traditional code generation tasks. Our evaluations show that both state-of-the-art proprietary models and our fine-tuned model SWE-Llama can resolve only the simplest issues. The best-performing model, Claude 2, is able to solve a mere 1.96% of the issues. Advances on SWE-bench represent steps towards LMs that are more practical, intelligent, and autonomous.

## Submission

- arXiv ID: 2310.06770
- Submitted: 10 Oct 2023 (v1), last revised 11 Nov 2024 (v3)
- Subjects: Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Software Engineering (cs.SE)
- ICLR 2024
- 데이터/코드/리더보드 공개

## 이 출처가 "실제 상태 인식"과 관련된 이유

SWE-bench는 LLM이 거대한 Python 코드베이스(12개 유명 레포, 다수의 함수/클래스/파일이 동시에 얽힌 환경)의 "현재 상태"(어떤 함수가 어떤 역할을 하고, 어떤 파일이 어떻게 import되며, 어떤 테스트가 실패하는지)를 얼마나 정확히 인식하는지를 측정한다. Claude 2의 1.96%라는 매우 낮은 성공률은 LLM이 "코드로 표현된 실제 환경 상태"를 거의 읽지 못하는 초기 정량 증거다. 2024-2026년 후속 연구(SWE-bench Verified, SWE-bench Multilingual, SWE-bench Live) 모두 이 정량 실패를 출발점으로 삼아 환경 인식 정확도를 어떻게 끌어올릴지 측정한다.