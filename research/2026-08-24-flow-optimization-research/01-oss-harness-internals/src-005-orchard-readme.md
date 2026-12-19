---
id: src-005
fetched_at: 2026-08-24T10:30:00Z
url: https://github.com/microsoft/orchard
canonical_url: https://github.com/microsoft/orchard
source_type: oss-code
title: "Microsoft Orchard — Open-Source Agentic Modeling Framework (README)"
authors: []
organization: Microsoft
published_or_released: access only
relevance_axes: ["01"]
already_in_landscape: yes
duplicate_of:
reliability: primary
access_notes: WebFetch of GitHub repo landing page. README 본문 발췌. 이미 LANDSCAPE_AND_SOURCES.md에 Microsoft Orchard URL로 등재됨.
---

# 원문 발췌 / 본문

## Description

Orchard = "An Open-Source Agentic Modeling Framework". 에이전틱 모델링 연구의 공개 기반. 단일 공유 substrate(Orchard Env)를 제공해 SWE·browser navigation·computer use·personal assistant 등 도메인 recipe를 탐색. 환경 레이어는 “training stack의 일부가 아니라 안정적인 서비스” → trajectory distillation, on-policy RL rollouts, evaluation에서 재사용 가능. 데이터셋·학습 recipe·평가 프로토콜이 harness·도메인·프로젝트 간 portable.

## Architecture (3 Layers)

| Layer | 무엇인가 |
|---|---|
| **Recipes** | 연구. foundation 위에 SFT + RL recipe — Orchard-SWE, Orchard-GUI, Orchard-Claw, plus OpenWebRL / OpenForge RL. |
| **Orchard Env** (`orchard_env/`) | Kubernetes-native sandbox service + Python SDK. 수천 isolated container를 on-demand로 띄우고 multi-turn agent ↔ sandbox interaction(exec, file I/O, git patches)을 HTTP로 구동. |
| **Trainer** (`trainer/slime/`) | RL 학습 스택 — vendored slime fork에 `examples/orchard/` 아래 Orchard rollout 코드. fork-local 변경은 `ORCHARD_CHANGES.md`에서 추적. |

## Orchestrator Details

Orchard Env = “얇고 Kubernetes-native한 환경 서비스가 일반 primitive를 노출”:

- **REST API** for sandbox lifecycle (create / exec / files / patch / delete)
- **Sync/async Python SDK** with auto-cleanup, retries, context-manager
- **In-pod agent** — Pod IP 통한 low-latency exec (K8s API server hot path 우회)
- **Any base image** — init container가 자체 self-contained Python interpreter를 번들링해 주입 → user image에 Python 불필요
- **Any harness** — `codex`, `claude`, `pi`, `opencode`, `hermes`가 모든 sandbox의 `PATH`에 preinstall
- **Multi-replica orchestrator** with Redis-backed state and distributed locks
- **Network isolation** via Calico NetworkPolicy (deny-egress 기본), per-sandbox CPU/memory/timeout limits, TTL cleanup, API-key auth

## Agent Framework & Multi-Agent

- **Harness-agnostic**: harness 교체가 “command의 변경이지 image의 변경이 아님”.
- **Generalization focus**: Orchard-SWE는 SWE-bench Multilingual 51.0 유지, 학습에서 본 적 없는 harness에서도 동작 (Kimi-CLI에서 45.0).
- **Live deployment training** (OpenForge RL): 실제 배포 harness(ZeroClaw, OpenClaw, Codex) 내부에서 학습 → train-deploy mismatch 제거.
- **Fault-tolerant live-browser environments** (OpenWebRL): navigation retries, timeout handling, structured failure attribution.

## Benchmark

| Recipe | Headline |
|---|---|
| Orchard-SWE | 73.0% SWE-bench Verified |
| Orchard-GUI | 68.4% avg (74.1 / 67.0 / 64.0) |
| Orchard-Claw | 59.6% pass@3, 73.9% under ZeroClaw |

## Code Paths Related to Input Assembly / Context Composition

README 자체는 입력 조립 / 컨텍스트 구성의 구체적 code path를 포함하지 않음. 외부 문서로 연결:

- [`orchard_env/docs/sdk.md`](https://github.com/microsoft/Orchard/blob/main/orchard_env/docs/sdk.md) — SDK reference (async client, file I/O, git patches, PTY sessions)
- [`orchard_env/docs/api.md`](https://github.com/microsoft/Orchard/blob/main/orchard_env/docs/api.md) — REST API reference
- [`orchard_env/docs/architecture.md`](https://github.com/microsoft/Orchard/blob/main/orchard_env/docs/architecture.md)
- [`docs/overview.md`](https://github.com/microsoft/Orchard/blob/main/docs/overview.md)

예시 코드:

```python
from orchard_env import SandboxClient

with SandboxClient() as client:  # reads SANDBOX_BASE_URL / SANDBOX_API_KEY
    with client.create_sandbox("python:3.11-slim") as sandbox:
        result = sandbox.exec("echo 'Hello, Orchard!'")
        print(result.stdout)
```

## Roadmap — Stateful Sandboxes

다가오는 primitive: **pause/resume** (filesystem·process·env checkpoint), **branching** (Monte-Carlo value estimation을 위해 k continuation fork), **prefix sharing** (트리 구조 검색 비용 절감, per-turn advantage estimation). SWE 데이터 평균 47.5 turn에서 credit-assignment 문제를 다루기 위한 env-layer primitive로 포지셔닝.

# 우리 프로젝트와의 연결

(1) atlas: Orchard는 “다중 harness”가 동일 env 위에서 swap 가능한 형태로 cross-harness atlas의 좋은 좌표점 — codex/claude/pi/opencode/hermes 5개 harness를 동시에 preinstall.
(6) 블랙박스 관측: harness-agnostic 환경은 “동일 task에 대해 harness만 바꿔 재실행”이 가능한 구조 → counterfactual replay의 1차 substrate가 됨 (다만 본 README는 harness 자체의 입력 조립은 다루지 않음).

# 추후 검증 필요

- 각 preinstall harness의 prompt/system 메시지가 Orchard sandbox에 주입되는 정확한 시점과 방법.
- `in-pod agent`가 harness에 어떤 환경 변수/프롬프트 prefix를 전달하는지.
- `examples/orchard/` 아래 rollout 코드의 메시지 prefix 주입 위치.
