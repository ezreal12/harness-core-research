---
id: src-010
fetched_at: 2026-08-24T01:00:00Z
url: https://docs.crewai.com/v1.15.16/en/concepts/collaboration
canonical_url: https://docs.crewai.com/v1.15.16/en/concepts/collaboration
source_type: documentation
title: CrewAI — Collaboration
authors: []
organization: CrewAI
published_or_released: 2025
relevance_axes: ["08"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: Direct fetch of CrewAI official docs page.
---

# 원문 발췌 / 본문

## Enabling Collaboration

Set `allow_delegation=True` on an Agent to grant access to collaboration tools. Without this flag, agents work in isolation with no ability to delegate or consult teammates.

```python
researcher = Agent(role="Research Specialist", allow_delegation=True, ...)
```

## The Two Collaboration Tools

When delegation is enabled, CrewAI automatically provides agents with:

1. **Delegate Work Tool** — `Delegate work to coworker(task: str, context: str, coworker: str)`. Assigns tasks to teammates with specific expertise.
2. **Ask Question Tool** — `Ask question to coworker(question: str, context: str, coworker: str)`. Enables agents to gather information from colleagues.

## How Context Is Shared

Context flows between agents through the `context` parameter on a Task, which pulls in the output of preceding tasks:

```python
writing_task = Task(
    description="Write an article based on the research findings",
    agent=writer,
    context=[research_task]  # Gets research output as context
)
```

For hierarchical crews using `Process.hierarchical`, a manager agent with `allow_delegation=True` delegates to specialists (whose `allow_delegation=False` prevents re-delegation loops).

## Common Pitfalls

- **No collaboration occurring**: Forgot to set `allow_delegation=True`.
- **Excessive back-and-forth**: Task descriptions lack specificity; provide audience, length, and scope.
- **Delegation loops**: Specialists have delegation enabled and bounce work between each other.

## Best Practices

- Define **specific, complementary roles** (e.g., "Market Research Analyst" vs. "Technical Content Writer") rather than vague ones like "Helper."
- Enable delegation on coordinators/generalists; optionally disable on focused specialists.
- Write **actionable task descriptions** specifying format, scope, and delegation guidance.
- Use `memory=True` so agents learn from prior collaborations and improve future delegation decisions.
- Monitor activity with a `step_callback` that detects "Delegate work to coworker" or "Ask question to coworker" in output.

# 우리 프로젝트와의 연결

(3) 포함/제외 이유와 (5) 다중 메트릭에 직접 연결. CrewAI는 `allow_delegation` 플래그 한 개로 핸드오프 가능 여부를 통제하며, `context=[task]`로 명시적 컨텍스트 주입을 받는다 — 이는 "스키마 차원의 핸드오프 결정"을 보여 주는 사례이자 (5)의 "위임 비용/품질/컨텍스트 크기"를 동시에 측정할 수 있는 직접 대상이다. "Delegation loops" 같은 명시적 실패 모드는 (4) counterfactual replay에서 재현할 가치가 있다.

# 추후 검증 필요

- `memory=True`가 활성화된 상태에서 다중 실행 간 핸드오프 패턴이 어떻게 누적·재사용되는지(내부 저장소 확인 필요).
- `Process.hierarchical`의 매니저가 어떤 모델 사용 시 위임 실패율이 급격히 올라가는지(커뮤니티 보고는 `gpt-4o-mini`에서 발생).
