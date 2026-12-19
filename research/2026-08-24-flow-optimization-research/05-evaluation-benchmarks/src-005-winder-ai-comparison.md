---
id: src-005
fetched_at: 2026-08-24T10:39:00Z
url: https://winder.ai/ai-agent-harness-comparison/
canonical_url:
source_type: blog
title: "A Comparison of AI Agent Harnesses in 2026"
authors: ["Winder.AI"]
organization: Winder.AI (Helix is their fleet platform)
published_or_released: ~2026-08 (checked 19 Aug 2026)
relevance_axes: ["05", "01"]
already_in_landscape: no
duplicate_of:
reliability: secondary
access_notes: "WebFetch HTML 본문 발췌. 본문 내 일부 별표 수치는 secondary 인용. CORE-Bench/LangChain 점수는 1차 출처 교차 확인 필요."
---

# 원문 발췌 / 본문

## 정의

> 에이전트 하네스란 모델을 작동하는 에이전트로 바꾸는 인프라 – 실행 루프, 도구, 샌드박싱, 컨텍스트/메모리 관리, 동작 hook. 프레임워크(LangGraph, CrewAI)는 여러 에이전트를 합성하고, 하네스는 단일 에이전트를 실행한다.

## 스택 계층

1. Model (추론)
2. Harness (한 에이전트 실행)
3. Framework (여러 개 합성)
4. Platform (팀 단위 다수 하네스 운영)

## 비교된 하네스 (2026-08-19 체크)

| 하네스 | 메이커/라이선스 | Stars | Helix Fleet |
|---|---|---|---|
| Claude Code | Anthropic, proprietary | 142k | Yes |
| Codex | OpenAI, Apache-2.0 | 107k | Yes |
| OpenCode | Anomaly, MIT | 199k | Yes |
| Qwen Code | QwenLM/Alibaba, Apache-2.0 | 27.2k | Yes |
| DeepSeek Harness | DeepSeek, MIT | N/A (95,386 in ~2 days) | Yes |
| Goose | Agentic AI Foundation/Linux Foundation, Apache-2.0 | 53k | Yes |
| Zed Agent | Zed Industries, GPL-3.0+ | 88.9k | Yes |
| OpenHands | All-Hands-AI, MIT | 85k | No |
| Pydantic AI Harness | Pydantic, open source | N/A (0.x) | No |

(Aider는 단기 supervised pair programmer로 제외, "OpenHarness"는 무관 프로젝트 4개 충돌로 제외)

## 하네스가 성능에 미치는 영향

- **Vercel**: 도구 80% 제거 → 성공률 80% → 100%, 토큰 1/2 이상 감소, 지연 724s → 141s
- **LangChain**: Terminal Bench 점수 52.8% → 66.5% (하네스 변경만으로)
- **Princeton CORE-Bench**: 한 모델이 한 스캐폴드에서 42%, 다른 스캐폴드에서 78%
- **Harvey**: 하네스 개선으로 legal 에이전트 정확도 2배 이상 증가
- **Terminal-Bench 2.0**: Letta Code가 Claude Opus 4.5에서 59.1%, 같은 모델로 Claude Code가 41.6%; Letta의 Sonnet 4 초기 실행은 200줄 미만 코드로 42.5%

## 결정 프레임워크

작업 수와 결정성 기준으로 4가지 결과:
- Framework alone: 좁고 위험 큰 정해진 경로 과제
- Harness alone: 일반 단일 에이전트 작업
- Harness with framework inside: 부분 결정적 작업
- Platform: 한 엔지니어 이상의 fleet

> 약 10개의 서로 다른 Markdown-기술 에이전틱 작업에서 하네스 투자 회수가 가능하다고 추정.

## 주의할 트레이드오프

- **DeepSeek Harness**: developer preview, 불안정
- **OpenCode (pre-v1.2.23)**: 로컬 모델만 구성해도 모든 프롬프트를 Grok 무료 등급으로 전송해 세션 네이밍
- **OpenHands**: filesystem sandbox가 비용 상한이 없음; 잠긴 노트북에서 Docker-in-Docker 문제
- **Pydantic AI Harness**: 라이브러리, 어플리케이션 아님; 0.x 버전

# 우리 프로젝트와의 연결

> (5) (1) 독립 비교 출처에서 다중 메트릭(정확도·토큰·지연·하네스 안정성)을 한 표로 보여주는 사례. 동시에 (5)의 "벤치마크 독립 수치의 재현 없이 확정 사실로 사용 금지" 주의와 직접 연결됨 – 특히 OpenCode의 Grok 누출 사례는 비용/지연 외 "예상치 못한 외부 노출" 위험을 보여줌.

# 추후 검증 필요

> 1) CORE-Bench 원본 (Princeton) 점수 42%/78% 정확한 task ID 확인 2) Vercel case의 도구 80% 제거 정확한 변경 내역 확인 3) LangChain 52.8%/66.5% 결과의 코드-기반 independent reproduction.
