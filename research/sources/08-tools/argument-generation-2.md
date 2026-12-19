---
url: https://gorilla.cs.berkeley.edu/blogs/7_open_functions_v2.html
title: Gorilla OpenFunctions v2
fetched_at: 2026-08-31
source_type: blog
relevance: argument-generation
authors: Charlie Cheng-Jie Ji, Huanzhi Mao, Fanjia Yan, Ion Stoica, Joseph E. Gonzalez, Shishir G. Patil, Tianjun Zhang
year: 2024
venue: UC Berkeley Gorilla Project Blog
---

# Gorilla OpenFunctions v2

With the latest iteration of Gorilla OpenFunctions-v2, we are delighted to mark significant advancements in function calling for LLMs within the open-source community. As a direct substitute for its predecessor, Gorilla OpenFunctions-v2 retains its open-source ethos while introducing exciting enhancements. These include support for multiple programming languages such as Python, Java, JavaScript, and REST API - the first among both open-source and closed-source models, alongside the ability to handle multiple and parallel function calls, and the ability to determine function relevance.

## 5가지 새 기능

1. **More Data Types** — Python `[string, number, boolean, list, tuple, dict, any]`, Java 동일, JavaScript는 `[string, number, boolean, dict, bigint, array, date, any]`. OpenAI 등 다른 모델은 JSON schema의 6개 타입만 지원해 string으로 우회해야 했으나, OpenFunctions-v2는 **네이티브 타입을 직접 처리**.
2. **Parallel & Multiple Functions** — Multiple(후보 함수 집합에서 0개 이상 선택), Parallel(같은 함수의 여러 호출) 둘 다 지원, 둘이 stack됨.
3. **Function Relevance Detection** — 제공된 함수가 사용자의 요청에 답할 수 없을 때 "Error"를 출력해 환각 호출 방지.
4. **Enhanced Capabilities for RESTful APIs** — url, params, header를 모두 안정적으로 채우는 학습.
5. **Stable Executable Calls** — 사람 개입 없이 직접 실행 가능한 호출 생성.

## 학습 데이터 구성 (총 65,283 쌍)

- Python 패키지 19,353
- Java repositories 16,586
- JavaScript Repositories 4,245
- public-API 6,009
- Command Line Tools 19,090

## 4가지 데이터 증강

1. **Function Name Transformation** — `uber` → `func1` 식 이름 변경으로 API 이름 암기 방지
2. **Parallel Functions Transformation** — 단일 호출 → 다중 호출로 질문 변형
3. **Multiple Functions Transformation** — 후보 함수 1개 → 여러 개로 늘려 선택 학습
4. **Function Relevance Detection Transformation** — 일부 데이터는 의도적으로 부적합한 함수를 제공해 "Error" 학습

## BFCL 벤치마크 성능

- Python Simple: GPT-4를 능가 (open-source 중 최고)
- Multiple/Parallel Function: GPT-4가 우위
- Java, JavaScript, REST API: **Gorilla OpenFunctions-v2가 GPT-4 능가** (특히 REST API에서 URL 누락 없이 안정적)
- 평가: 2k distinct query/API documentation 쌍

## 사용 예시

```python
query = "What's the weather like in the two cities of Boston and San Francisco?"
functions = [{"name": "get_current_weather", ...}]
# Output:
# [get_current_weather(location='Boston, MA'), get_current_weather(location='San Francisco, CA')]
```

Citation: Charlie Cheng-Jie Ji, Huanzhi Mao, Fanjia Yan, Shishir G. Patil, Tianjun Zhang, Ion Stoica, Joseph E. Gonzalez, "Gorilla OpenFunctions v2", 2024.

## 이 출처가 "호출 인수 생성 정확성"과 관련된 이유

OpenFunctions-v2는 **다국어 타입 시스템(Python/JS 네이티브 타입)**과 **65k 규모의 다양한 학습 데이터**로 "함수 signature에 맞는 정확한 인수를 생성하는 능력"을 직접 개선한 사례다. BFCL에서 Python simple 호출 정확도가 GPT-4를 능가하고, REST API에서 GPT-4가 빠뜨리는 `url` 인수를 안정적으로 채워 넣는 비교 사례는 **인수 생성 정확도가 도구 사용 신뢰성의 핵심**임을 보여준다. 4가지 데이터 증강은 "다양한 인수 생성 시나리오"를 학습해 **인수 hallucination을 줄이는 기법**으로 명시돼 있다.
