---
url: https://arxiv.org/abs/2401.13919
title: WebVoyager freshness 측면 (screenshot obsolescence across steps)
fetched_at: 2026-08-31
source_type: arxiv
relevance: observation-freshness
authors: Hongliang He, Wenlin Yao, Kaixin Ma, Wenhao Yu, Yong Dai, Hongming Zhang, Zhenzhong Lan, Dong Yu
year: 2024
venue: ACL 2024 (main)
---

# WebVoyager — freshness 측면 메모

## 핵심 정의

WebVoyager(arxiv:2401.13919)는 15개 실제 웹사이트에서 매 step마다 새 screenshot을 캡처하고, 그 화면을 multimodal LMM(WebVoyager, GPT-4V 기반)으로 해석해 다음 행동을 결정한다.

## observation-freshness 측면의 의미

- **stale observation 위험**: 매 step 직전의 screenshot은 click·scroll·redirect·AJAX 응답으로 인해 step 1개 사이에 이미 stale해질 수 있음. WebVoyager는 step마다 새 screenshot을 강제 캡처해 stale observation을 우회한다.
- **fresh vs cached 인식**: 일반적인 web agent는 HTML/DOM 트리를 캐싱/요약해 다음 step에 재사용하지만, WebVoyager의 multimodal-only 접근은 시각적 fresh observation만 사용한다. 이 trade-off가 task success rate 59.1% (vs GPT-4 text-only baseline) 격차의 일부를 설명한다.
- **dynamic element challenge**: 로그인 후, 광고 새로고침, 무한 스크롤, lazy-load 등은 "방금 본 화면이 더는 fresh하지 않다"를 의미하며, 자동 평가 프로토콜(GPT-4V 기반 85.3% human agreement)이 freshness 평가를 함께 다룬다.

## 이 출처가 "관찰 정보의 최신성 판단"과 관련된 이유

WebVoyager의 "multimodal-only, screenshot-only" 정책은 카테고리 09.02 "관찰 정보의 최신성 판단"의 가장 직접적인 reference다. 매 step fresh screenshot을 강제 캡처하는 정책은 "stale observation 위험을 줄이기 위한 에이전트의 자기 규율"이며, "fresh vs cached observation"의 trade-off는 효율성(메모리·지연) vs 정확성(현재 화면이 무엇인지) 사이의 핵심 tension을 다룬다. WebArena·VisualWebArena 등 후속 벤치마크의 freshness 평가 프로토콜도 대부분 이 접근을 확장한다.

## 참고 정보

- 본 출처는 state-awareness 측면(state-awareness-webvoyager-1.md)에 이미 등록되어 있음. freshness 관련 인용 시 state-awareness-webvoyager-1.md와 함께 참조.