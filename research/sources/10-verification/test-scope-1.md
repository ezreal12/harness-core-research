---
url: https://arxiv.org/abs/2310.06770
title: SWE-bench: Can Language Models Resolve Real-World GitHub Issues?
fetched_at: 2026-08-31
source_type: arxiv
relevance: test-scope
authors: Carlos E. Jimenez, John Yang, Alexander Wettig, Shunyu Yao, Kexin Pei, Ofir Press, Karthik Narasimhan
year: 2023
venue: ICLR 2024
---

# SWE-bench: Can Language Models Resolve Real-World GitHub Issues?

## Abstract

Language models have outpaced our ability to evaluate them effectively, but for their future development it is essential to study the frontier of their capabilities. We find real-world software engineering to be a rich, sustainable, and challenging testbed for evaluating the next generation of language models. To this end, we introduce SWE-bench, an evaluation framework consisting of $2,294$ software engineering problems drawn from real GitHub issues and corresponding pull requests across $12$ popular Python repositories. Given a codebase along with a description of an issue to be resolved, a language model is tasked with editing the codebase to address the issue. Resolving issues in SWE-bench frequently requires understanding and coordinating changes across multiple functions, classes, and even files simultaneously, calling for models to interact with execution environments, process extremely long contexts and perform complex reasoning that goes far beyond traditional code generation tasks. Our evaluations show that both state-of-the-art proprietary models and our fine-tuned model SWE-Llama can resolve only the simplest issues. The best-performing model, Claude 2, is able to solve a mere $1.96$% of the issues. Advances on SWE-bench represent steps towards LMs that are more practical, intelligent, and autonomous.

## Comments

Data, code, and leaderboard are available at https://www.swebench.com ICLR 2024, https://openreview.net/forum?id=VTF8yNQM66

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Software Engineering (cs.SE)

## Submission History

- [v1] Tue, 10 Oct 2023 16:47:29 UTC (2,003 KB)
- [v2] Fri, 5 Apr 2024 18:16:29 UTC (2,258 KB)
- [v3] Mon, 11 Nov 2024 23:05:04 UTC (2,398 KB)

## DOI

https://doi.org/10.48550/arXiv.2310.06770

## 이 출처가 "테스트 범위 결정"과 관련된 이유
2,294개의 실제 GitHub issue-Pull Request 쌍을 12개의 Python 레포에서 수집해 LLM이 코드베이스를 자율 편집해 문제를 해결하는지 평가하는 SWE-bench 벤치마크를 제시. 에이전트 검증 범위를 "단위 테스트 통과"가 아니라 "실제 사용자가 제기한 issue 해결"로 정의하면서, 테스트 범위를 결정할 때 (a) 사람의 실제 분포, (b) 다중 파일/함수 의존성, (c) 실행 환경 상호작용을 모두 포함해야 한다는 표준을 정립했다.
