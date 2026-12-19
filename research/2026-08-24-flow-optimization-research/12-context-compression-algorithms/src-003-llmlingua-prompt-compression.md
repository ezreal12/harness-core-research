---
id: src-003
fetched_at: 2026-08-24T11:07:00Z
url: https://arxiv.org/abs/2310.05736
canonical_url: https://aclanthology.org/2024.lrec-main.345/
source_type: paper
title: LLMLingua: Compressing Prompts for Accelerated Inference of Large Language Models
authors: ["Huiqiang Jiang", "Qianhui Wu", "Chin-Yew Lin", "Yuqing Yang", "Lili Qiu"]
organization: Microsoft Research
published_or_released: 2023-10-09 (arXiv); 2024 (LREC-COLING)
relevance_axes: ["12"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebFetch로 arxiv 초록 + Microsoft Research 페이지 발췌."
---

# 원문 발췌 / 본문

## 문제 배경
- Chain-of-thought prompting, in-context learning 등으로 프롬프트가 수만 토큰을 넘김.
- 추론 비용과 지연을 줄이기 위한 **프롬프트 압축** 방법론 필요.

## LLMLingua — Coarse-to-Fine Prompt Compression

세 가지 핵심 컴포넌트:

1. **Budget Controller**: 높은 압축 비율에서도 의미적 무결성 보존.
2. **Token-level Iterative Compression Algorithm**: 압축된 내용 간 상호의존성을 모델링.
3. **Instruction Tuning 기반 분포 정렬**: 원본 모델과 압축된 프롬프트를 사용하는 모델 간 분포 차이를 줄임.

## 정량 결과
- **최대 20x 압축 비율**을 성능 손실 최소로 달성.
- 데이터셋: GSM8K, BBH, ShareGPT, Arxiv-March23.
- 다양한 downstream tasks (NLU, 논리 추론, i.i.d./OOD 요약, 다중 문서 QA, 코드 완성)에서 SOTA.
- End-to-end latency 최대 **4.1x 가속**.
- 비용 최대 **14.6x 절감**.

## 코드
- https://aka.ms/LLMLingua
- GitHub: https://github.com/microsoft/LLMLingua

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 공백 중 **(2) 컨텍스트 조각이 원본에서 요약·재작성·도구 변환을 거쳐 모델 입력에 도달한 경로**에 직접 매핑된다.
LLMLingua는 "어떤 토큰을 버리고 어떤 토큰을 남기는가"의 **알고리즘 표준(baseline)** 역할. 본 프로젝트가 자체 압축기를 만들 때 20x 압축을 benchmark ceiling으로 두고, SWCC/MESA/RSER/ATB가 어떤 토큰을 보존·삭제했는지를 LLMLingua의 budget controller 출력과 비교해 lineage를 재구성할 수 있다.

# 추후 검증 필요

- Budget controller의 수식 (PDF 본문에서 확인 필요).
- 다른 압축 baseline (Selective Context, LLMLingua-2, LongLLMLingua)과의 정량 비교 표.