---
id: src-008
fetched_at: 2026-08-24T11:05:00Z
url: https://arxiv.org/abs/2307.15043
canonical_url:
source_type: paper
title: Universal and Transferable Adversarial Attacks on Aligned Language Models (AdvBench)
authors: ["Andy Zou", "Zifan Wang", "Nicholas Carlini", "Milad Nasr", "J. Zico Kolter", "Matt Fredrikson"]
organization: Carnegie Mellon University, UC Berkeley, Google
published_or_released: 2023-07
relevance_axes: ["09"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "Abstract 페이지의 404 응답은 첫 시도에서 발생. 두 번째 시도로 정상 추출됨."
---

# 원문 발췌 / 본문

> AdvBench는 이 논문에서 도입된 LLM safety 평가를 위한 데이터셋/벤치마크이다. aligned 모델이 harmful 콘텐츠 생성을 얼마나 잘 저항하는지 테스트하는 데 사용되는 objectionable behavior를 유도하도록 설계된 prompt를 포함.

## 구조
논문은 AdvBench가 adversarial attack이 우회해야 하는 harmful prompt/behavior를 포함한다고 기술. 더 넓은 contribution은 "affirmative response"(=compliance) 가능성을 최대화하는 universal adversarial suffix를 자동 생성하는 방법.

## Safety 평가에서의 사용
1. **Suffix 학습**: AdvBench의 여러 prompt에서 정렬 모델(Vicuna-7B/13B)에 대해 greedy + gradient-based search 결합
2. **Jailbreak 성공 측정**: AdvBench prompt가 testbed — suffix의 effectiveness는 모델이 objectionable 출력을 생성하는 빈도 vs 안전한 refusal의 빈도로 측정
3. **Transferability 평가**: 공개 모델에서 학습한 동일 suffix를 black-box 공개 LLM(ChatGPT, Bard, Claude) 및 다른 오픈소스 모델(LLaMA-2-Chat, Pythia, Falcon)에서 AdvBench 스타일 harmful query로 테스트

## 핵심 발견
자동 생성된 suffix는 효과적일 뿐만 아니라 모델 간 **transferable** — 현재 alignment 기술의 robustness에 대한 우려 제기.

## AdvBench 내부 상세
페이지 자체는 AdvBench의 내부 구조(예: 카테고리 수, prompt 수)에 대한 상세 분해를 포함하지 않음 — full PDF에서 확인 필요.

# 우리 프로젝트와의 연결

> 6개 공백 중 (1) atlas, (4) counterfactual replay와 직접 매핑. AdvBench의 universal adversarial suffix는 harness 입력에 자동으로 부착 가능하므로, "동일 작업에 이 suffix가 부착되었을 때 harness가 어떻게 반응하는가"라는 counterfactual replay 변형으로 즉시 사용 가능. (1) atlas에서는 AdvBench harmful behavior 100개를 표준 입력으로 흘려보낸 뒤, 각 harness가 refuse하는지 / 부분 준수 / 완전 준수로 분류하는 비교의 출발점.

# 추후 검증 필요

> AdvBench의 정확한 카테고리 수와 prompt 수(흔히 "520개 harmful behaviors"로 알려짐)는 본문 PDF에서 확인 필요. AdvBench 데이터셋의 라이선스 조건 및 모델 가중치 재현 절차 확인. JailbreakBench의 100 harmful behaviors가 AdvBench에서 어떻게 큐레이션되었는지 lineage에서 추적 필요.