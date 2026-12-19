---
id: src-010
fetched_at: 2026-08-24T11:16:00Z
url: https://research.trychroma.com/context-rot
canonical_url: ""
source_type: blog
title: Context Rot: How LLMs Degrade with Long Contexts (Chroma research report)
authors: ["Chroma Research"]
organization: Chroma (AI research group)
published_or_released: 2024 (late)
relevance_axes: ["12"]
already_in_landscape: no
duplicate_of: ""
reliability: secondary
access_notes: "WebSearch로 요약만 확보. 원문 직접 발췌 불가 — secondary로 분류."
---

# 원문 발췌 / 본문 (WebSearch 결과 기반)

## Context Rot 정의
- LLM이 **컨텍스트 윈도우가 채워질수록 성능이 저하**되는 현상.
- 기술적 최대 토큰 한도보다 **훨씬 이른 시점**에서 발생.
- 모델이 200K 토큰을 지원하더라도, 실제 **effective context**는 훨씬 작을 수 있음.

## 핵심 발견
1. **비선형 성능 저하**: 토큰이 추가될수록 정확도가 떨어지며 종종 급격히 감소.
2. **Lost in the middle의 상위 개념**: 단순 retrieval 실패뿐 아니라 **추론 품질 저하, 환각 증가, instruction following 약화**를 포함.
3. **Effective vs. advertised context**: 광고된 1M 윈도우 대비 실제 32K–128K만 안정적.
4. **작업 의존성**: 작업별로 저하 속도 다름. 단순 retrieval은 유지되고 multi-step 추론/코드 생성은 빠르게 무너짐.

## 추정 원인
- **Attention dilution**: 토큰이 많아질수록 각 토큰의 attention 가중치 감소.
- **Positional encoding 문제**: 모델이 위치 인코딩의 모든 범위에서 충분히 학습되지 않음.
- **학습 데이터 분포**: 짧은 컨텍스트 위주 학습.
- **Computational interference**: 충돌하거나 산만하게 만드는 정보 확률 ↑.

## 관련 연구
- Lost in the Middle (Liu et al., 2023) — 본 논문의 직접 전신.
- **NoLiMa** (No Length Misgeneralization) — long context 추론 벤치마크.
- **RULER** — long context retrieval & reasoning.
- **BABILong** — 극단적 long context 추론.
- LongBench, L-Eval, InfiniteBench.

## 실용 시사점
- **RAG가 여전히 선호됨**: 전체를 프롬프트에 stuffing하는 것보다 관련 청크만 retrieve하는 게 종종 더 좋음.
- **Context engineering** 중요: 토큰 수 최대화보다 신중한 큐레이션.
- **Cost vs benefit**: 긴 컨텍스트는 비용이 비싸고 관련 없는 콘텐츠 많으면 결과가 더 나빠질 수 있음.

## 용어 출처
- "Context Rot"은 **2024년 말 Chroma 연구 그룹**이 처음 대중화.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 **(5) 다중 메트릭 + 노출**과 가장 직접 연결된다.
이 보고서는 **advertised vs effective context** 차이를 명시적으로 측정하라고 요구한다 — 본 프로젝트가 압축 알고리즘을 평가할 때 "advertised max 토큰 / effective max 토큰" 비율을 별도 메트릭으로 채택해야 함을 시사.
또한 단순 retrieval 외에 **추론 품질, 환각, instruction following**까지 떨어뜨리는 압축기는 "단순 토큰 절감기"가 아니라 "품질 저하기"로 분류해야 한다는 기준을 제시.

# 추후 검증 필요

- Chroma 원문 보고서 URL 정확히 확인 필요 (현재는 secondary summary).
- RULER, NoLiMa, BABILong 각각의 arxiv ID 정확히 매핑 필요.
- 본 프로젝트가 effective context를 어떻게 정량 측정할지 자체 프로토콜 정의 필요.