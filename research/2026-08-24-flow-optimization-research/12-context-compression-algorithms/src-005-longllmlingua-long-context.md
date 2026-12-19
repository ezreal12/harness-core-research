---
id: src-005
fetched_at: 2026-08-24T11:09:00Z
url: https://arxiv.org/abs/2310.06839
canonical_url: ""
source_type: paper
title: LongLLMLingua: Accelerating and Enhancing LLMs in Long Context Scenarios via Prompt Compression
authors: ["Huiqiang Jiang", "Qianhui Wu", "Chin-Yew Lin", "Yuqing Yang", "Lili Qiu"]
organization: Microsoft Research
published_or_released: 2023-10-10
relevance_axes: ["12"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebFetch로 arxiv 초록 발췌."
---

# 원문 발췌 / 본문

## 문제 — Long Context 3대 난제
1. 더 높은 계산 비용
2. 성능 저하
3. **위치 편향(position bias)**

## 핵심 통찰
> "LLM performance hinges on the density and position of key information in the input prompt."

즉, LLM 성능은 **입력 프롬프트 내 핵심 정보의 밀도와 위치**에 의존한다. 이로부터 두 가지 디자인 결론:
- 프롬프트를 압축해 핵심 정보를 더 **고밀도로** 만든다.
- 동시에 **위치 편향**도 완화한다 (관련 정보를 모델이 잘 attend하는 위치로 재배치).

## 핵심 메커니즘
- **Question-aware coarse-to-fine compression** — 질문과 관련된 부분을 우선 보존.
- **Document reordering** — Lost in the Middle이 밝힌 U-curve의 양 끝으로 핵심 문서를 옮긴다.

## 정량 결과
- **NaturalQuestions**: ~4x 토큰 감소 + GPT-3.5-Turbo에서 21.4% 성능 향상.
- **LooGLE**: 94.0% 비용 감소.
- **일반**: ~10k 토큰 프롬프트에서 2x–6x 압축.
- **End-to-end latency 1.4x–2.6x** 가속.

## LLMLingua 대비 적응
- LLMLingua의 token-level 압축을 long-context 시나리오에 확장.
- 10k 토큰 단위 압축이 가능한 level로 향상.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 **(2) lineage + (3) 포함·제외 이유 기록**과 직접 매핑된다.
LongLLMLingua는 **document reordering**이 압축 정확도를 회복하는 핵심 메커니즘임을 보였다는 점에서, 본 프로젝트의 압축 알고리즘 비교에서 "재정렬 여부"를 1차 분리 변수(controlled variable)로 사용해야 함을 정당화한다.
또한 압축 시 **question-aware** 필터링의 효과를 정량화한 결과는, 본 프로젝트의 평가에서 "질문과의 관련성 점수가 압축 결정에 어떻게 쓰였는가"를 lineage로 추적해야 하는 근거를 제공한다.

# 추후 검증 필요

- Document reordering 알고리즘의 정확한 의사코드 (PDF 본문).
- "21.4% 성능 향상"의 baseline이 무엇인지(원본 full context 대비인지, 비재정렬 압축 대비인지).