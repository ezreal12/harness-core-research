---
url: https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction
title: Building Reliable Agents with Memory and Compaction
fetched_at: 2026-08-31
source_type: docs
relevance: duplicate-action-prevention
authors: ["OpenAI Cookbook"]
year: 2026
venue: OpenAI Cookbook
---

# Building Reliable Agents with Memory and Compaction

This Cookbook shows how to build an evidence review agent for a synthetic compliance investigation using the OpenAI Agents SDK. Two reliability primitives are added on top of the bare sandbox agent:

- **Compaction** lets you support long-running conversations despite finite context windows by carrying forward the state needed for later turns while reducing context size.
- **Memory** lets future sandbox-agent runs reuse workflow lessons from prior runs without replaying every previous turn.

The reliability pattern is straightforward: compaction helps the current run continue, memory helps later runs start with useful workflow guidance, and the generated memo remains the human-reviewed source of truth for the investigation.

## Memory vs. Compaction

| Question | Compaction | Memory |
|---|---|---|
| What does it help with? | Continuing one long-running run when context grows. | Improving future runs with reusable workflow lessons. |
| What does it summarize? | The active conversation and working state. | Patterns, preferences, process lessons worth reusing. |
| Should it store investigation conclusions? | No. Working state preserved, but the memo is reviewed. | No. Store workflow lessons, not case-specific facts. |
| When is it useful? | Mid-review (later batches, follow-ups). | Across repeated reviews. |

This distinction is the duplicate-action-prevention lever at the harness level: the **memo artifact** stays as the only ground truth for evidence citations, so even if the LLM later repeats a tool call or loses context, the canonical document trail is not corrupted.

## The Manifest feature

In the Agents SDK, a `Manifest` is the fresh-session workspace contract for a sandbox agent. It describes the files, directories, mounts, environment, users, groups that should exist when a new sandbox session starts.

| Manifest field | What it controls | Cookbook use |
|---|---|---|
| `root` | Workspace root path. Defaults to `/workspace`. | Keep default unless sandbox expects different root. |
| `entries` | Files, directories, mounts to materialize. | Put `README.md`, `manifest.csv`, input documents, `outputs/`. |
| `environment` | Environment variables available. | Non-secret runtime config only. |
| `users` / `groups` | Sandbox-local OS accounts. | Production isolation. |
| `extra_path_grants` | Additional path grants. | Unix-local scoped read/write. |
| `remote_mount_command_allowlist` | Commands against remote mounts. | Keep narrow. |

Manifest entry paths should be workspace-relative — avoid `..` escapes.

## Three compaction triggers

1. **Automatic via `Compaction()`**: attach and let the SDK compact when context pressure requires it.
2. **Threshold-based via `StaticCompactionPolicy(threshold=N)`**: set explicit threshold.
3. **Forced checkpoint via `OpenAIResponsesCompactionSession.run_compaction({"force": True})`**: compact at an application-defined phase boundary (e.g. end of a review batch).

> **Best practices**: compact at meaningful workflow boundaries, not after every turn; preserve enough working state for next phase; keep cited facts in generated artifacts, not only in compacted conversation state.

## Memory write policy

The notebook steers the `Memory()` generator via `MemoryGenerateConfig.extra_prompt`:

```
Store reusable workflow lessons only.
Do not store ACME-specific compliance findings, document facts, evidence citations,
or memo conclusions. Those belong in outputs/compliance_review_memo.md.
Memory should help future evidence-review workflows behave better; it should not
become a second investigation record.
```

This is precisely a duplicate-state prevention: memory explicitly forbids domain conclusions so the agent never stores the same investigation finding in two systems.

## Manifest / folder best practices

- Put source documents, manifests, helper files, and output directories in the `Manifest` instead of pasting large content into the prompt.
- Put longer task instructions in workspace files (`README.md`, `task.md`, `AGENTS.md`); keep agent instructions focused on behavior and boundaries.
- Use stable document IDs and a machine-readable manifest file so generated memos can cite sources and reviewers can inspect the path back to evidence.
- Let `Memory()` manage its own memory artifacts. By default sandbox memory uses `memories/` and `sessions/`.
- Keep generated artifacts under `outputs/` so the application can inspect, copy, validate, or archive them after the run.
- Keep mount scopes narrow. If you mount a data room, mount only what the agent should read or write.
- Treat secrets as runtime configuration injected by your application or sandbox provider, not as prompt text or committed manifest content.

## Common Pitfall

Do not treat `Memory()` as an unreviewed fact database. Memory should help the next run remember how to work. It should not become a shadow compliance record. If a conclusion matters, write it into a reviewed artifact with citations.

## Setup

- Python 3.10+
- `openai-agents` package
- `OPENAI_API_KEY` environment variable
- Local Unix-like environment (`UnixLocalSandboxClient`)
- Default model: `gpt-5.5`; compaction model: `gpt-5.4-mini`
- Zero Data Retention 호환을 위해 tracing 기본 비활성화

## 이 출처가 "중복 행동 방지"와 관련된 이유

OpenAI Cookbook의 가장 핵심적인 권고는 (1) 메모리는 workflow 교훈만, 조사는 reviewed artifact(memo)로 단일화, (2) manifest path는 절대 경로와 `..` escape 금지, (3) mount scope를 좁게 유지, (4) `Memory()`를 unreviewed fact database로 다루지 말라는 점이다. 이는 LLM 에이전트가 같은 사실/결론/외부 효과를 두 곳에 저장하거나 두 번 호출하는 일을 제도적으로 막는 사례다. 본문은 "현재 run의 compaction vs 미래 run의 memory"라는 분리가 duplicate-action 방지를 위한 도구-수준 메커니즘임을 명확히 한다.
