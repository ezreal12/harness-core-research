# OVERVIEW — 무엇을 만드는가

> 이 문서는 한 번 읽으면 프로젝트 전체를 이해하도록 만든 입구 문서다.
> 개별 문서는 [`DISCUSSION.md`](./DISCUSSION.md) · [`LANDSCAPE.md`](./LANDSCAPE.md) · [`OPEN_RESEARCH_OPTIONS.md`](./OPEN_RESEARCH_OPTIONS.md)에서 보충.

---

## 1. 한 단락 요약

**FlowProbe**는 AI 에이전트 하네스(Claude Code, Cursor, OpenCode, Pi, Codex)가 모델에 보내는 컨텍스트를 **관측·기록·재현**할 수 있게 만드는 **read-only middleware**다.

하네스는 단순히 "질문 → 답변"이 아니라, 시스템 지시문·대화 이력·파일 읽기 결과·도구 명세·도구 실행 결과·저장된 메모리·서브에이전트 결과를 자동으로 모아 LLM에 전달한다. **FlowProbe는 그 모든 조각이 어디서 왔고, 어떻게 변환됐고, 어떤 순서로 모델에 들어갔는지를 영구 기록**한다.

이 기록이 있으면:
- 같은 작업을 두 하네스에서 비교하거나
- 한 조각을 빼고 다시 돌려보거나 (counterfactual replay)
- 캐시 적중 실패의 원인을 추적할 수 있다.

---

## 2. 핵심 가설

> 하네스의 context flow는 (1) cross-harness 동일 schema로 기록될 수 있고, (2) 한 조각을 바꿔서 다시 실행(counterfactual replay)할 수 있으며, (3) 이 두 primitive가 부모 프로젝트의 4개 sibling(security / transactions / memory / overreasoning) 모두에 공통 기반을 제공한다.

검증 방법: Pi와 Hermes에 read-only adapter를 붙여 동일 schema의 manifest를 뽑고, byte-stable replay로 결정론을 입증한 뒤, sibling 프로젝트가 이 manifest를 input으로 사용할 수 있는지 검증.

---

## 3. 만들어질 산출물 (구체적 파일 목록)

### 3.1 코드 (직접 구현)

```
prototype/flow-probe/
├── schema/                          # manifest schema + JSON Schema
│   ├── flowprobe.schema.json        # JSON Schema 2020-12 (단일 진실 출처)
│   ├── README.md
│   └── tests/
├── pi-adapter/                      # Claude Code 호환 adapter
│   ├── package.json (TypeScript)
│   ├── src/
│   │   ├── extension.ts             # Claude Code ExtensionRunner 구현
│   │   ├── hooks/                   # 14-event emitter
│   │   ├── canonical-json.ts        # RFC-8785 (참고: ajv $data)
│   │   ├── sink.ts                  # JSONL writer
│   │   └── pii-scrubber.ts
│   └── tests/
├── cursor-adapter/                  # Cursor 호환 adapter
│   ├── package.json
│   ├── src/
│   │   ├── hooks/                   # Cursor Hooks API (preCompact, beforeSubmitPrompt 등)
│   │   ├── transcript-parser.ts     # Cursor의 transcript_path 파서
│   │   ├── sink.ts
│   │   └── pii-scrubber.ts
│   └── tests/
├── opencode-adapter/                # OpenCode 호환 adapter
├── pi-adapter/                      # Pi (earendil-works/pi) 호환 adapter
├── codex-adapter/                   # Codex 호환 adapter
├── mock-server/                     # FastAPI (OpenAI 호환) — 테스트용 결정론적 LLM
├── replay-engine/                   # counterfactual replay 본체
├── eval-runner/                     # pytest + jsonschema 검증 + byte-stable snapshot
└── README.md
```

### 3.2 데이터 / 설정

```
prototype/flow-probe/
├── recipes/                         # task recipes (JSONL)
│   ├── sb-1.jsonl                   # synthetic benchmark (planted needle)
│   └── rw-1-swe.jsonl               # SWE-bench Lite instance
└── runs/                            # 실행 결과 (각 harness/session.jsonl)
```

### 3.3 참고 자료 (직접 구현하지 않고 읽기만)

```
references/                          # = README.md가 가리키는 참고 자료
├── landscape-competitors.md         # 경쟁 OSS 조사
├── landscape-sources.md             # 영역별 성숙도
└── round-1/                         # 이전 라운드 산출물
 ├── 01-manifest-schema-v1.md
 ├── 02-pi-recon.md
 ├── 03-hermes-recon.md
 ├── 04-first-task-suite.md
 ├── 05-cache-miss-taxonomy.md
 ├── cross-harness-survey.md
 ├── DECISIONS_v1.md
 └── manifest.schema.json
```

---

## 4. 프로젝트 구조 (모듈 다이어그램)

