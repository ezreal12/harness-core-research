---
url: https://arxiv.org/abs/2305.04091
title: Plan-and-Solve Prompting: Improving Zero-Shot Chain-of-Thought Reasoning by Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: tool-call-optimization
authors: Lei Wang, Wanyu Xu, Yihuai Lan, Zhiqiang Hu, Yunshi Lan, Roy Ka-Wei Lee, Ee-Peng Lim
year: 2023
venue: ACL 2023
---

# Plan-and-Solve Prompting: Improving Zero-Shot Chain-of-Thought Reasoning by Large Language Models

Large language models (LLMs) have recently been shown to deliver impressive performance in various NLP tasks. To tackle multi-step reasoning tasks, few-shot chain-of-thought (CoT) prompting includes a few manually crafted step-by-step reasoning demonstrations which enable LLMs to explicitly generate reasoning steps and improve their reasoning task accuracy. To eliminate the manual effort, Zero-shot-CoT concatenates the target problem statement with "Let's think step by step" as an input prompt to LLMs. Despite the success of Zero-shot-CoT, it still suffers from three pitfalls: **calculation errors, missing-step errors, and semantic misunderstanding errors**.

To address the missing-step errors, we propose **Plan-and-Solve (PS) Prompting**. It consists of two components:
1. **First, devising a plan to divide the entire task into smaller subtasks**
2. **Then, carrying out the subtasks according to the plan**

To address the calculation errors and improve the quality of generated reasoning steps, we extend PS prompting with more detailed instructions and derive PS+ prompting. We evaluate our proposed prompting strategy on ten datasets across three reasoning problems. The experimental results over GPT-3 show that our proposed zero-shot prompting **consistently outperforms Zero-shot-CoT across all datasets by a large margin**, is comparable to or exceeds Zero-shot-Program-of-Thought Prompting, and has comparable performance with 8-shot CoT prompting on the math reasoning problem.

Subjects: Computation and Language (cs.CL)

Submitted 6 May 2023 (v1), last revised 26 May 2023 (v3). arXiv:2305.04091. DOI: 10.48550/arXiv.2305.04091

## 이 출처가 "도구 호출 횟수 최적화"와 관련된 이유

Plan-and-Solve(PS) 프롬프팅은 **CoT가 한 번에 한 단계씩 진행하며 missing step 오류로 인해 도구 호출 횟수가 불필요하게 늘어나는 현상을 분석**하고, "전체 계획을 먼저 세우고 → 단계별 수행"으로 구조화해 **호출 단계 수와 결측 단계 오류를 동시에 줄이는 기법**이다. Zero-shot-CoT 대비 모든 데이터셋에서 큰 폭으로 개선됐고, PS+는 계산 오류까지 명시적 지시로 다룬다. 이 계획→실행 분리 패턴은 이후 ReWOO, Plan-and-Execute 에이전트의 직접적 이론적 토대가 됐다.
