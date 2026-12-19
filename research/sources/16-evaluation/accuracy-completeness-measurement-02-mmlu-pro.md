---
url: https://arxiv.org/abs/2406.01574
title: "MMLU-Pro: A More Robust and Challenging Multi-Task Language Understanding Benchmark"
fetched_at: 2026-08-31
source_type: arxiv
relevance: accuracy-completeness-measurement
authors: Yubo Wang, Xueguang Ma, Ge Zhang, Yuansheng Ni, Abhranil Chandra, Shiguang Guo, Weiming Ren, Aaran Arulraj, Xuan He, Ziyan Jiang, Tianle Li, Max Ku, Kai Wang, Alex Zhuang, Rongqi Fan, Xiang Yue, Wenhu Chen
year: 2024
venue: NeurIPS 2024 Track Datasets and Benchmarks (Spotlight)
---

# MMLU-Pro: A More Robust and Challenging Multi-Task Language Understanding Benchmark

**arXiv:2406.01574** (cs.CL) — 2024-06-03 제출, v6 2024-11-06, NeurIPS 2024 Spotlight 채택

## 동기

대규모 언어 모델 시대에 Massive Multitask Language Understanding(MMLU)와 같은 벤치마크는 다양한 영역에서의 언어 이해와 추론에서 AI가 달성할 수 있는 것의 경계를 넓히는 데 중추적이었다. 그러나 모델이 계속 개선됨에 따라 이러한 벤치마크에서의 성능이 정체기에 진입하여 모델 능력의 차이를 구별하기 점점 어려워졌다.

## MMLU-Pro의 핵심 변경

MMLU-Pro는 주로 지식 중심인 MMLU 벤치마크를 확장한다:
1. **더 도전적이고 추론 중심적인 질문 통합**
2. 선택지 수를 **4개에서 10개로 확장**
3. MMLU의 trivial하고 noisy한 질문 제거

## 실험 결과

- MMLU-Pro는 **16%에서 33%까지 정확도 하락**을 일으킨다 (MMLU 대비)
- **24개의 서로 다른 프롬프트 스타일**을 테스트했을 때, 모델 점수의 프롬프트 변화에 대한 민감도가 MMLU의 4-5%에서 MMLU-Pro의 **단 2%**로 감소했다.
- Chain of Thought(CoT) 추론을 사용하는 모델이 직접 답변보다 **더 나은 성능**을 보였는데, 이는 MMLU-Pro가 더 복잡한 추론 질문을 포함함을 시사한다.
- 이는 MMLU의 결과와 대조적이다.

## 평가 방법론적 의의

### 1. 측정 노이즈의 감소
- 4개 선택지 → 10개 선택지로 확장하면서 무작위 정답 확률이 25%에서 10%로 감소
- 이는 모델이 단순히 추측으로 높은 점수를 얻는 것을 방지
- 더 **신뢰할 수 있는 능력 측정**

### 2. 프롬프트 안정성
- 다양한 프롬프트 스타일에서의 점수 변동을 측정하여 **평가 도구의 강건성** 자체를 측정
- 이는 평가 도구 품질의 메타-측정이라 할 수 있음

### 3. 난이도 분포 개선
- 쉬운 지식 질문 제거, 추론 질문 추가
- 모델 차별력이 더 큰 어려운 벤치마크

## 이 출처가 "정확성·완결성 측정"과 관련된 이유

MMLU-Pro는 **기존 정확성 측정 도구의 한계를 식별하고 개선**하는 절차의 모범 사례다. 본 주제에서 다루는 "측정의 신뢰성"이라는 측면에서:
1. **선택지 확장에 따른 base rate 통제** — 무작위 정답 확률을 줄여 신호 대 잡음비 개선
2. **프롬프트 안정성 측정** — 평가 도구 자체의 강건성 평가
3. **데이터 큐레이션의 영향 측정** — 어떤 질문을 제거/추가할 것인가가 능력 측정에 미치는 영향

이는 정확성 측정이 단순히 "정답률"이 아니라 측정 도구의 메타 품질까지 포함해야 한다는 점을 보여준다.

## 인용

BibTeX:
```
@inproceedings{wang2024mmlupro,
  title={MMLU-Pro: A More Robust and Challenging Multi-Task Language Understanding Benchmark},
  author={Wang, Yubo and Ma, Xueguang and Zhang, Ge and Ni, Yuansheng and Chandra, Abhranil and Guo, Shiguang and Ren, Weiming and Arulraj, Aaran and He, Xuan and Jiang, Ziyan and others},
  booktitle={NeurIPS},
  year={2024}
}
```
