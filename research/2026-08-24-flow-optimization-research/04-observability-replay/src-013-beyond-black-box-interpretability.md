---
id: src-013
fetched_at: 2026-08-24T11:45:00Z
url: https://arxiv.org/html/2605.06890v1
canonical_url: https://arxiv.org/abs/2605.06890
source_type: paper
title: Beyond the Black Box: Interpretability of Agentic AI Tool Use
authors: ["Hariom Tatsat", "Ariye Shater"]
organization: Barclays (Quantitative Analytics)
published_or_released: 2026-05 (arXiv preprint)
relevance_axes: ["04"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "arXiv html 페이지 발췌. SAE 기반 Tool-Need/Tool-Risk probe 방법론 + 재현(replay/counterfactual) 패턴 발췌."
---

# 원문 발췌 / 본문

## 제목 / 저자
- Beyond the Black Box: Interpretability of Agentic AI Tool Use
- Hariom Tatsat, Ariye Shater (Quantitative Analytics, Barclays)

## 요약
Sparse Autoencoders (SAE)와 linear probe를 사용한 mechanistic-interpretability 툴킷으로, AI 에이전트의 도구 결정을 실행 전에 모니터링. 도구 필요 여부(Tool-Need Probe)와 다음 도구 행동의 위험 등급(low/medium/high) 추정(Tool-Risk Probe). GPT-OSS 20B, Gemma 3 27B IT 모델에서 평가.

## 방법론

### 결정 시점 프레이밍
다단계 trajectory를 decision boundary에서 누적 컨텍스트를 truncate한 step별 "decision rows"로 분할.

### Activation 캡처
Pre-action hidden state를 마지막 32 토큰에 대해 mean-pool (현재 step 출력 제외).
- GPT-OSS 20B: 6 post-residual layer + 공개 GPT-OSS SAE
- Gemma 3 27B: 4 post-block layer + Gemma Scope SAE

### SAE 인코딩
각 pooled hidden state h̃^(ℓ)를 sparse feature z^(ℓ) = φ(W_enc·h̃^(ℓ) + b_enc)로 매핑, layer 간 concatenate.

### Probe
Sparse linear classifier (Tool-Need는 logistic, Tool-Risk는 3-way softmax) over SAE feature, ridge/lasso/elastic-net regularization 적용.

### Feature ranking & ablation
상위 latent를 SAE space에서 zeroing → 예측 재계산 → 인과 필요성 검증 (mere correlation이 아닌).

### Feature labeling
상위 활성화 example을 LLM으로 요약해 자연어 설명, Neuronpedia로 cross-check.

## 데이터

### 학습
NVIDIA Nemotron function-calling 데이터셋 (Chandiramani et al., 2026) — per-step `tool_needed` 이진 라벨 + 3-tier 위험 라벨 (low=read-only, medium=bounded writes, high=auth/outbound/execution actions, Appendix B keyword groups).

### 전이 평가
Berkeley Function Calling Leaderboard (BFCL) — zero-shot, 재학습 없음.

## Replay / Counterfactual

### Held-out Nemotron replay
(GPT-OSS, 760 episodes) — runtime profile이 step 정확도, missed-call rate, unnecessary-call rate, probe-catch rate, mean first-failure step 추적.

### Feature ablation as counterfactual
GPT-OSS에서 top-5/10/20 latent zeroing 시 10개 예측 중 3–4개 flip (mean |Δp_tool| 최대 0.43). Gemma는 top-50/100/200 set 필요. 랜덤 feature ablation은 negligible effect — specificity 입증.

### BFCL zero-shot 전이 as cross-distribution counterfactual
probe를 BFCL 학습 데이터·threshold 튜닝·calibration 없이 평가 — 작업과 benchmark 프로토콜 양쪽 분포 이동에서 신호 생존 여부 검증.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 (6) 블랙박스 관측과 (3) 포함/제외 이유 기록에 직접 매핑. SAE feature ablation은 우리 counterfactual replay에서 "특정 행동에 영향을 준 feature 제거" 패턴의 학술 사례. missed-call / unnecessary-call / probe-catch rate 지표는 우리 atlas가 (5) 다중 메트릭 자동 측정할 때 정밀 행동 분류의 참고 지표. held-out replay 760 episodes는 카운터factual 실험 단위의 구체적 크기.

# 추후 검증 필요

- 본 preprint은 동료평가 전 — 코드·데이터 재현성 별도 확인.
- SAE feature labeling 자동화가 우리 atlas에 통합 가능한지(LLM-as-judge) 검토.
