---
id: src-004
fetched_at: 2026-08-24T10:38:00Z
url: https://www.linkedin.com/pulse/harness-gap-what-we-learned-from-evaluating-4050-agent-jt7mc
canonical_url:
source_type: benchmark
title: "The Harness Gap: What We Learned from Evaluating 4,050 Agent Runs — PawBench v1.0"
authors: []
organization: AgentScope AI / community
published_or_released: ~2026 (LinkedIn pulse, 약 2개월 전)
relevance_axes: ["05", "01"]
already_in_landscape: no
duplicate_of:
reliability: secondary
access_notes: "WebFetch LinkedIn HTML (접근 가능). 본 결과는 GitHub README 및 leaderboard 교차 확인 필요."
---

# 원문 발췌 / 본문

## PawBench 측정 대상

> 모델과 에이전트 하네스의 결합 성능(combined performance). 형식화: **Agent Performance = f(Model, Harness)**. 모델 단독 성능이 아님.

## 벤치마크 범위

- 150 real-world 에이전트 과제 × 9 foundation 모델 × 3 production-grade 하네스 (Hermes, OpenClaw, QwenPaw) = **4,050 테스트 셀**
- 6개 source에서 과제 추출: claweval, qwenclawbench, pinchbench, qwenpawbench, skillsbench, wildclawbench
- 5차원 태깅: 시나리오, 능력, 복잡도, 모달, 환경
- Docker 샌드박스 + rule check + sub-assertion + LLM-as-judge, 0–1로 정규화

## 핵심 발견

1. **하네스도 모델만큼 중요하다.** 텍스트 과제에서 하네스 간 5.5-point spread 존재, 더 나은 하네스는 모델 랭킹을 뒤집을 수 있음.
2. **소형 모델은 하네스 도움이 더 크다.** Claude Opus 4.6의 하네스 간 spread는 2.3점이지만 qwen3.6-35b-a3b는 11.5점 – artifact 검증 누락, 느슨한 경로 인식, 도구 과잉에서 실패.
3. **스킬 사용은 발견과 후속 행동 둘 다 필요하다.** 하네스는 워크스페이스 Skills를 노출하고, 모델은 그것을 호출하기로 결정해야 한다.
4. **웹 검색은 기본값에 의존한다.** 강한 모델은 빠진 도구(curl, DOM 검사)를 우회하지만 약한 모델은 멈춘다.

## 공동설계 4원칙

- **Inform Fully** – 모델에게 어디에 있는지, 어떤 자원이 있는지, 어떤 출력이 기대되는지 말하기
- **Equip on Demand** – 충분하지만 효율적인 도구 제공
- **Monitor Actively** – 에이전트 자기 보고를 신뢰하지 말고 artifact 검증
- **Recover Gracefully** – 상태, 빠진 요구, 구조화된 재시도

> 핵심 takeaway: 에이전트 성능은 모델 단독 속성이 아니다 – 모델과 하네스를 공동설계·공동평가 해야 함.

## 링크

- GitHub: https://github.com/agentscope-ai/PawBench
- Leaderboard: https://agentscope-ai.github.io/PawBench/
- OpenJudge: https://github.com/agentscope-ai/OpenJudge

# 우리 프로젝트와의 연결

> (5) 하네스 × 모델을 격자화해 다중 메트릭(정확도·도구 사용·아티팩트 검증)을 함께 측정. 우리 "동일 모델·동일 작업에서 하네스만 바꿔 비교" 공백에 가장 직접 부합. (1) atlas 차원에서 9×3 격자가 흐름 비교 기준선이 됨.

# 추후 검증 필요

> GitHub README와 leaderboard 페이지에서 정확한 점수표(9 모델 × 3 하네스 격자)와 Docker rule check 명세를 직접 확인. LinkedIn 글에는 5.5-point, 11.5-point 수치만 언급.
