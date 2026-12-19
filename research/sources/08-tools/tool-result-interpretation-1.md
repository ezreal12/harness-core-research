---
url: https://lilianweng.github.io/posts/2023-06-23-agent/
title: LLM Powered Autonomous Agents
fetched_at: 2026-08-31
source_type: blog
relevance: tool-result-interpretation
authors: Lilian Weng
year: 2023
venue: Lil'Log (개인 블로그, 후속 인용 多)
---

# LLM Powered Autonomous Agents

Date: June 23, 2023 | Estimated Reading Time: 31 min | Author: Lilian Weng

## Component Three: Tool Use

Tool use is a remarkable and distinguishing characteristic of human beings. We create, modify and utilize external objects to do things that go beyond our physical and cognitive limits. Equipping LLMs with external tools can significantly extend the model capabilities.

**MRKL** (Karpas et al. 2022, arXiv:2205.00445): neuro-symbolic architecture with router LLM + expert modules. Experiments on calculator showed that LLMs (7B Jurassic1-large) failed to **extract the right arguments** for basic arithmetic, and the results highlight "*knowing when to and how to use the tools are crucial*, determined by the LLM capability."

**TALM** (Parisi et al. 2022) and **Toolformer** (Schick et al. 2023, arXiv:2302.04761): expand dataset based on whether a newly added API call annotation can improve the quality of model outputs. Toolformer explicitly inserts API results into LM's next-token prediction.

**HuggingGPT** (Shen et al. 2023, arXiv:2303.17580): 4-stage workflow.
1. **Task planning**: parse user requests into tasks with type/ID/dependencies/arguments.
2. **Model selection**: choose models from list (multiple-choice question format).
3. **Task execution**: expert models execute, log results.
4. **Response generation**: LLM receives execution results and produces summary.

Stage 3-4는 도구 결과를 처리·요약하는 단계다. Lilian은 challenges로 (1) Efficiency improvement is needed as both LLM inference rounds and interactions with other models slow down the process; (2) It relies on a long context window to communicate over complicated task content; (3) Stability improvement of LLM outputs and external model services를 꼽았다.

**API-Bank** (Li et al. 2023, arXiv:2304.08244) — Level-1 평가에서 *API 응답을 보고 모델이 그에 맞게 응답(response based on the API results)* 할 수 있는지 본다. 또한 "the model can choose to **refine and call again if results are not satisfied**" — 즉 결과 해석 → 재호출 결정이 명시적 평가 대상이다.

## Case Studies: AutoGPT

> "A lot of code in AutoGPT is about **format parsing**."

System message에 명시된 21개 명령어와 JSON 응답 포맷은 **자연어 출력으로 들어오는 도구 결과를 다시 JSON으로 파싱**하는 작업이 핵심임을 보여준다.

## Challenges 정리

- **Finite context length**: 도구 호출 컨텍스트와 응답을 모두 컨텍스트 안에 들고 있어야 함
- **Challenges in long-term planning**: unexpected errors에 대한 약한 적응
- **Reliability of natural language interface**: *"LLMs may make formatting errors and occasionally exhibit rebellious behavior (e.g. refuse to follow an instruction). Consequently, much of the agent demo code focuses on parsing model output."* — 도구 결과 해석의 병목이 자연어 인터페이스 신뢰성임을 명시.

## 이 출처가 "도구 결과 해석"과 관련된 이유

이 글은 "도구 결과를 어떻게 파싱·요약·재호출 결정에 쓰느냐"의 표준 분류 체계를 정리한다. (1) HuggingGPT의 4단계 파이프라인에서 Stage 3-4가 도구 결과 해석 단계이고, (2) API-Bank Level-1은 "API 응답 기반 응답 생성"을 명시적으로 평가하며, (3) Reflexion의 heuristic `h_t`가 "consecutive identical actions that lead to the same observation" 패턴을 hallucination으로 정의해 **관측값 변화로부터 실패를 인식**하는 기법을 제시한다. AutoGPT 사례는 실제 에이전트 시스템에서 결과 파싱 코드가 큰 비중을 차지함을 보여주는 실증 사례다.
