---
id: src-008
fetched_at: 2026-08-24T11:12:00Z
url: https://github.com/microsoft/LLMLingua
canonical_url: https://www.microsoft.com/en-us/research/project/llmlingua/
source_type: oss-code
title: LLMLingua / LongLLMLingua / LLMLingua-2 — Microsoft prompt compression toolkit
authors: ["Huiqiang Jiang", "Qianhui Wu", "Chin-Yew Lin", "Yuqing Yang", "Lili Qiu"]
organization: Microsoft Research
published_or_released: 2023 (v1); 2024 (LLMLingua-2); 지속 업데이트
relevance_axes: ["12"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebFetch로 GitHub README + Microsoft Research 페이지 발췌."
---

# 원문 발췌 / 본문

## 저장소 개요
- Microsoft의 LLMLingua 저장소는 prompt compression OSS 통합 리포지토리.
- 포함 구현:
  - **LLMLingua (original)** — coarse-to-fine prompt compression.
  - **LongLLMLingua** — long context 시나리오용 + document reordering.
  - **LLMLingua-2** — 데이터 증류 기반 faithfulness-보장 압축.

## 사용 목적
- LLM 추론 비용·지연 감소.
- Long-context 작업의 위치 편향 완화.
- Multi-document QA, summarization, code completion 등 downstream 작업 성능 유지.

## 다른 압축 baseline과의 위치
- 본 프로젝트의 "알고리즘 평가"에서 LLMLingua 계열은 **상위 baseline**.
- SWCC, MESA, RSER, ATB와의 정량 비교에서 LLMLingua를 통과해야 "더 좋은 압축기"라 주장 가능.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 **(1) atlas + (6) 블랙박스 관측 프로토콜**과 직접 연결된다.
LLMLingua는 **black-box로 외부에서 호출 가능한 압축기**이므로, 같은 입력에 대해 우리 자체 압축기와 lineage를 비교할 수 있는 표준 reference가 된다.
또한 GitHub 코드 + Microsoft Research 공식 문서가 있으므로, **재현 가능성(reproducibility)** 이 가장 높은 baseline — 우리 평가 프로토콜이 결과 변동을 줄이도록 검증하는 데 적합.

# 추후 검증 필요

- 최신 commit 일자와 라이센스 정확한 텍스트.
- 압축 모델 가중치의 정확한 라이센스 (LLMlingua-2는 XLM-RoBERTa derivative).
- 본 프로젝트에서 LLMLingua를 baseline으로 통합할 때 필요한 호환 인터페이스.