```
 사용자 / 개발자
   - recipe 정의
   - adapter 설치
   - 실행
        ↓
 Layer 1 — Recipe Loader
        ↓
 Layer 2 — Harness + Adapter (5종)
   ┌─────────────────┐
   │ Claude Code  + pi-adapter │
   │ Cursor        + cursor-adapter │
   │ OpenCode     + opencode-adapter │
   │ Pi                + pi-adapter │
   │ Codex        + codex-adapter │
   └─────────────────┘
        ↓ 14-event stream (read-only)
 Layer 3 — LLM Provider
   ┌──────────────┐  ┌──────────────────┐
   │ OpenRouter API │ or │ mock-server (FastAPI) │
   └──────────────┘  └──────────────────┘
        ↓
 Layer 4 — Sink (JSONL writer + canonical_json + pii_scrubber)
        ↓
 Layer 5 — Replay Engine (counterfactual)
        ↓
 Layer 6 — Eval Runner (pytest + byte-stable snapshot)
        ↓
 산출물: manifest.jsonl + cross-harness diff + replay 결과
```

---

## 5. 어떻게 작동하는가 (예시)

1. 사용자가 recipe (예: SWE-bench Lite instance 1개) 선택
2. Recipe Loader가 JSONL을 읽어 system_prompt·tools·initial_messages 결정
3. Adapter 부팅 — harness에 read-only attach
4. LLM 호출 직전 hook 발화 → manifest event emit (segment 단위 sha256)
5. mock-server (또는 OpenRouter) 응답 → model_completed event
6. JSONL sink가 `${RUNS_DIR}/<harness>/<session>.jsonl`에 1줄 추가
7. Eval Runner: schema 검증 + 14-event coverage + byte-stable replay + privacy 검증
8. 보고서: `<session>.report.json`

Counterfactual replay:
- 같은 recipe의 manifest에서 한 segment 제거 → 재실행 → 새 manifest와 비교

---

## 6. 어떤 연구를 하는가

5개 핵심 질문:
1. 5-harness 모두에서 동일 schema로 기록할 수 있는가?
2. counterfactual replay가 가능한가?
3. cache miss 원인을 정량 분석할 수 있는가?
4. privacy를 보장하면서 측정할 수 있는가?
5. 다른 sibling 프로젝트가 이 primitive를 재사용할 수 있는가?

단계 (Round 1 → 4):
- Round 1: read-only adapter + manifest v1 emit (5-harness)
- Round 2: counterfactual replay engine
- Round 3: cache break 분석 (cross-provider)
- Round 4: 다목적 정책 최적화

각 단계의 세부 성공 기준은 [`OPEN_RESEARCH_OPTIONS.md`](./OPEN_RESEARCH_OPTIONS.md)에서 다룬다.

---

## 7. 성공 시 얻는 이득

**모든 기능이 무사히 개발되면**, FlowProbe는 다음의 구체적 이득을 제공한다. stakeholder별로 정리한다.

### 7.1 AI 에이전트 사용자 (개발자)에게

- **"왜 틀렸는지"를 알 수 있다**: LLM이 이상한 답변을 했을 때 lineage를 따라가 보면 "시스템 프롬프트의 12번째 줄이 다른 instruction과 충돌했기 때문" 같은 정확한 진단이 가능하다. 현재는 추측에 의존.
- **컨텍스트 비용을 정량으로 안다**: 어느 시스템이 어디에 얼마나 토큰을 쓰는지 측정. 추측 대신 데이터로 최적화.
- **5-harness를 객관적으로 비교**: Claude Code vs Cursor vs OpenCode vs Pi vs Codex 중 어느 것이 byte-stable한 prefix를 만드는지, 어느 harness가 tool spec을 효율적으로 노출하는지 같은 **벤더 독립 측정값**.
- **민감 원문 누설 걱정 0**: 원문은 로컬에만, 외부에는 hash·label만. observability의 privacy 비용을 0에 수렴시킴.

### 7.2 AI 하네스 개발자에게

- **"실제로 쓰이는 컨텍스트" 측정**: counterfactual replay로 "이 context 조각이 답에 영향을 주는가"를 정량 측정. 불필요한 컨텍스트 식별.
- **cross-harness 비교 데이터**: 같은 task를 여러 하네스에서 돌려 lineage 비교. Pi의 강점 / Hermes의 강점 / Cursor의 강점을 데이터로 비교.
- **vendor 주장 검증**: "토큰 50% 절감" 같은 vendor 마케팅 주장을 **직접 검증**할 수 있는 표준 도구.

### 7.3 연구 커뮤니티에게

- **4중 교집합의 첫 구현**: 5-harness × context-segment lineage × counterfactual replay × privacy-preserving. 이전에 어느 OSS/논문도 이 4중을 모두 제공하지 않음 ([`LANDSCAPE.md` §3](./LANDSCAPE.md)).
- **cross-harness 비교 표준**: 같은 schema로 다른 하네스의 context composition을 비교할 수 있는 첫 도구. position paper들의 요구를 구현으로 뒷받침.
- **counterfactual replay 표준화 가능**: replay 단위가 trajectory step (`causal-agent-replay`)이나 span (`LangSmith`)이 아니라 **context segment 단위**라는 점에서 차별화. segment 단위 replay가 향후 표준이 될 가능성.

