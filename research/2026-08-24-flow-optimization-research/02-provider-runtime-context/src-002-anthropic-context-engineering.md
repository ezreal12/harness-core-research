---
id: src-002
fetched_at: 2026-08-24T10:35:00Z
url: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
canonical_url: https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents
source_type: blog
title: "Effective context engineering for AI agents"
authors: ["Prithvi Rajasekaran", "Ethan Dixon", "Carly Ryan", "Jeremy Hadfield", "Rafi Ayub", "Hannah Moran", "Cal Rueb", "Connor Jennings"]
organization: Anthropic Applied AI team
published_or_released: 2025-09-29
relevance_axes: ["02"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "공식 블로그. WebFetch로 본문 발췌 성공."
---

# 원문 발췌 / 본문

Anthropic Applied AI 팀이 2025-09-29에 공개한 "Effective context engineering for AI agents"는 컨텍스트 엔지니어링이 프롬프트 엔지니어링의 자연스러운 진화라고 규정한다. 프롬프트 엔지니어링이 한 번의 분류·생성 작업에 최적화된 시스템 프롬프트 작성에 집중했다면, 컨텍스트 엔지니어링은 다중 턴·긴 시간 지평에서 시스템 지시·도구·MCP·외부 데이터·메시지 히스토리를 포함해 LLM 컨텍스트에 들어갈 모든 토큰을 주기적으로 정제하는 작업이다.

## 컨텍스트 로트 (Context Rot)
LLM은 인간처럼 어느 지점에서 집중력을 잃거나 혼란을 겪는다. needle-in-a-haystack 벤치마킹 연구는 "컨텍스트 로트" 개념을 정립했다: 컨텍스트 창의 토큰 수가 증가하면 모델이 그 컨텍스트에서 정보를 정확히 회상하는 능력이 감소한다. 이 특성은 모든 모델에서 나타나지만, 일부는 더 완만한 degradation을 보인다.

원인 구조: transformer는 모든 토큰이 컨텍스트 전체의 다른 모든 토큰에 attend할 수 있게 해 n² pairwise 관계를 만든다. 컨텍스트가 길어지면 모델이 이 pairwise 관계를 모두 포착하는 능력이 늘어진다. 또한 학습 데이터 분포는 짧은 시퀀스가 긴 것보다 흔해 모델의 attention 패턴은 짧은 시퀀스에 최적화되어 있다.

## Effective Context의 해부

### System Prompts
명확하고, 단순하고, 직접적 언어를 쓰되 적정 고도(altitude)를 유지. Goldilocks zone은 두 실패 양극단 사이:
- 한쪽 극단: 엔지니어가 정밀한 에이전트 동작을 끌어내기 위해 복잡하고 brittle한 로직을 프롬프트에 하드코딩
- 다른 극단: 모호한 high-level 가이드를 � LLM에 구체적 신호를 주지 못함

권장: `<background_information>`, `<instructions>`, `## Tool guidance`, `## Output description`처럼 명확히 구분. XML 태�이나 Markdown 헤더 사용. 최고 모델에서 미니멀 프롬프트로 시작 → 실패 양상에 따라 명확한 지시·예시 추가.

### Tools
잘 이해되고 기능 중복이 최소화된 도구가 중요. Self-contained, 에러에 강건, 의도된 용도가 명확해야 함. 일반적 실패 양상: 너무 많은 기능을 덮거나 모호한 decision point를 만드는 비대해진 도구 세트. 인간 엔지니어가 어떤 상황에서 어떤 도구를 써야 할지 확정적으로 말하지 못하면 AI 에이전트도 더 잘할 수 없다.

### Few-Shot Examples
다양하고 정통한 예시 세트를 큐레이션. 엣지 케이스 laundry list를 프롬프트에 끼워넣는 함정 회피. LLM에게 예시는 "천 마디 말보다 가치가 있는 그림".

## Context Retrieval & Agentic Search
에이전트 정의: "LLM autonomously using tools in a loop". embedding 기반 pre-inference retrieval에서 "just in time" 컨텍스트 전략으로 이동 중. 이 접근으로 구축된 에이전트는 경량 식별자(파일 경로, 저장된 쿼리, 웹 링크)를 유지하고, 도구로 런타임에 데이터를 동적으로 로드.

Claude Code는 복잡한 데이터 분석에 이 접근을 사용. 모델은 targeted query를 작성하고 결과를 저장하며, head/tail 같은 bash 명령으로 전체 데이터 객체를 로드하지 않고도 대용량 데이터를 분석.

메타데이터가 동작을 효율적으로 refine하는 메커니즘을 제공. 폴더 계층, 명명 규약, 타임스탬프가 모두 신호. 점진적 공개(progressive disclosure)로 에이전트가 탐색을 통해 관련 컨텍스트를 점진적으로 발견.

가장 효과적 에이전트는 hybrid 전략: 일부는 빠르게 up-front retrieval, 일부는 자율적 탐색. Claude Code는 CLAUDE.md 파일을 up-front로 컨텍스트에 넣고, glob/grep 같은 primitive가 탐색을 가능하게 함.

## Long-Horizon Tasks
LLM 컨텍스트 창을 초과하는 액션 시퀀스에서 일관성·컨텍스트·목표 지향적 행동을 유지해야 함. 세 가지 기법:

### 1. Compaction
컨텍스트 창 한계에 근접한 대화를 요약하고, 요약과 함께 새 컨텍스트 창을 재시작하는 관행. 모델은 architectural decision·미해결 버그·구현 세부사항을 보존하면서 중복된 도구 출력·메시지를 폐기. Claude Code에서 에이전트는 이 압축된 컨텍스트와 가장 최근에 접근한 5개 파일로 계속 진행.

Compaction의 기술은 무엇을 유지/폐기할지 선택. 권장: 복잡한 에이전트 trace에서 프롬프트를 신중히 튜닝, recall을 우선 maximize해 보존 프롬프트가 모든 관련 정보를 잡도록. 저비용 초과 콘텐츠 예: 도구 호출·결과 clearing. 메시지 히스토리 깊은 곳에서 한 번 호출된 도구는 raw 결과를 다시 볼 필요가 없음.

### 2. Structured Note-Taking (Agentic Memory)
에이전트가 컨텍스트 창 밖에 메모리에 정기적으로 노트를 쓰고, 나중에 다시 끌어오는 기법. Claude Code의 to-do list, NOTES.md 유지 같은 패턴이 에이전트가 복잡한 작업을 가로질러 진행을 추적할 수 있게 함.

Claude가 Pokémon을 플레이하는 데모가 메모리가 어떻게 에이전트 능력을 변화시키는지 보여줌: 에이전트는 수천 게임 step에서 정밀한 tally를 유지하고 탐색한 영역의 지도를 개발. 컨텍스트 리셋 후 자신의 노트를 읽고 multi-hour training 시퀀스를 계속 진행.

Claude Developer Platform에서 public beta로 제공 중인 memory tool이 파일 기반 시스템을 통해 컨텍스트 창 밖에 정보를 저장·조회하기 쉽게 만든다고 언급.

### 3. Sub-Agent Architectures
컨텍스트 한계를 우회하는 다른 방법. 전문화된 sub-agent는 클린한 컨텍스트 창으로 집중 작업을 처리. 메인 에이전트는 high-level 계획으로 조율하고 sub-agent는 깊은 기술 작업을 수행하거나 도구로 관련 정보를 찾음. 각 sub-agent는 수만 토큰 이상을 탐색에 쓸 수 있지만, 작업의 condensed·distilled 요약(보통 1,000-2,000 토큰)만 반환.

"How we built our multi-agent research system"에서 다룬 이 패턴은 복잡한 리서치 작업에서 single-agent 시스템에 비해 상당한 개선을 보임.

### 접근법 선택
- Compaction: 광범위한 back-and-forth를 요구하는 작업의 대화 흐름 유지
- Note-taking: 명확한 마일스톤이 있는 반복적 개발에 탁월
- Multi-agent: 병렬 탐색이 효과를 발휘하는 복잡한 리서치·분석

## 결론
"find the smallest set of high-signal tokens that maximize the likelihood of your desired outcome". 더 똑똑한 모델은 덜 prescriptive한 엔지니어링을 요구하지만, 컨텍스트를 귀하고 유한한 자원으로 다루는 것은 신뢰할 수 있는 에이전트 구축의 핵심으로 남는다.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 두 번째 행("컨텍스트 절약 - Anthropic prompt caching, context editing, tool search·programmatic tool calling")의 이론적 기반을 제공한다. 특히 "컨텍스트 로트" 정량화(n² pairwise 관계로 attention budget이 늘어나는 설명)는 우리 평가에서 "다중 메트릭(답 품질 + 토큰 + 지연)"을 한 실험에서 함께 보려는 시도의 근거가 된다. compaction·note-taking·sub-agent 세 패턴은 우리 atlas가 분류해야 할 lineage 패턴의 원형이며, "컨텍스트 조각이 원본에서 요약·재작성·도구 변환을 거쳐 모델 입력에 도달한 경로"를 추적할 때의 핵심 분류 체계다. tool result clearing이 "lowest-hanging superfluous content"라고 명시한 점은 무엇이 캐시 친화이고 무엇이 폐기 대상인지 구분하는 atlas의 한 축을 만든다.

# 추후 검증 필요

- "context rot" 정량화(모델별 degradation 곡선)는 본문에서 정성적으로만 언급. 별도 empirical 논문(예: Chroma의 "Context Rot" 연구 등)이 있는지 확인 필요.
- Pokémon 실험에서 "수천 step의 정밀한 tally 유지"가 사실인지 Anthropic의 longer write-up 확인 필요.
- "Multi-agent research system" 백서가 어떻게 sub-agent 분배 토큰 양(1,000-2,000)을 결정하는지 확인 필요.
