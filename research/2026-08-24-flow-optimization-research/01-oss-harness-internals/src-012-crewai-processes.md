---
id: src-012
fetched_at: 2026-08-24T10:30:00Z
url: https://docs.crewai.com/v1.15.1/en/concepts/processes
canonical_url: https://docs.crewai.com/v1.15.1/en/concepts/processes
source_type: documentation
title: "CrewAI — Processes (concepts)"
authors: []
organization: CrewAI
published_or_released: v1.15.1, access only
relevance_axes: ["01"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: WebFetch of docs.crewai.com/v1.15.1/en/concepts/processes. 발췌는 본문 기반.
---

# 원문 발췌 / 본문

## Task Context Passing

문서에 따르면 **Sequential Process**에서 “the output of one task serving as context for the next.” task 실행은 task 리스트에서 미리 정의된 순서를 따름.

## The Context Parameter

task별로 어떤 출력이 다음 task의 컨텍스트가 될지 커스터마이즈하려면 “utilize the `context` parameter in the `Task` class to specify outputs that should be used as context for subsequent tasks.” 즉, 명시적 컨텍스트 그래프가 Task 객체 단위로 표현됨.

## Hierarchical Process Context

문서는 hierarchical process에 대한 context parameter를 따로 설명하지 않음. 대신 “Tasks are not pre-assigned; the manager allocates tasks to agents based on their capabilities, reviews outputs, and assesses task completion.” 이 모델에서 context flow는 manager agent에 의해 implicit하게 관리됨 (explicit parameter가 아님).

## Crew Inputs for Agents

이 페이지는 crew-level input이 어떻게 조립·전파되는지 다루지 않음. 단 한 가지 언급: “Ensure `my_agents` and `my_tasks` are defined prior to creating a `Crew` object, and for the hierarchical process, either `manager_llm` or `manager_agent` is also required.”

## Summary

- Sequential: explicit `context` parameter가 inter-task context를 제어; 기본적으로 한 task의 출력이 다음 task의 피드.
- Hierarchical: explicit context parameter 없음; manager가 delegation과 output review를 처리.
- Crew input/parameter propagation to agents: 이 페이지에서 미문서화.

# 우리 프로젝트와의 연결

(1) atlas: CrewAI는 두 process 모델(sequential / hierarchical)이 서로 다른 컨텍스트 전파 방식(explicit `context` 파라미터 vs manager-mediated)을 가지는 비교 사례로 atlas에 1행 추가. (2) lineage: Sequential의 `context` parameter가 명시적 그래프 노드 → lineage 그래프의 가장 정적인 형태. (3) 포함/제외 이유: 어떤 task 출력이 다음 task 컨텍스트에 포함되는지가 parameter 한 줄로 제어 → 제외 이유 기록이 매우 직접적.

# 추후 검증 필요

- `context` parameter가 단순히 출력 prepend인지, structured template(예: placeholders로 감싸는지)인지 본 코드 확인.
- Hierarchical manager의 internal context buffer가 어떻게 구성되는지 — agent에게 보내는 시스템/유저 메시지에 어떤 형태로 합쳐지는지.
- Crew-level `inputs` dict가 kickoff 시 어디로 들어가는지(각 task prompt의 placeholder인지, 별도 user message인지) — 별도 페이지 검증 필요.
