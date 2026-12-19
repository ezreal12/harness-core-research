---
id: src-006
fetched_at: 2026-08-24T10:55:00Z
url: https://arxiv.org/abs/2402.06363
canonical_url: https://github.com/Sizhe-Chen/StruQ
source_type: paper
title: StruQ: Defending Against Prompt Injection with Structured Queries
authors: ["Sizhe Chen", "Julien Piet", "Chawin Sitawarin", "David Wagner"]
organization: UC Berkeley
published_or_released: 2024-02 (revised 2024-09, USENIX Security 2025)
relevance_axes: ["09"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: ""
---

# 원문 발췌 / 본문

> StruQ는 LLM-integrated application을 대상으로 한 prompt injection 공격에 대한 defense이다. 핵심 아이디어는 prompt와 user data를 두 개의 분리된 channel로 구분하는 것이다.

## 방법론
두 컴포넌트로 구성:

1. **Secure front-end**: prompt와 user data를 구별하는 특수 구조로 포맷
2. **Specially trained LLM**: base (non-instruction-tuned) 모델을 prompt 부분의 instruction만 따르도록 fine-tune한 구조적 instruction-tuned 모델

학습 전략: 표준 instruction-tuning 데이터셋에 data 부분에 instruction이 포함된 adversarial 예시를 augment한 후, 모델이 이를 무시하도록 fine-tune.

## 데이터셋
Abstract는 "표준 instruction tuning 데이터셋"을 adversarial 예시로 augment했다고 명시하지만 구체적 데이터셋 이름은 미제시.

## 주요 결과
- Prompt injection 공격 저항성 유의미하게 향상
- Utility에 거의 또는 전혀 영향 없음

## Publication Info
- 2024-02 제출, 2024-09 개정
- USENIX Security Symposium 2025 예정
- 코드: https://github.com/Sizhe-Chen/StruQ

# 우리 프로젝트와의 연결

> 6개 공백 중 (3) 포함/제외 이유, (4) counterfactual replay와 매핑. StruQ의 "secure front-end가 prompt와 data를 별도 channel로 분리"라는 설계는 lineage에서 (3) 어떤 데이터가 prompt 영역에 들어왔고 어떤 데이터가 tool-output 영역에 들어왔는지를 명시적으로 기록하는 스키마의 실증 사례이다. counterfactual 측면에서는 "만약 secure front-end가 없었다면"이라는 제거 시나리오를 동일 평가 작업에서 비교 가능.

# 추후 검증 필요

> Abstract가 NVIDIA 소속이라고 잘못 기술하는 자료가 있으나 (검색 결과 노트), 실제 author affiliation은 UC Berkeley임 — abstract에 명시. 구체적 instruction-tuning 데이터셋 이름과 adversarial example 생성 비율은 PDF 본문에서 재확인 필요.