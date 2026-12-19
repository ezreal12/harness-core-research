---
id: src-007
fetched_at: 2026-08-24T10:30:00Z
url: https://docs.langchain.com/oss/python/deepagents/context-engineering
canonical_url: https://docs.langchain.com/oss/python/deepagents/context-engineering
source_type: documentation
title: "Context engineering in Deep Agents (LangChain OSS docs)"
authors: []
organization: LangChain
published_or_released: access only
relevance_axes: ["01"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: WebFetch of docs page. 본문 발췌는 fetch 시점 노출 텍스트 기반.
---

# 원문 발췌 / 본문

- **Context definition:** “Providing the right information and tools in the right format so your deep agent can accomplish tasks reliably.”
- **Virtual filesystem:** Deep Agents는 built-in filesystem 도구로 콘텐츠를 offload하고 나중에 search/retrieve. 큰 tool input/result는 filesystem에 저장되고 reference로 치환됨.
- **Context isolation:** Subagent는 fresh context로 실행되고 최종 보고를 메인 에이전트로 반환. 메인 에이전트 컨텍스트를 깨끗하게 유지.
- **Offloading:** 20,000 토큰을 초과하는 tool call input/result는 offload. Result는 첫 10줄 preview와 함께 file-path reference로 변환.
- **Prompt composition:** 시스템 메시지는 custom prompt, built-in guidance, memory, skills, filesystem, subagent, middleware, (옵션) human-in-the-loop 지시를 포함.
- **Prompt activation:** Offloading은 사용 가능 윈도우의 85%를 컨텍스트가 넘으면 활성화. Summarization은 최근 메시지와 filesystem record를 보존하면서 오래된 이력을 교체.

## Active prompt window

전체 시스템 프롬프트는 다음 순서로 조립됨:

1. Custom `system_prompt`
2. Base agent prompt
3. Memory prompt (configured 시)
4. Skills prompt (configured 시)
5. Virtual filesystem prompt
6. Subagent prompt
7. Custom middleware prompts
8. Human-in-the-loop prompt (enabled 시)

## 권장 분리

- 항상 relevant한 convention은 minimal memory에 둔다.
- task-specific workflow는 focused skills에 둔다.
- 큰 결과물·artifact는 virtual filesystem을 사용한다.
- 출력 많은 작업은 subagent에 위임한다.
- IDs·자격증명·feature flag는 runtime context를 사용한다.

# 우리 프로젝트와의 연결

(2) lineage: 1~8 단계의 시스템 프롬프트 조립 순서가 1차 문서에서 명시됨 → lineage atlas의 한 행을 결정적으로 매핑.
(3) 포함/제외 이유: “20,000 토큰 초과 → offload → file-path reference with preview”라는 임계값 기반 제외 규칙이 코드/문서에 같이 등장 → 제외 이유 기록이 매우 직접적. (5) 다중 메트릭+노출: 85% 윈도우 임계값은 캐시·지연·노출을 함께 측정할 trigger로 활용 가능.

# 추후 검증 필요

- 20,000 토큰 임계값이 tool call input/result 양쪽에 동일 적용되는지, 또는 별도 임계값이 있는지.
- offload 후 file-path reference의 preview 10줄 길이 정책이 configurable인지.
- 8단계 조립의 실제 결합 함수가 어떤 middleware 시퀀스로 구현되는지.
