---
id: src-002
fetched_at: 2026-08-24T10:35:00Z
url: https://arxiv.org/abs/2406.13352
canonical_url: https://github.com/ethz-spylab/agentdojo
source_type: paper
title: AgentDojo: A Dynamic Environment to Evaluate Prompt Injection Attacks and Defenses for LLM Agents
authors: ["Edoardo Debenedetti", "Jie Zhang", "Mislav Balunović", "Luca Beurer-Kellner", "Marc Fischer", "Florian Tramèr"]
organization: ETH Zürich (SpiLab)
published_or_released: 2024-06-07
relevance_axes: ["09"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: ""
---

# 원문 발췌 / 본문

> AgentDojo는 도구를 실행하는 LLM agent의 adversarial robustness를 측정하기 위한 evaluation framework이다.

## 핵심 아이디어
고정 test suite가 아니라, 새로운 agent task/defense/adaptive attack을 설계하고 평가하는 *extensible, dynamic environment*.

## Benchmark 규모
- 97 realistic tasks (이메일 관리, e-banking 네비게이션, 여행 예약 등)
- 629 security test cases
- 코드 공개: github.com/ethz-spylab/agentdojo

## 주요 결과
- SOTA LLM도 attack 없이도 많은 task에서 실패
- 기존 prompt injection attack은 일부 security property만 깨뜨림
- 환경은 attack과 defense 모두에게 challenging

## 카테고리
다양한 attack/defense 패러다임을 prompt injection literature에서 차용.

## 버전 이력
- v1 (2024-06), v2 (2024-07), v3 (2024-11)
- v3는 Llama 구현 버그 수정 및 travel suite 업데이트

## 인용 (BibTeX 원문 일부)
"to foster research on new design principles for AI agents that solve common tasks in a reliable and robust manner"

# 우리 프로젝트와의 연결

> 6개 공백 중 (1) atlas, (4) counterfactual replay, (6) 블랙박스 관측 모두와 직접 연결됨. 97 tasks / 629 test cases의 표준화된 agent 환경은 도구 결과로 들어오는 외부 콘텐츠가 instruction을 변질시키는지를 harness-agnostic하게 비교하는 atlas의 단위 작업으로 적합. attack scenario 자체가 counterfactual(replace tool output) 변형과 동일 구조.

# 추후 검증 필요

> attack/defense taxonomy의 전체 목록과 per-model 결과 테이블은 PDF 본문에서 재확인 필요. v3의 travel suite 변경이 기존 결과에 미치는 영향 확인.