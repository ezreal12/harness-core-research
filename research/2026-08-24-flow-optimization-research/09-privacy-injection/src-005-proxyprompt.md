---
id: src-005
fetched_at: 2026-08-24T10:50:00Z
url: https://arxiv.org/abs/2505.11459
canonical_url: https://openreview.net/forum?id=x4ArMPJBR7
source_type: paper
title: Securing System Prompts against Prompt Extraction Attacks (ProxyPrompt)
authors: ["Zhixiong Zhuang", "Maria-Irina Nicolae", "Hui-Po Wang", "Mario Fritz"]
organization: CISPA Helmholtz Center for Information Security
published_or_released: 2025-05 (Findings of ACL 2026)
relevance_axes: ["09"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: ""
---

# 원문 발췌 / 본문

## 문제 정의
LLM의 system prompt에는 민감 정보와 세밀한 튜닝이 포함되는 경우가 많다. 연구에 따르면 이 prompt는 추출 공격에 취약하여, attacker가 원래 prompt를 복원하려 시도함. 기존 defense는 우회되거나 지속적 업데이트가 필요함.

## 방법론
**ProxyPrompt**는 원본 prompt를 proxy로 교체하는 새로운 defense 메커니즘이다. Proxy는 다음을 만족하도록 설계됨:
- 원래 task의 utility 유지 (LLM이 올바르게 동작)
- attacker가 추출할 수 있는 내용을 난독화
- attacker가 task를 재현하거나 추출된 content에서 민감 정보에 접근 불가

## 평가 결과
**264 LLM-system prompt 쌍**에서 평가:
- ProxyPrompt: 추출 공격으로부터 **94.70%** 보호
- 차상위 baseline defense: **42.80%** 보호

이는 기존 최고 defense 대비 2배 이상 개선.

# 우리 프로젝트와의 연결

> 6개 공백 중 (6) 블랙박스 관측과 (5) 다중 메트릭+노출에 매핑. ProxyPrompt의 94.70%/42.80% 비교는 동일 데이터셋 위에서 system prompt 노출률이라는 단일 메트릭만으로도 harness의 system prompt 보호 능력을 비교할 수 있음을 보여준다. 우리 프로젝트의 (6) 블랙박스 관측에서 "agent의 system prompt가 추출 가능인가"를 측정하는 표준화된 프로토콜의 시작점으로 적합.

# 추후 검증 필요

> Abstract는 어떤 baseline defense들이 비교되었는지 명시하지 않음 (예: prompt-based instruction, fake prompt, perplexity filter 등). 264 LLM-system prompt 쌍의 출처 (자체 수집 vs 공개 데이터셋) 확인 필요.