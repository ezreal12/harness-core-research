---
id: src-007
fetched_at: 2026-08-24T11:00:00Z
url: https://arxiv.org/abs/2311.01011
canonical_url: https://tensortrust.ai/paper
source_type: paper
title: Tensor Trust: Interpretable Prompt Injection Attacks from an Online Game
authors: ["Sam Toyer", "Olivia Watkins", "Christopher Mendes", "Erich Dziallas", "Verena Rieser", "Tara Matthews"]
organization: Allen Institute for AI (AI2) and collaborators
published_or_released: 2023-11-02
relevance_axes: ["09"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: ""
---

# 원문 발췌 / 본문

## 데이터 출처
연구진은 **Tensor Trust**라는 온라인 게임 플레이어로부터:
- **126,000+** prompt injection attacks
- **46,000+** prompt-based defenses

를 수집. Abstract에 따르면 "현재 instruction-following LLM에 대한 human-generated adversarial example의 최대 데이터셋."

## 공격 카테고리
- **Prompt extraction**: 숨겨진 system prompt를 탈취 시도
- **Prompt hijacking**: system designer의 의도를 전복

## 모델 성능
Abstract는 "benchmark 결과가 많은 모델이 Tensor Trust 데이터셋의 attack 전략에 취약"함을 보여주지만, 모델별 구체적 success rate는 abstract에 미기재.

## 일반화 가능성
- Player들은 attack과 함께 46,000+ prompt-based defenses도 작성
- Attack은 "해석하기 쉬운 구조"
- 일부 attack 전략은 게임과 다른 constraint를 가진 배포된 LLM 기반 application에도 일반화됨을 주장

## BibTeX
```
arXiv: 2311.01011 | Authors: Toyer, Watkins, Mendes, et al.
URL: tensortrust.ai/paper
```

# 우리 프로젝트와의 연결

> 6개 공백 중 (1) atlas, (5) 다중 메트릭+노출과 매핑. 126k attack / 46k defense는 자연어 변형이 풍부하므로, harness의 instruction 부분이 prompt injection으로 변질되는지를 인간 변형 다양성으로 평가하는 표준 데이터로 적합. (1) atlas 측면에서는 여러 harness에 동일한 Tensor Trust subset을 흘려보낸 뒤 변질 여부를 비교하는 형태로 직접 활용.

# 추후 검증 필요

> Abstract는 per-model success rate를 제시하지 않음 — PDF 본문에서 표 형태로 재확인 필요. 실제 배포 application으로의 transfer attack 성공률과 "human-generated adversarial examples"의 license 조건 확인 필요.