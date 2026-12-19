---
url: https://gorilla.cs.berkeley.edu/blogs/8_berkeley_function_calling_leaderboard.html
title: Berkeley Function Calling Leaderboard (BFCL)
fetched_at: 2026-08-31
source_type: blog
relevance: argument-generation
authors: Fanjia Yan, Huanzhi Mao, Charlie Cheng-Jie Ji, Ion Stoica, Joseph E. Gonzalez, Tianjun Zhang, Shishir G. Patil
year: 2024
venue: UC Berkeley Gorilla Project Blog (NeurIPS 2024 dataset paper)
---

# Berkeley Function Calling Leaderboard (BFCL)

Beyond chatting, it is increasingly common to integrate Large Language Models (LLMs) to power many applications and software (e.g., Langchain, Llama Index, AutoGPT, Voyager). Models like GPT, Gemini, Llama, Mistral etc, have demonstrated huge potential in this direction with function calling (also called tool calling) capabilities.

We present Berkeley Function Calling Leaderboard (BFCL), the first comprehensive evaluation on the LLM's ability to call functions and tools. We built this dataset from our learnings, to be representative of most users' function calling use-cases, for example, in agents, as a part of enterprise workflows, etc. We consider function calls of various forms including parallel (one function input, multiple invocations of the function output) and multiple (multiple functions input, one function output), diverse languages including Java, JavaScript, etc. Further, we even execute these functions to execute the models, and we also evaluate the model's ability to withhold picking any function when the right function is not available.

## 데이터 구성

- 2,000개 question-function-answer 쌍
- 100 Java, 50 JavaScript, 70 REST API, 100 SQL, 1,680 Python
- 9개 카테고리: function relevance detection, AST 평가(simple/multiple/parallel), 실행 평가(simple/multiple/parallel)

## 평가 메트릭

### AST (Abstract Syntax Tree) Evaluation
- 함수명 매칭 → 필수 파라미터 매칭 → 파라미터 타입/값 매칭 순서로 진행
- 데이터 타입별 매칭 규칙 엄격 적용:
  - `bool`: 문자열 버전 허용 안함
  - `integer`, `float`: Python은 int→float 허용, Java/JS는 엄격 매칭
  - `List`, `Tuple`: 순서 중요, 내부 원소 타입도 재귀 검사
  - `String`: case-insensitive, 일부 구두점 제거 후 비교
  - `Dict`: 키 존재와 값 정확성 검사
  - **Optional Parameters**: 빈 문자열이 정답이면 default 또는 생략 모두 정답

### Executable Function Evaluation
- Non-REST: 함수를 실제로 실행해 Exact match / Real-time match(20% 임계값) / Structural match
- REST: Effective execution + Response type + JSON key consistency

## Common Mistakes (공통 실패 패턴)

1. **GPT의 함수 문서 형식 제한** — number가 float 정밀도를 손실, typing이 제한적
2. **파라미터 암묵적 변환 실패** — 예: `annual_interest_rate: 5%`를 0.05로 변환 실패 (Gorilla-openfunctions는 0.05로 정확히 변환, GPT-4는 5로 출력)
3. **Malformed function call 생성** — `solve_quadratic_equation(a=2, b=6, c=5)` 같은 파라미터만 추출 가능한 비실행형 출력
4. **REST API URL 누락** — GPT-4가 weather API URL을 "Missing"으로 출력, Gorilla OpenFunctions-v2는 올바른 `https://api.open-meteo.com/v1/forecast` 포함

## Cost & Latency

- API 모델: latency = 단일 요청 응답 시간, cost = 1000 function call당 토큰 비용 공식 사용
- 로컬 호스팅 모델: vLLM + 8 V100 GPU 기준 latency, Azure ND40rs-v2 pay-as-you-go 가격으로 cost 추정

Subjects: 없음 (Gorilla 프로젝트 블로그 페이지). Citation: Patil, Mao, Cheng-Jie Ji, Yan, Suresh, Stoica, Gonzalez, "The Berkeley Function Calling Leaderboard (BFCL): From Tool Use to Agentic Evaluation of Large Language Models", NeurIPS 2024.

## 이 출처가 "호출 인수 생성 정확성"과 관련된 이유

BFCL은 "함수 호출 시 **인수의 정확성**을 어떻게 측정하는가"에 대한 사실상 표준 메트릭(AST 평가 + 실행 평가)을 정의했다. 데이터 타입별 매칭 규칙, Optional parameter 처리, malformed call 감지 등은 모두 **LLM이 함수 signature에 맞는 정확한 인수 객체를 생성하는 능력**을 평가한다. Common Mistakes 섹션은 GPT-4 같은 모델이 실제로 어떤 인수 오류를 범하는지(5% vs 0.05, URL 누락 등) 정성적 사례를 모아 보여주며, **인수 생성 정확도가 도구 사용 정확도의 병목**임을 명시적으로 다룬다.
