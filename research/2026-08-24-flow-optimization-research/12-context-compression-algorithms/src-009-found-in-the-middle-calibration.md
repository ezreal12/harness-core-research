---
id: src-009
fetched_at: 2026-08-24T11:15:00Z
url: https://arxiv.org/abs/2406.16008
canonical_url: https://aclanthology.org/2024.findings-acl.405/
source_type: paper
title: Found in the Middle: Calibrating Positional Attention Bias Improves Long Context Utilization
authors: ["Cheng-Yu Hsieh", "Yung-Sung Chuang", "Chun-Liang Li", "Zifeng Wang", "Long T. Le", "Abhishek Kumar", "James Glass", "Alexander Ratner", "Chen-Yu Lee", "Ranjay Krishna", "Tomas Pfister"]
organization: Google Cloud AI Research + MIT + others
published_or_released: 2024-06-23 (v1); 2024-07-03 (v2)
relevance_axes: ["12"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebFetch로 arxiv 본문 발췌. calibration 공식 포함."
---

# 원문 발췌 / 본문

## 문제
- LLM은 "lost-in-the-middle" 문제로 long-context의 중간 정보를 잘 활용하지 못한다.
- 관련성 무관하게 **시작과 끝 토큰에 더 높은 attention**을 주는 U자형 편향이 존재.

## 핵심 통찰
- 이 문제는 LLM의 **본질적 attention 패턴**과 직접 연결됨.

## Calibration 방법론
- 관측 attention을 다음과 같이 분해:
  `Attn(x^doc, k) = rel(x^doc) + bias(k) + ε`
- 상수 relevance의 더미 문서 `x^dum`을 도입해 위치 편향 항을 제거.
- **Calibrated attention 공식**:
  `Attn_calibrated(x^doc_{k,i}) = α_k / Attn_original(x^doc_k) · attn_original(x^doc_{k,i}) · C`
  여기서 α_k = Softmax(rel(x^doc_k), t), t = 5e-5.
- **마지막 16개 decoder layer**(총 32개 중)에 적용 — 초기 layer 개입은 생성 불안정.

## 검증 결과 (Table 2)
- attention은 relevance와 위치 편향 모두에 따라 단조 증가.
- relevance 고정 시 83% pair가, 위치 고정 시 72% pair가 검증 통과.

## Calibrated attention 랭킹 (Table 3, Recall@3 on NaturalQuestions, gold doc 중간 위치)
- **K=10**: Vanilla 0.36 → Calibrated 0.74
- **K=20**: Vanilla 0.21 → Calibrated 0.68

## RAG 개선
- gold 문서를 중간에 배치했을 때 **6–15 percentage point** 향상.
- 24개 설정 중 **22개**에서 개선 (Figure 5).

## 최고 파이프라인
- **LongLLMLingua-rkr_k + Calibration**이 모든 baseline을 일관되게 outperform.

## 평가 데이터
- **NaturalQuestions**: Liu et al. (2023)의 2,655 쿼리 부분집합. Wikipedia paragraphs + Contriever distractors (relevance 내림차순).
- **SynthWiki**: 990개 entry. GPT-4 생성 가짜 Wikipedia paragraph로 pretraining contamination 최소화.

## 평가 모델
- **Vicuna-7b-v1.5-16k** (16k context)
- **Tulu-2-7b** (8k context)
- 둘 다 32 layer, 32 head, 7B 파라미터.
- K=10, K=20 설정에서 테스트.

## 한계
- 추가 forward pass O(K) 필요 → 계산 오버헤드.
- Linear 분해는 단순화; log-linear이 0.75 vs 0.76 rank correlation으로 경쟁력 있음.
- 위치 편향이 일부 작업에서는 오히려 유익할 수 있음.
- 편향의 근본 원인(pretraining, architecture, optimization)은 미확정.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 **(2) lineage + (5) 다중 메트릭 + (3) 포함·제외 이유** 모두와 직접 연결된다.
이 논문의 calibration 공식은 **"왜 중간 토큰이 attention에서 깎이는가"** 를 명시적으로 분해한다. 본 프로젝트가 압축 알고리즘 평가에서 "U-curve 어느 위치에서 잘렸는가"를 측정할 때, 이 attention 분해 모델을 참조해 "원래 attention 분포 vs 압축 후 분포"의 drift를 정량화할 수 있다.
또한 **LongLLMLingua-rkr_k + Calibration** 조합이 SOTA인 결과는 "압축 후 재정렬 + 위치 보정" 두 단계 파이프라인이 본 프로젝트의 reference baseline이 됨을 시사.

# 추후 검증 필요

- LongLLMLingua-rkr_k 정확한 정의 (PDF 본문).
- α_k temperature t=5e-5의 정당화.
- 본 프로젝트의 압축기 평가에서 calibration 적용 시 추가 O(K) 비용을 trade-off 그래프에 포함할지 결정.