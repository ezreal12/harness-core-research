---
id: src-011
fetched_at: 2026-08-24T11:35:00Z
url: https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction
canonical_url: https://developers.openai.com/cookbook/examples/agents_sdk/building_reliable_agents_memory_compaction
source_type: documentation
title: "Building Reliable Agents with Memory and Compaction"
authors: ["OpenAI"]
organization: OpenAI
published_or_released: 2026-05-01
relevance_axes: ["02"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "공식 OpenAI Cookbook. compaction vs memory 분담, sandbox manifest, StaticCompactionPolicy, OpenAIResponsesCompactionSession.run_compaction 3가지 트리거 실증."
---

# 원문 발췌 / 본문

## Use Case
Compliance 팀이 vendor exception이 내부 정책을 따랐는지 조사. 증거는 policy language·exception notes·audit observations·approval records·remediation plans 형태로 도착. 에이전트의 임무는 reviewer가 supported findings를 open questions와 분리하는 memo를 생성하도록 도움. 이 패턴은 customer support, security reviews, finance reconciliations, product positioning, legal/procurement reviews, M&A diligence에 적합.

## Reliability Strategy
설계는 세 책임을 분리:
- **Context/compaction**: 현재 run이 컨텍스트 증가 시 계속 진행하도록 도움
- **Memory**: 미래 run이 유용한 workflow guidance로 시작하도록 도움
- **Generated memo**: human-reviewed source of truth로 유지

| Question | Compaction | Memory |
|---|---|---|
| Helps with | 단일 장기 run 계속 | 미래 run 개선 |
| Summarizes | 활성 대화·working state | 패턴·선호·process 교훈 |
| 조사 결론 저장? | 아니오 | 아니오 |
| Useful 시점 | mid-review, later batch 전 | 반복 review에 걸쳐 |

## 핵심 컴포넌트

**Sandbox workspace**: `Manifest`가 files, directories, mounts, environment 정의. manifest는 workspace-relative path 사용으로 escape 회피.

**에이전트 capability**:
- `Filesystem()` — 파일 지향 workspace 접근
- `Shell()` — terminal 검사·검색
- `Compaction()` — 컨텍스트 관리
- `Memory()` — 재사용 가능 workflow 교훈

**3가지 compaction trigger** 실증:
1. 자동 via `Compaction()`
2. 임계 기반 via `StaticCompactionPolicy`
3. 강제 checkpoint via `OpenAIResponsesCompactionSession.run_compaction({"force": True})`

## 코드 하이라이트

Evidence manifest 구축:
```python
from agents.sandbox import Manifest
from agents.sandbox.entries import Dir, File

def build_evidence_manifest() -> Manifest:
    return Manifest(
        entries={
            "README.md": workspace_file("..."),
            "manifest.csv": workspace_file("doc_id,batch,path,..."),
            "docs/batch_1/payment_policy.txt": workspace_file("..."),
            "outputs": Dir(),
        }
    )
```

Workflow 교훈만 scope된 memory:
```python
MEMORY_GENERATION_PROMPT = """
Store reusable workflow lessons only.
Do not store ACME-specific compliance findings, document facts, evidence citations,
or memo conclusions. Those belong in outputs/compliance_review_memo.md.
""".strip()

def workflow_memory() -> Memory:
    return Memory(generate=MemoryGenerateConfig(extra_prompt=MEMORY_GENERATION_PROMPT))
```

## 평가 결과
공식 벤치마크나 수치 평가 없음. 대신 예시 memo shape 보여줌: control-gap과 final violation을 구분하는 executive summary, `doc_id` 참조가 있는 cited findings table, open questions, recommended next steps.

## 권장 사항

**Folder/manifest 관행**:
- Documents, manifests, output directory를 `Manifest`에 두기, 프롬프트에 내용 paste 금지
- Workspace 파일(`README.md`, `task.md`)에 긴 task 지시 사용
- Stable document ID와 machine-readable manifest 사용 — memo가 출처 cite 가능
- Mount scope 좁게; secret을 prompt text가 아닌 runtime configuration으로

**Compaction best practices**:
- 의미 있는 workflow 경계에서 압축, 매 turn 후가 아닌
- 다음 phase에 충분한 working state 보존
- Cited fact를 compacted state만이 아닌 생성 artifact에 보존

**Memory best practices**:
- Stable process 교훈과 user 선호만 저장
- Case-specific fact는 memo 같은 reviewed artifact에 유지
- 미래 run에서 의존하기 전에 생성된 memory 검토

**일반 함정**: `Memory()`를 unreviewed fact database로 다루지 말 것. 결론이 중요하면 citation과 함께 reviewed artifact에 write.

## Setup 요구사항
- Python 3.10+
- `openai-agents` package
- `OPENAI_API_KEY` 환경 변수
- 로컬 Unix-유사 환경 (`UnixLocalSandboxClient`)
- 기본 모델: `gpt-5.5`, compaction 모델: `gpt-5.4-mini`
- Zero Data Retention 호환을 위해 tracing 기본 비활성화

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md 첫 번째 행(OpenAI compaction·memory)의 실증 reference. 우리 atlas가 OSS·관리형 하네스를 비교할 때 OpenAI가 **compaction(현재 run) vs memory(미래 run)를 명시적으로 분담**한다는 사실은 매우 중요한 분기점 — 우리 atlas의 lineage가 "현재 흐름의 컨텍스트 처리"와 "재사용 가능한 workflow 지식"을 별도 카테고리로 다뤄야 함을 시사. `StaticCompactionPolicy`라는 명시적 임계 기반 정책은 우리 평가에서 자동 compaction의 트리거 시점을 통제 변수로 둘 수 있게 한다. 마지막 "Memory()를 unreviewed fact database로 다루지 말 것" 권고는 09축(민감정보·프롬프트 인젝션·노출 측정)의 baseline 권고와 일치 — 우리 평가 설계에서 memory injection 위험을 어떻게 통제할지의 anchor.

# 추후 검증 필요

- `StaticCompactionPolicy`의 임계 파라미터와 자동 `Compaction()`이 내부는 어떻게 다른지 — source code 확인 필요.
- Sandbox manifest의 mount escape 검증이 보안 측면에서 어떻게 동작하는지 — 별도 보안 문서 확인 필요.
- `gpt-5.5` vs `gpt-5.4-mini`의 모델별 compaction 품질 차이가 정량 보고되지 않음 — 독립 평가 필요.
