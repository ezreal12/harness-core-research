---
url: https://arxiv.org/abs/2305.18323
title: ReWOO: Decoupling Reasoning from Observations for Efficient Augmented Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: tool-call-optimization
authors: Binfeng Xu, Zhiyuan Peng, Bowen Lei, Subhabrata Mukherjee, Yuchen Liu, Dongkuan Xu
year: 2023
venue: arXiv preprint
---

# ReWOO: Decoupling Reasoning from Observations for Efficient Augmented Language Models

Augmented Language Models (ALMs) blend the reasoning capabilities of Large Language Models (LLMs) with tools that allow for knowledge retrieval and action execution. Existing ALM systems trigger LLM thought processes while pulling observations from these tools in an interleaved fashion. Specifically, an LLM reasons to call an external tool, gets halted to fetch the tool's response, and then decides the next action based on all preceding response tokens. Such a paradigm, though straightforward and easy to implement, often leads to huge computation complexity from **redundant prompts and repeated execution**. This study addresses such challenges for the first time, proposing a modular paradigm ReWOO (Reasoning WithOut Observation) that **detaches the reasoning process from external observations**, thus significantly reducing token consumption.

Comprehensive evaluations across six public NLP benchmarks and a curated dataset reveal consistent performance enhancements with our proposed methodology. Notably, ReWOO achieves **5x token efficiency and 4% accuracy improvement on HotpotQA**, a multi-step reasoning benchmark. Furthermore, ReWOO demonstrates **robustness under tool-failure scenarios**.

Beyond prompt efficiency, **decoupling parametric modules from non-parametric tool calls** enables instruction fine-tuning to offload LLMs into smaller language models, thus substantially reducing model parameters. Our illustrative work offloads reasoning ability from **175B GPT3.5 into 7B LLaMA**, demonstrating the significant potential for truly efficient and scalable ALM systems.

Subjects: Computation and Language (cs.CL); Artificial Intelligence (cs.AI)

Submitted 23 May 2023. arXiv:2305.18323. DOI: 10.48550/arXiv.2305.18323

## 이 출처가 "도구 호출 횟수 최적화"와 관련된 이유

ReWOO는 **ReAct의 인터리브된 Thought-Action-Observation 루프가 토큰 낭비를 유발한다는 문제를 명시적으로 분석**하고, Plan → Tool call batch → Solve의 3-모듈 구조로 분리해 **도구 호출 횟수와 토큰 소비를 동시에 줄이는 대표 기법**이다. HotpotQA에서 5× 토큰 효율, 4% 정확도 향상, 그리고 도구 실패 시나리오에서도 강건함을 보였다. 또한 175B→7B 모델 증류로 동일한 호출 패턴을 더 작은 모델에서 재현 가능함을 보여, **도구 호출 횟수 최적화와 모델 크기 최적화의 결합** 사례다.
