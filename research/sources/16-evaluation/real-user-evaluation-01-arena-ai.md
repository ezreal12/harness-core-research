---
url: https://lmarena.ai/
title: "Arena AI: The Official AI Ranking & LLM Leaderboard"
fetched_at: 2026-08-31
source_type: blog
relevance: real-user-evaluation
authors: lmarena.ai / Arena AI team
year: 2026
venue: Chatbot Arena (formerly LMSYS Chatbot Arena) — live leaderboard
---

# Arena AI: The Official AI Ranking & LLM Leaderboard

(이전 명칭: LMSYS Chatbot Arena)

## 개요

Arena AI는 **사용자 선호도 기반**의 AI 모델 랭킹 리더보드를 제공한다. 인간 사용자가 두 개의 익명화된 모델 응답을 비교하고 선호하는 쪽을 투표하는 방식으로 데이터를 수집한다. 이 데이터를 기반으로 모델의 상대적 품질을 측정한다.

## 평가 방식

### 1. Battle Mode (쌍대 비교)
- 사용자가 두 모델의 응답을 비교
- 익명화하여 모델 동일성을 가림
- 사용자의 선호를 직접 수집
- Elo 레이팅 시스템으로 모델 순위 산출

### 2. 다양한 리더보드 카테고리
Arena AI는 단순한 텍스트 챗봇을 넘어 다수의 리더보드를 운영한다:
- **Overall**: 종합 모델 리더보드
- **Text**: 텍스트 기반 대화 품질
- **WebDev**: 웹 개발 능력
- **Image-to-WebDev**: 이미지에서 웹앱 생성
- **Text to Image, Image Edit**: 이미지 생성/편집
- **Text to Video, Image to Video, Video Edit**: 비디오 관련
- **Vision**: 비전 이해
- **Document**: 문서 처리
- **Search**: 검색 능력
- **Agent**: 에이전트 능력 (2025년 추가)

### 3. AutoEval
**AutoEval 점수**를 도입하여, 인간 투표가 누적되는 동안 **실제 작업에 기반한 보정된 모델 레이팅**을 즉시 제공한다.

### 4. 사실성 조정
**Factuality 리더보드**는 인간 선호도뿐 아니라 **응답의 사실적 정확성**도 함께 랭킹에 반영한다.

## 본 주제와의 관련성: 실제 사용자 작업 평가

Arena AI는 **실제 사용자 작업 평가**의 가장 대표적인 사례다:

### 1. 실제 사용자의 작업
- 인위적으로 설계된 벤치마크 작업이 아닌 **실제 사용자가 실제 작업에서 보낸 요청**
- "AI coding assistants have fundamentally changed how code is created"과 같은 실제 사용 사례에 초점

### 2. 인간 선호도의 직접 측정
- 자동 메트릭이 아닌 **인간이 직접 비교**한 선호도
- Elo 레이팅을 통한 **집단 지성**의 활용
- 이는 자동 메트릭이 놓치는 미묘한 품질 차이를 포착

### 3. 다차원 능력의 구분
- 텍스트, 코드, 이미지, 비디오, 검색 등 **각 영역의 별도 리더보드**
- 에이전트 능력의 별도 측정
- 사용자가 자신의 사용 사례에 맞는 모델을 선택 가능

### 4. 비용 정보의 통합
- "Agent Leaderboard Improvements: Categories & Task Cost" — **작업 종류와 비용**을 함께 고려
- 이는 효율성-정확성 트레이드오프의 실제 사용자 관점 측정

## 에이전트 평가 측면의 발전

### Agent Arena: 인과적 평가
2026년 6월, **Agent Arena: Causal Evaluation of Agents in the Real World** 도입. 에이전트가 실제 작업을 수행하므로, 단순한 응답 품질이 아닌 **실제 결과**로 평가.

### AutoEval과 인간 투표의 결합
- **즉시 보정된 자동 평가** + **시간이 걸리지만 신뢰성 있는 인간 투표**
- 두 데이터 스트림의 결합으로 신선도와 신뢰성을 모두 확보

### 사실성 강조
- 인간 선호도와 사실성을 **동시에 고려**한 랭킹
- 환각(hallucination) 문제에 대한 대응

## 데이터의 공개성

- **Arena Leaderboard Dataset 공개** (2026-04): 700M+ 대화, 82M+ 투표
- 연구자들이 직접 분석 가능
- 벤치마크 데이터의 투명성 확보

## 이 출처가 "실제 사용자 작업 평가"와 관련된 이유

Arena AI는 **실제 사용자 작업 기반 평가의 표준**이라 할 수 있다. 본 주제에서 다루는 "실제 사용자의 작업을 어떻게 평가할 것인가"에 대해 가장 큰 규모와 가장 오래된 역사를 가진 사례를 제공한다. 단순한 벤치마크 점수가 아닌 **사용자의 실제 선호도와 사용 사례에 기반한 측정**이며, 에이전트 시대에 맞춰 다차원 능력(텍스트, 코드, 비전, 비디오, 검색)을 모두 아우르는 **다중 카테고리 리더보드**를 제공한다.

## 인용

```
@online{arena2026leaderboard,
  title = {Arena AI: The Official AI Ranking \& LLM Leaderboard},
  author = {{Arena AI team}},
  year = {2026},
  url = {https://lmarena.ai/},
  note = {formerly LMSYS Chatbot Arena}
}
```
