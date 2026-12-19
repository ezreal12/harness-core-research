---
url: https://arxiv.org/abs/2404.07972
title: OSWorld freshness 측면 (GUI state drift over time)
fetched_at: 2026-08-31
source_type: arxiv
relevance: observation-freshness
authors: Tianbao Xie, Danyang Zhang, Jixuan Chen, Xiaochuan Li, Siheng Zhao, Ruisheng Cao, Toh Jing Hua, Zhoujun Cheng, Dongchan Shin, Fangyu Lei, Yitao Liu, Yiheng Xu, Shuyan Zhou, Silvio Savarese, Caiming Xiong, Victor Zhong, Tao Yu
year: 2024
venue: arXiv (cs.AI)
---

# OSWorld — freshness 측면 메모

## 핵심 정의

OSWorld(arxiv:2404.07972)는 369개 실제 컴퓨터 작업(Ubuntu/Windows/macOS, 웹·데스크톱·파일 I/O·멀티앱 워크플로우)을 실행 기반 평가로 자동 채점하는 벤치마크다.

## observation-freshness 측면의 의미

- **GUI state drift**: 클릭·입력·창 전환·알림 발생 사이클마다 화면 상태가 빠르게 변한다. 직전 step의 screenshot·DOM snapshot이 다음 step에 그대로 유효하지 않다는 점이 OSWorld의 best 12.24% vs 인간 72.36% 격차의 일부 원인이다.
- **initial state setup 파일**: OSWorld는 "초기 상태 설정 파일"을 매 task마다 정의해, 평가자가 fresh state에서 시작하도록 강제한다. 이 메커니즘 자체가 "stale observation 위험을 환경 차원에서 통제하는 reference"다.
- **execution-based evaluation**: 작업이 끝났는지 판단할 때도 "현재 GUI 상태"를 fresh하게 다시 캡처해 평가 스크립트로 검증한다. 즉, 평가 단계 자체가 freshness를 전제로 한다.

## 이 출처가 "관찰 정보의 최신성 판단"과 관련된 이유

OSWorld는 GUI 환경에서 "observation이 얼마나 빨리 stale해지는가"와 "fresh state에서 평가가 얼마나 정확한가"를 함께 통제하는 표준 환경을 제공한다. "초기 상태 setup" + "실행 기반 평가" 패턴은 카테고리 09.02 freshness 측정 프로토콜의 reference로 활용할 수 있다 — 에이전트가 stale observation을 보고 잘못된 결정을 내렸을 때 fresh state로 재시작해 동일 task를 풀 수 있는지(즉, stale obs에 얼마나 의존했는지)를 정량화할 수 있다.

## 참고 정보

- 본 출처는 state-awareness 측면(state-awareness-osworld-1.md)에 이미 등록되어 있음. freshness 관련 인용 시 함께 참조.