### 7.4 부모 프로젝트의 4개 sibling에게

- **02-security**: FlowProbe manifest가 signed envelope으로 wrap되는 형태. provenance/taint 자동 추적의 기반 제공.
- **03-transactions-recovery**: `tool_planned` / `tool_started` / `tool_completed` / `state_changed` 이벤트가 effect ledger의 input. "어떤 도구가 어떤 순서로 호출되었는가" 자동 기록.
- **04-memory-history**: `memory_read` / `memory_written` 이벤트가 memory lifecycle의 input. 메모리 자동화 정책의 검증 기반.
- **05-overreasoning**: 같은 trace에서 input 낭비와 execution 낭비를 **분리 측정**. 입력 낭비를 줄이는 것은 01, 실행 낭비를 줄이는 것은 05.

### 7.5 산업·실무적으로

- **비용 절감**: cache hit rate 30% → 60%로 오르면 동일 트래픽에서 비용 30% 절감. segment-level lineage 기반의 informed breakpoint 최적화로 일반화 가능.
- **품질 향상**: "잘못된 context 조각" 식별로 답변 품질 개선.
- **규제 준수**: 의료/금융/법률에서 observability는 규제 대상. privacy-preserving telemetry는 **규제를 만족하면서 모니터링 가능**.
- **벤더 종속 탈피**: 어느 하네스든 같은 측정 도구로 평가. 특정 벤더 lock-in 방지.

### 7.6 정량적 이득 (예상 범위)

| 지표 | 현재 (대부분) | FlowProbe 적용 후 (예상) |
|---|---|---|
| 디버깅 시간 ("왜 틀렸는지") | 추측 | lineage diff로 즉시 식별 |
| cache hit rate | 30~50% | 50~80% (informed breakpoint) |
| 토큰 비용 | baseline | 20~50% 절감 |
| cross-harness 비교 | vendor 주장 | 직접 측정값 |
| observability의 privacy 비용 | raw text SaaS 복제 | hash만, 외부 egress 0 |
| counterfactual 실험 | 수동·불가능 | 자동 재현 |

(실측값은 Round 1 첫 byte-stable replay 후 측정. 위 수치는 Axon/ContextSniper/기타 vendor 보고치를 참고한 범위 추정치일 뿐, **보장은 안 됨**.)

### 7.7 핵심 성공의 의미 (한 문장)

> **AI 에이전트의 context가 어떻게 조립되는지를 알 수 있게 되고, 그 지식이 안전하게 공유되며, 여러 하네스에서 같은 실험을 재현할 수 있게 된다.**

이는 현재 어떤 도구도 제공하지 못하는 **기록 → 진단 → 비교 → 재현**의 4단계 루프를 가능하게 한다.

## 8. 다른 프로젝트와의 관계

```
         ┌────────────────────────────────────┐
         │ 01-flow-optimization (FlowProbe) │
         │  - manifest v1                │
         │  - counterfactual replay primitive │
         └──────┬──────┬──────┬──────────┘
                │      │      │
   ┌────────────▼─┐ ┌─▼─────────┐ ┌▼─────────┐
   │ 02-security │ │ 03-trans. │ │ 04-mem. │
   │ envelope   │ │ ledger   │ │ lifecycle │
   └────────────┘ └───────────┘ └─────────┘
```

- **02-security**: FlowProbe manifest가 signed envelope으로 wrap되는 형태
- **03-transactions**: `tool_*` / `state_changed` 이벤트가 effect ledger의 input
- **04-memory**: `memory_read` / `memory_written` 이벤트가 memory lifecycle input
- **05-overreasoning**: 같은 trace 위에서 reasoning token vs input token 낭비 분리 측정

---

## 9. 흔한 오해

| 오해 | 실제 |
|---|---|
| "FlowProbe는 토큰 절약기" | ❌ **관측 middleware**. 절약은 후속 단계 |
| "FlowProbe가 기존 OSS를 사용" | ❌ **모두 직접 구현**. OSS는 참고만 |
| "FlowProbe가 Pi/Hermes fork" | ❌ 둘 다 read-only attach. fork 없음 |
| "FlowProbe는 trace UI" | ❌ UI 없음. JSONL 출력 |
| "FlowProbe가 보안 처리" | ❌ 보안은 sibling 02 |

---

## 10. 한 줄

> **FlowProbe = 5-harness에 read-only attach해서 context 조립을 JSONL로 영구 기록하고, byte-stable replay + cross-harness 비교 + privacy-preserving telemetry를 가능하게 하는 middleware. 모든 구성요소는 직접 구현하되 공개 OSS의 검증된 패턴을 참고.**