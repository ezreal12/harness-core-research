---
url: https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction
title: Building Reliable Agents with Memory and Compaction (compaction checkpoint section)
fetched_at: 2026-08-31
source_type: docs
relevance: recovery-resume
authors: ["OpenAI Cookbook"]
year: 2026
venue: OpenAI Cookbook
---

# Building Reliable Agents with Memory and Compaction — checkpoint-driven resume

> 본 자료는 같은 페이지에서 compaction/checkpoint/recovery 영역만 발췌한다. Manifest/Memory 부분은 duplicate-action-prevention-4.md 참조.

## Compaction for long-running work

Compaction is for long-running work. As a conversation grows, compaction reduces context size while preserving the state needed for later turns. There are three useful ways to think about it:

1. **Automatic compaction with `Compaction()`**: attach the capability and let the SDK compact when context pressure requires it.
2. **Threshold-based compaction with `StaticCompactionPolicy`**: set an explicit threshold for environments where you want more predictable context-size behavior.
3. **Forced checkpoint compaction with `OpenAIResponsesCompactionSession.run_compaction({"force": True})`**: compact at an application-defined phase boundary, such as after a major review phase and before the next evidence batch.

This cookbook uses a forced checkpoint because the synthetic dataset is intentionally small. In production, automatic compaction is often the simplest starting point, and threshold-based compaction is useful when you want a tighter operational policy.

> **Best practices**
> - Compact at meaningful workflow boundaries, not after every turn.
> - Preserve enough working state for the next phase to make sense.
> - Keep cited facts in generated artifacts, not only in compacted conversation state.

## How compaction gets triggered

With the `Compaction()` capability, server-side compaction is eligible to run when the active context grows large enough. That is the current default behavior: attach the capability and let the SDK manage context pressure.

For small tutorials, automatic compaction can be hard to see because the run may never get close to the model context limit. A lower `StaticCompactionPolicy` can help, but it still depends on the rendered context crossing the threshold.

For a small evidence set, a **forced checkpoint** is the clearest operational pattern. The `OpenAIResponsesCompactionSession` wrapper stores session history and lets the application call `run_compaction({"force": True})` at a phase boundary. That makes compaction visible without inflating the evidence set.

```python
from agents.memory import OpenAIResponsesCompactionSession, SQLiteSession

def build_compaction_session() -> OpenAIResponsesCompactionSession:
    underlying = SQLiteSession("evidence_review_session.sqlite")
    return OpenAIResponsesCompactionSession(
        session_id="evidence-review-demo",
        underlying_session=underlying,
        model=COMPACTION_MODEL,
        compaction_mode="input",
    )

async def force_compaction_checkpoint(session):
    items_before = await session.get_items()
    await session.run_compaction({"force": True, "compaction_mode": "input"})
    items_after = await session.get_items()
    return {"items_before": len(items_before), "items_after": len(items_after)}
```

## Run with both compaction and memory

The notebook asks the agent to review the synthetic evidence in three batches, write a memo, then read the memo back to verify it preserved the required structure and uncertainty. The `ForceCompactionCheckpoint` runs after the final review.

> *Generated SDK memory artifact* (e.g. `memories/MEMORY.md`) is reusable workflow memory, **not the compliance memo and not the investigation system of record.** The memory generator is steered with `MemoryGenerateConfig.extra_prompt` so it stores workflow lessons rather than ACME-specific findings.

## Setup

- Python 3.10+
- `openai-agents` package
- `OPENAI_API_KEY` environment variable
- Local Unix-like environment (`UnixLocalSandboxClient`)
- Default model: `gpt-5.5`; compaction model: `gpt-5.4-mini`
- Zero Data Retention 호환을 위해 tracing 기본 비활성화

## 이 출처가 "실패 복구와 안전한 재개"와 관련된 이유

OpenAI Agents SDK의 `OpenAIResponsesCompactionSession.run_compaction({"force": True})`는 명시적 phase boundary에서 compaction checkpoint를 강제하는 표준 패턴을 보여준다. `SQLiteSession` 위에서 동작하는 이 세션은 underlying items before/after로 checkpoint 효과를 측정 가능하게 한다. LLM 하네스에서 실패 복구는 단순히 trajectory를 이어서는 의미 없으며, "작업 의미 경계"에서 working state를 명시적으로 checkpoint로 요약·복원하는 것이 회복의 본질이라는 사실을 본문이 직접 시연한다.
