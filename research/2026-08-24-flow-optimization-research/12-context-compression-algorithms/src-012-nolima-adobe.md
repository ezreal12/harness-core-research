---
id: src-012
fetched_at: 2026-08-24T11:19:00Z
url: https://arxiv.org/abs/2502.05167
canonical_url: https://github.com/adobe-research/NoLiMa
source_type: benchmark
title: NoLiMa: Long-Context Evaluation Beyond Literal Matching
authors: ["Ali Modarressi", "Hanieh Deilamsalehy", "Franck Dernoncourt", "Trung Bui", "Ryan A. Rossi", "Seunghyun Yoon", "Hassan Sajjad"]
organization: Adobe Research
published_or_released: 2025-02-07 (arXiv); ICML 2025
relevance_axes: ["12"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebSearch summary 기반. arxiv 본문 직접 발췌는 미수행."
---

# 원문 발췌 / 본문

## 동기
- 기존 Needle-in-a-Haystack(NIAH)은 **문자열 매칭**으로 needle을 찾으면 통과함.
- 실제 작업에서는 **암묵적 의미 연결**으로 정보를 추론해야 함.

## NoLiMa 방법론
- NIAH에서 **literal cue를 제거** → 모델이 잠재 연관성을 **추론**해 needle을 위치 파악.
- 128K 토큰 이상 지원 주장하는 **13개 인기 LLM** 평가.

## 핵심 결과
- 모델은 **짧은 컨텍스트(<1K 토큰)**에서는 잘 동작.
- 그러나 컨텍스트 길이가 증가하면 **성능이 급격히 저하**.
- **모든 모델이 32K에서도 massive drop**을 보임.

## Effective Length 정의
> 모델이 base score의 **최소 85%**를 유지하는 가장 긴 컨텍스트 길이.

## 코드 / 리더보드
- GitHub: https://github.com/adobe-research/NoLiMa
- Hugging Face: https://huggingface.co/papers/2502.05167
- OpenReview: https://openreview.net/forum?id=0OshX1hiSa
- **NoLiMa 64K Leaderboard**: https://llm-stats.com/benchmarks/nolima-64k

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 **(5) 다중 메트릭 + (6) 블랙박스 관측 프로토콜**과 직접 연결된다.
NoLiMa는 "literal match"만 보는 NIAH의 한계를 명시적으로 짚고 **추론 기반 retrieval** 벤치마크를 제시한다. 본 프로젝트가 압축 알고리즘을 평가할 때, **문자열 검색 능력**과 **추론 기반 retrieval 능력**을 분리 측정해야 함을 시사.
또한 "effective length = 85% base score"라는 정량 정의는 본 프로젝트의 압축 평가에서 "압축 비율 = (effective length after compression) / (effective length before compression)"의 형태로 직접 활용 가능.
ICML 2025 동료평가를 거친 peer-reviewed 기준선이라는 점에서 결과 신뢰도 ↑.

# 추후 검증 필요

- 13개 평가 모델의 정확한 이름과 모델별 effective length 표 (PDF).
- 85% 임계값의 정당화 (왜 85%인가).
- 압축 알고리즘이 literal vs inferential retrieval에서 비대칭적으로 손실을 주는지 자체 실험 필요.