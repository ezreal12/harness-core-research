---
url: https://www.letta.com/blog/memory-blocks
title: "Memory Blocks: The Key to Agentic Context Management"
fetched_at: 2026-08-31
source_type: blog
relevance: memorization-selection
authors: ["Letta team"]
year: 2025
venue: Letta Blog (2026; concepts originated in MemGPT 2023)
---

# Memory Blocks: The Key to Agentic Context Management

## 핵심 요약 (본문 발췌)
MemGPT 논문에서 출발한 아이디어를 Letta가 제품화한 "memory block" 추상화. 본문 발췌:

> "Rather than treating the context window as a monolithic entity, memory blocks break the context window down into manageable, purposeful units that are also persisted. A memory block consists of:
> - A **label** that identifies its purpose (e.g., 'human', 'persona', 'knowledge')
> - A **value** that is the string representation of the block data
> - A size **limit** (e.g. in characters or tokens) that dictates how much of the context window it can occupy
> - Optional **descriptions** that guide how the block should be used"

## MemGPT에서 정의한 두 가지 원형 블록
1. **Human memory block** — 사용자 정보, 선호, 사실, 컨텍스트 저장.
2. **Persona memory block** — 에이전트의 자기 개념·성격·행동 지침 저장.

에이전트는 memory tools로 블록 값을 직접 편집 가능하며, 각 블록은 문자 한도(예: 캐릭터 수)가 있어 컨텍스트 윈도우 점유를 제한한다. 11x의 deep research agent는 "research state"를 memory block에 기록해 멀티 LLM 호출 간 진행 상태를 보존한다.

## 핵심 응용 패턴
- **Personalized Assistants**: 사용자별 human 메모리 블록 유지.
- **Sleep-Time Agents**: 백그라운드 에이전트가 sleep-time compute 동안 primary 에이전트의 공유 메모리 블록을 업데이트. (Sleep-time compute: arxiv.org/abs/2504.13171)
- **Long-running Agents**: deep research처럼 다단계 LLM 호출이 derail하지 않도록 상태 블록을 보존.

## 다중 에이전트 공유 메모리
여러 에이전트가 동일 memory block을 공유 가능. shared knowledge base, sleep-time compute, collaborative memory 패턴을 가능하게 한다.

## 편집 인터페이스
에이전트는 memory tools(또는 사용자 정의 도구)로 블록 값을 수정 가능. read-only 블록은 개발자만 수정 가능. `BetaLocalFilesystemMemoryTool` 또는 SDK의 `BetaAbstractMemoryTool` 등 헬퍼로 구현. 모든 변경은 block_id 단위로 DB에 영속화되고, 다음 호출 시 컨텍스트 윈도우에 "compile" 된다. Jinja 템플릿으로 프롬프트 직렬화 커스터마이즈 가능.

## 이 출처가 "기억할 정보의 선택"과 관련된 이유
memory block은 "어떤 정보를 컨텍스트 윈도우에 남길 것인가"를 한 단위로 잘라 명시적으로 선언하는 패턴. 단순히 vector store에 저장하고 retrieval로 가져오는 RAG와 달리, "이 사용자에 대한 핵심 정보는 항상 컨텍스트에 있어야 한다"는 의도를 block 단위로 표현하고, 에이전트 또는 개발자가 도구 호출로 명시적으로 선택·편집·삭제한다. 2026년 5월 기준 Letta 문서화된 운영 패턴.
