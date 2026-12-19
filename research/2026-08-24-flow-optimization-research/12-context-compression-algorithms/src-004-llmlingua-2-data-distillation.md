---
id: src-004
fetched_at: 2026-08-24T11:08:00Z
url: https://arxiv.org/abs/2403.12968
canonical_url: ""
source_type: paper
title: LLMLingua-2: Data Distillation for Efficient and Faithful Compressors for Prompt Compression
authors: ["Huiqiang Jiang", "Qianhui Wu", "Chin-Yew Lin", "Yuqing Yang", "Lili Qiu"]
organization: Microsoft Research
published_or_released: 2024-03-19
relevance_axes: ["12"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebFetch로 arxiv 초록 발췌. ACL Findings 2024 accept 명시."
---

# 원문 발췌 / 본문

## 동기
- 기존 LLMLingua는 정보 엔트로피를 점수로 사용. 그러나 **엔트로피는 unidirectional context만 사용**하며 압축 목적과 정렬되지 않는다 → suboptimal.

## 방법론 — 데이터 증류 + Transformer 분류기
1. **프롬프트 압축을 토큰 분류 문제로 재구성** → 원본 프롬프트에 대한 faithfulness 보장.
2. **Transformer encoder** (XLM-RoBERTa-large, mBERT) — 양방향 컨텍스트 캡처.
3. 압축 목적에 명시적으로 학습된 작은 모델로 latency 감소.

## 데이터 증류
- GPT-3.5/4 같은 강한 LLM에서 지식 증류.
- 추출적(extractive) 압축 데이터셋을 새로 구성.

## 정량 결과
- **3x–6x 더 빠름** (기존 prompt compression 방법 대비).
- **End-to-end latency 1.6x–2.9x 가속**.
- **압축 비율 2x–5x** (LLMLingua보다 보수적이나 faithfulness ↑).

## 평가 벤치마크
- In-domain / OOD 모두 평가:
  - MeetingBank
  - LongBench
  - ZeroScrolls
  - GSM8K
  - BBH
- 강한 baseline 대비 유의미한 개선.

## 인용 가능한 사실
- Code: aka.ms/LLMLingua-2
- Acceptance: Findings of ACL 2024.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 **(5) 다중 메트릭 + 노출**과 연결된다. LLMLingua-2는 "압축 비율"만 보지 않고 **faithfulness**(원본과의 충실도)를 별도 측정 지표로 채택. 본 프로젝트가 다양한 압축 알고리즘(SWCC/MESA/RSER/ATB)을 다중 메트릭으로 평가할 때, **compression ratio vs faithfulness vs latency** 삼축을 기본 평가 차트로 가져가야 한다는 근거.

# 추후 검증 필요

- 분류기 학습 데이터의 정확한 규모와 출처 (GPT-4가 라벨링한 코퍼스 크기 등).
- LongBench/ZeroScrolls에서의 정확한 수치.