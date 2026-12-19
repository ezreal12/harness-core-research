---
id: src-003
fetched_at: 2026-08-24T10:30:00Z
url: https://arxiv.org/abs/2607.25825
canonical_url: https://arxiv.org/html/2607.25825v1
source_type: paper
title: "CHILL-Harness: Counterfactual Harness Learning for Efficient Reasoning in Long-Horizon Agents"
authors: ["Jiarun Fu", "Lizhong Ding", "Sida Chen", "Honglei Xin", "Chunhui Zhang", "Pengqi Li", "Qiuning Wei", "Ye Yuan", "Guoren Wang"]
organization: unknown
published_or_released: 2026-07-28
relevance_axes: ["03"]
already_in_landscape: yes
duplicate_of:
reliability: primary
access_notes: "arxiv 초록 직접 발췌; 분야 cs.MA"
---

# 원문 발췌 / 본문

> Existing harnesses typically rely on hand-crafted or globally fixed policies, imposing unnecessary computational overhead and possibly reducing task success. CHILL-Harness reframes adaptive orchestration as a causal learning problem and intervenes at the orchestration layer for advantage-guided workflow adaptation.

## 모듈

- **Causal intervention effect learning**: confidence-weighted 실행 증거에서 intervention-relative workflow advantage 추정.
- **Advantage-realizing causal orchestration**: 충분한 advantage가 보장된 조정만 적용.
- **Success-preserving objective with advantage-margin authorization**: 작업 성공을 보존하도록 적응을 제약.

# 우리 프로젝트와의 연결

> LANDSCAPE의 (4) counterfactual replay 공백에 가장 가까운 인접 연구. workflow 단계 자체의 인과 효과를 측정해 advantaged path만 통과시키는 형태로, "특정 조각을 제거/대체해 다시 실행"의 lighter 버전이라 할 수 있다. 다만 우리는 offline counterfactual을 원하고 CHILL은 online intervention을 한다 — 우리 시스템이 가져와야 할 advantage 추정 모듈 식별.

# 추후 검증 필요

> - advantage 추정식이 counterfactual reward estimator와 호환되는지 — 본문 3장 확인 필요.
> - "success-preserving objective"가 학습 데이터셋 외부 일반화를 보장하는지의 theoretical guarantee — 본문 한계점 확인.
