---
url: https://arxiv.org/abs/2310.06770
title: SWE-bench: Can Language Models Resolve Real-World GitHub Issues?
fetched_at: 2026-08-31
source_type: arxiv
relevance: side-effect-verification
authors: ["Carlos E. Jimenez", "John Yang", "Alexander Wettig", "Shunyu Yao", "Kexin Pei", "Ofir Press", "Karthik Narasimhan"]
year: 2024
venue: ICLR 2024
---

# SWE-bench: Can Language Models Resolve Real-World GitHub Issues?

arXiv:2310.06770 (cs.CL; cs.AI; cs.SE). Submitted 10 Oct 2023; last revised 11 Nov 2024.

## Abstract

> "Language models have outpaced our ability to evaluate them effectively, but for their future development it is essential to study the frontier of their capabilities. We find **real-world software engineering** to be a rich, sustainable, and challenging testbed for evaluating the next generation of language models. To this end, we introduce **SWE-bench, an evaluation framework consisting of 2,294 software engineering problems drawn from real GitHub issues and corresponding pull requests across 12 popular Python repositories**. Given a codebase along with a description of an issue to be resolved, a language model is tasked with editing the codebase to address the issue. Resolving issues in SWE-bench frequently requires understanding and coordinating changes across multiple functions, classes, and even files simultaneously, calling for models to interact with execution environments, process extremely long contexts and perform complex reasoning that goes far beyond traditional code generation tasks. Our evaluations show that both state-of-the-art proprietary models and our fine-tuned model SWE-Llama can resolve only the simplest issues. The best-performing model, **Claude 2, is able to solve a mere 1.96% of the issues.** Advances on SWE-bench represent steps towards LMs that are more practical, intelligent, and autonomous."

Data, code, and leaderboard are available at https://www.swebench.com

## Key contributions

- 2,294 software engineering problems from real GitHub issues
- 12 popular Python repositories
- Tasks require multi-function / multi-file coordination
- The LLM must interact with execution environments (terminal + sandbox) and process long contexts

## Reported results

In the original paper: "The best-performing model, Claude 2, is able to solve a mere 1.96% of the issues." (Initial measurement). Subsequent progress is tracked on the public leaderboard at swebench.com.

## Why this paper matters for side-effect verification

SWE-bench establishes a verification-by-execution contract: an agent's edit is judged solely by whether

1. The pre-existing project test suite previously passing continues to pass
2. The specific test cases added in the original GitHub PR's "FAIL_TO_PASS" set now pass

There is no LLM-as-judge in the loop. Verification is automated, deterministic, and reproducible.

This is the gold standard for "외부 효과의 성공 여부 확인":
- The "external effect" is the resulting codebase state.
- The "success criterion" is the executable test outcome.
- The harness runs the test suite, captures pass/fail counts, and reports diff against a known baseline.

## Subject context

SWE-bench is now the de facto benchmark for software engineering agents. Variants include SWE-bench Multimodal, SWE-bench Verified (a curated subset), SWT-Bench, Commit0.

## 이 출처가 "외부 효과의 성공 여부 확인"과 관련된 이유

SWE-bench는 LLM 에이전트의 외부 효과(코드베이스 변경)의 성공 여부를 사람/LLM 판단 없이 실행 가능한 테스트 통과 여부로만 판정하는 대표 사례다. 2,294개의 실제 GitHub 이슈/PR에서 끌어낸 작업은 (1) FAIL_TO_PASS 테스트 케이스가 통과하고, (2) PASS_TO_PASS 테스트 케이스가 회귀 없이 통과하는 두 가지 조건을 동시에 만족해야 통과한다. 본문은 LLM 하네스의 "외부 효과 검증 = 실행 가능한 oracle" 원칙의 가장 직접적인 학술 사례다.
