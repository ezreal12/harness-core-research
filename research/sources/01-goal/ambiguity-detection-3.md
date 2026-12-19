---
url: https://aclanthology.org/2024.acl-long.61/
title: Tell Me More! Towards Implicit User Intention Understanding of Language Model Driven Agents (IN3 + Mistral-Interact)
fetched_at: 2026-08-31
source_type: conference
relevance: ambiguity-detection
authors: Cheng Qian, Bingxiang He, Zhong Zhuang, Jia Deng, Yujia Qin, Xin Cong, Zhong Zhang, Jie Zhou, Yankai Lin, Zhiyuan Liu, Maosong Sun
year: 2024
venue: ACL 2024 (Bangkok, Thailand), pages 1088-1113
---

# Tell Me More! — 모호성 탐지 관점

이 항목은 01.01 사용자 의도 이해에서 이미 저장한 IN3 / Mistral-Interact 논문을 **모호성 탐지·질문 판단** 관점에서 재인용하기 위해 별도 파일을 둔다. 본문(abstract, BibTeX, citation 메타데이터)은 `user-intent-understanding-1.md`에 보관된 동일 자료를 참조한다.

## 관련 절 (source PDF 기준)

- **IN3 벤치마크**: 사용자의 모호한(vague) 명령에서 **명시적 질의(explicit query)**로 암묵적 의도를 드러내게 하는 데이터셋. 모호성 감지 정확도와 명료화 질문 생성 능력의 평가 척도.
- **Mistral-Interact 학습**: (a) 사전에 task vagueness를 평가, (b) 능동적으로 의도 질문, (c) 실행 가능한 목표로 **정제(refine)** 한 뒤 다운스트림 에이전트 실행.
- **XAgent 결합 평가**: "모호한 사용자 작업 식별, 결여 정보 복구·요약, 정밀한 실행 목표 설정, **도구 사용의 중복 최소화**" 측면에서 향상을 보임.

## 인용

- Qian et al., 2024. Tell Me More! Towards Implicit User Intention Understanding of Language Model Driven Agents. ACL 2024. https://aclanthology.org/2024.acl-long.61/ (본 폴더의 `user-intent-understanding-1.md` 참조)

## 이 출처가 "모호성 탐지와 질문 판단"과 관련된 이유

IN3와 Mistral-Interact은 **"언제 추가로 물을 것인가"**라는 판단의 기준을 (a) 모호성 사전 평가, (b) 회복 가능한 핵심 결여 정보 식별, (c) 정밀하고 필요한 실행 목표로의 정제로 명시화한다. ASPI(같은 카테고리의 다른 출처)가 보여준 "명료화 행동이 보안 표면을 키운다"는 위험과 함께, IN3는 **명료화 행동의 효용** 측면을 보여주는 균형 쌍(pair)을 이룬다.