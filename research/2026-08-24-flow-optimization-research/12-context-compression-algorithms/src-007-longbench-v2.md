---
id: src-007
fetched_at: 2026-08-24T11:11:00Z
url: https://arxiv.org/abs/2412.15204
canonical_url: https://longbench2.github.io/
source_type: benchmark
title: LongBench v2: Towards Deeper Understanding and Reasoning on Long-Context Documents
authors: ["Yushi Bai", "Shangqing Gu", "Dan Dan", "Peng Wang", "Yichong Yang", "Chen Lin", "Sujian Li", "Xiang Yue", "Mingju Gao", "Yin Zhang", "Cao Liu", "Linfeng Song", "Lifeng Shang"]
organization: Renmin University of China + others
published_or_released: 2024-12-19 (v1); 2025-01-03 (v2)
relevance_axes: ["12"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebFetch로 arxiv 초록 발췌. longbench2.github.io도 WebFetch 가능."
---

# 원문 발췌 / 본문

## 과제 카테고리
1. 단일 문서 QA
2. 다중 문서 QA
3. Long in-context learning
4. Long-dialogue history understanding
5. Code repository understanding
6. Long structured data understanding

## 규모
- **503개의 도전적인 객관식 문항**.
- **컨텍스트 길이: 8k ~ 2M 단어**.
- **약 100명의 고학력 contributor** (다양한 전문 배경).
- 자동 + 수동 품질 검토.

## 난이도 벤치마크
- **인간 전문가 (15분 시간 제한)**: 53.7% 정확도.
- **최고 LLM (직접 답변)**: 50.1%.
- **o1-preview (확장 추론)**: 57.7% — 인간을 4% 앞지름.

## 핵심 발견
- Direct-answer LLM은 인간 baseline을 **underperform**.
- **확장된 추론 + 추론 시점 compute scaling**이 long-context task에서 결정적.
- o1-preview의 reasoning 접근은 extended deliberation의 가치를 입증.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 **(5) 다중 메트릭 + 노출** 공백과 직접 연결된다.
LongBench v2는 단순 정확도 외에 "추론 토큰 수" 등 메트릭을 함께 보는 평가 표준을 제시한다.
또한 **8k ~ 2M 토큰 범위**의 컨텍스트 스펙트럼은 본 프로젝트가 "압축 비율 vs 정확도" 곡선을 그릴 때 x축 토큰 길이를 정하는 데 직접 활용 가능.
특히 **human baseline vs LLM gap**이 "압축으로 손실이 어디서 더 벌어지는가"를 분리 분석할 수 있는 출발점.

# 추후 검증 필요

- 503 문항의 정확한 카테고리별 분포 (PDF 본문).
- 12명의 정확한 소속과 소속 기관.
- 우리 압축 알고리즘을 LongBench v2에서 평가할 때 어떤 sub-task가 가장 적합한지의 자체 결정 필요.