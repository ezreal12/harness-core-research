# Cross-Harness OSS Survey — FlowProbe Positioning

- 확인일: **2026-08-27 (Asia/Seoul)**
- 조사자: sub-agent `cross-harness-survey` (project 01-flow-optimization, round-1)
- 대상 하네스 5종: Claude Code(폐쇄 CLI), Cursor(폐쇄), OpenCode(sst/opencode, OSS), Pi(OSS), Codex(OpenAI CLI)

## §1 Scope and methodology

### 채우려는 4개 공백 (기존 리서치가 다루지 않은 부분만)

| # | 공백 | 왜 기존 리서치로 부족한가 |
|---|---|---|
| G1 | 2026 H2 신규 OSS | 기존 조사 기준일이 2026-08-23/24. 그 이후 생성된 저장소는 미수집 |
| G2 | Agent Skills 표준의 **실제 채택 현황** | `07-equipping-agents-engineering-blog.md`는 표준 발표(2025-12-18)만 기록. 5개 하네스별 구현 여부는 미확인 |
| G3 | FlowProbe **직접 경쟁자** (cross-harness × lineage × counterfactual replay 3중 교집합) | landscape §4.6은 일반 observability 시장만 평가. 3중 교집합 보유 도구 목록은 없음 |
| G4 | **Cursor 관측 가능성** | 기존 조사에 Cursor 항목이 사실상 없음(Orchard도 Cursor 미포함). 5-harness 중 유일한 완전 공백 |

### 방법

1. GitHub Search API/HTML: `agent harness observability created:>2026-06-01`, `"counterfactual replay" agent`, `"context lineage" LLM`, `smoltrace`. 정렬 stars desc.
2. 후보 필터: (a) 5-harness 중 **2개 이상**을 명시적으로 지원하거나, (b) lineage/replay 중 하나를 명시적으로 주장. 둘 다 없으면 제외.
3. 1차 출처만 인용(공식 docs, 저장소 README, agentskills.io). 저장소 clone 없음, webfetch 전용.
4. 기존 리서치가 이미 다룬 도구는 **재조사하지 않고** 지원 매트릭스 셀만 확정.

### URL 실패 / 주의

- `https://cursor.com/docs/enterprise/opentelemetry-export.md`, `https://cursor.com/docs/hooks.md` → **404**. `.md` 확장자 없는 경로로 재시도해 성공. 아래 인용은 확장자 없는 URL 기준.
- GitHub Search API JSON 응답이 51KB 초과로 절단됨 → HTML 검색 결과 페이지로 교차 확인.
- Hugging Face `smoltrace`는 **존재하지 않는다**(§3.3 참조).

## §2 이미 알려진 것 (확인만, 재요약 금지)

- **Microsoft Orchard** — `codex`/`claude`/`pi`/`opencode`/`hermes`를 모든 컨테이너 `PATH`에 preinstall, lightweight proxy로 inference call 기록, snapshot/branching은 roadmap. 출처: `research/2026-08-24-.../01-oss-harness-internals/src-005-orchard-readme.md`, landscape §4.9. **Cursor는 미포함** — 5-harness 중 4/5 커버.
- **ContextSniper** — Claude Code + OpenClaw 두 호스트에만 삽입, 토큰 38.9~51.5% 절감·해결률 -2%p. 출처: `05-evaluation-benchmarks/explainer-007-contextsniper.ko.md`. cross-harness 2종, lineage/replay 없음.
- **Agent Skills 표준** — `SKILL.md` + 3단계 progressive disclosure, 2025-12-18 open standard 공표. 출처: `2026-08-27-skill-prompt-research/.../07-equipping-agents-engineering-blog.md`. 채택 현황은 §3.2에서 신규 확인.
- **MCP** — 6 primitive, 2026-07-28 revision에서 sampling deprecated·로깅 OTel 이관. 출처: `07-standardization-interop/explainer-001`, `explainer-002`. 도구 경계까지만 관측 가능하고 컨텍스트 조립은 관측 불가.
- **Proxy 기반 observability**(Langfuse/Phoenix/LangSmith/Braintrust/Helicone) — landscape §4.6에서 `연구3/구현4/배포4`로 평가. "컨텍스트 계보·반사실 평가는 공백"이 이미 결론. `_internal/synthesis.md` 공백(4)에 Phoenix Span Replay·LangSmith `rerun_run`·agrepl(MITM proxy)이 서로 다른 granularity로 존재함이 기록됨.

## §3 신규 조사

### §3.1 2026 H2 신규 OSS

검색 `agent harness observability created:>2026-06-01` → 189건. 필터 통과 항목:

| 저장소 | 생성 | stars | 무엇인가 | 5-harness 커버 |
|---|---|---|---|---|
| [danieltamas/axon](https://github.com/danieltamas/axon) | 2026-06-15 | 38 | "Local, harness-agnostic observability for AI coding agents". 하네스가 **이미 쓰고 있는 로그**(`~/.claude/projects/`, `~/.codex/sessions/`, OpenCode `opencode.db`)를 파싱 → SQLite → 로컬 대시보드. sub-agent 단위 정확 귀속, 비용/예산, zero-egress | CC + Codex + OpenCode (3/5) |
| [affaan-m/ECC](https://github.com/affaan-m/ECC) | 2026-01-18 | 243,605 | "The agent harness performance optimization system. Skills, instincts, memory, security … for Claude Code, Codex, Opencode, Cursor and beyond" | CC + Codex + OpenCode + Cursor (4/5, 주장) |
| [vinilana/bench-my-harness](https://github.com/vinilana/bench-my-harness) | 2026-06-20 | 20 | 통제·반복 조건에서 agentic coding tool 비교용 benchmark+observability harness | 미명시(불명) |
| [lamost423/dsh-maze](https://github.com/lamost423/dsh-maze) | 2026-08-18 | 52 | DSH(DeepSeek Harness) 실행 타임라인·데이터 트랙·결정적 실행 분석·**multi-session 비교** | DSH 전용 (0/5) |
| [loongsuite/dsh-plugin](https://github.com/loongsuite/dsh-plugin) | 2026-08-15 | 17 | DSH turn → GenAI span tree(OTLP) | DSH 전용 (0/5) |
| [crussella0129/Animus_Ferric](https://github.com/crussella0129/Animus_Ferric) | 2026-06-10 | 27 | 소형 로컬 모델용 Rust 하네스, "trajectory-first observability" (자체 하네스) | 0/5 |

**Axon이 이번 라운드 최대 발견**이다. FlowProbe가 계획한 "5-harness 로그 수집 + 로컬 우선 + zero-egress"의 **capture 계층을 이미 구현**했고 MIT다. 단 README의 자체 비교표는 scope를 "cross-harness cost + per-agent attribution"으로 한정하고, lineage/replay는 로드맵에도 없다(M1~M6은 UI·brain·OTEL export). Cursor·Pi 파서는 없으며 CONTRIBUTING이 "새 harness parser 기여 환영"이라 명시.

`dsh-maze`의 "multi-session 비교"와 `dsh-plugin`의 OTel span tree는 **단일 하네스 전용이지만 FlowProbe가 원하는 데이터 모델에 가장 가깝다** — 즉 아이디어는 이미 재발명되고 있고, 다만 하네스별로 파편화되어 있다.

### §3.2 Agent Skills 표준 채택 — 5/5 전원 구현

[agentskills.io](https://agentskills.io/) Client Showcase의 clients 배열에서 5-harness 전원 확인:

| 하네스 | 구현 문서(evidence) |
|---|---|
| Claude Code | https://code.claude.com/docs/en/skills |
| **Cursor** | https://cursor.com/docs/context/skills (agentskills.io clients 배열에 Cursor 항목 등재) |
| OpenCode | https://opencode.ai/docs/skills/ |
| Pi | https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/skills.md |
| Codex | https://developers.openai.com/codex/skills/ |

**핵심 답변: Cursor는 자체 skills 시스템을 갖지만 그것이 곧 agentskills.io다.** 별도 규격이 아니라 동일 표준의 구현체로 등재되어 있다. 즉 "skill 단위 컨텍스트 조각"은 5-harness 공통 어휘로 이미 통일됐다 → FlowProbe가 skill을 lineage 노드 타입으로 쓰는 설계는 안전하다.

주의 2건:
1. agentskills.io가 등재한 `pi`는 `badlogic/pi-mono`(shittycodingagent.ai)이고, 기존 landscape가 인용한 Pi는 `earendil-works/pi`다. **동일 프로젝트의 이동/리네임 여부를 확인하지 못했다** — 두 저장소의 관계는 unknown으로 남긴다.
2. Cursor는 skill 활성화를 Enterprise OTel Export의 `cursor.skill.activated` 로그로 **외부에 내보낼 수 있다**(§3.4). 즉 skill 노드는 Cursor에서도 관측 가능한 유일한 컨텍스트 노드다.

### §3.3 직접 경쟁자 — 3중 교집합 보유자는 0건

`(a) cross-harness AND (b) context composition lineage AND (c) counterfactual replay` 전부를 만족하는 OSS는 **찾지 못했다**. 개별 확인 결과:

- **Hugging Face smoltrace** — **존재하지 않는다.** GitHub 전체 검색 `smoltrace` 결과 1건, [Mandark-droid/SMOLTRACE](https://github.com/Mandark-droid/SMOLTRACE)(6 stars, SmolAgents 전용 trace/leaderboard)뿐이고 Hugging Face 조직 소유 저장소나 제품은 없다. 지시서의 후보명은 오정보로 판단.
- **Langfuse / Phoenix / LangSmith / Braintrust / Helicone / Maxim / Traceloop / DeepEval** — landscape §4.6과 `_internal/synthesis.md` 공백(4)에서 이미 평가됨. 공통 구조: **자기 앱에 SDK를 넣거나 base-URL을 프록시로 돌리는 방식**이라 (a) 폐쇄형 CLI의 내부 조립 결정에는 접근 불가, (b) lineage는 최종 payload까지만, (c) replay는 span 단위. 이 라운드에서 이 결론을 뒤집는 신규 근거는 발견하지 못했다. AgentOps deprecation 여부는 **이번 조사로 확인하지 못함(unknown)**.
- **counterfactual replay 전문 신규 OSS** (검색 `"counterfactual replay" agent`, 21건):
  - [DaoyuanLi2816/delta-mfp-local-agents](https://github.com/DaoyuanLi2816/delta-mfp-local-agents) — 50 stars, "counterfactual-replay failure diagnosis for local tool-use agents (FAGEN @ ICML 2026)". 학술 근거 있는 최상위 후보. 대상은 local tool-use agent, 5-harness 언급 없음.
  - [jaineet17/causal-agent-replay](https://github.com/jaineet17/causal-agent-replay) — 13 stars, "which step actually caused a failure by intervening on it". FlowProbe의 P0 ablation 아이디어와 **직접 중복**되지만 trajectory step 단위이고 컨텍스트 조각 단위가 아니다.
  - [mirkokiefer/agent-otel](https://github.com/mirkokiefer/agent-otel) — 2 stars, "Agent-native OTel router … Counterfactual replay, reversible PII". **replay + privacy를 동시에 주장하는 유일 항목**이나 대상은 Anthropic/OpenAI/OpenRouter/Vercel AI **provider SDK**이고 하네스가 아니다.
  - 나머지(prism, recut-ai, loomstead, trajectory-blame, trace-mem, state-complete-replay)는 0~1 star의 개인 프로토타입. 아이디어 선점은 있으나 구현 성숙도는 무의미한 수준.

**해석**: counterfactual replay는 2026 H2에 "누구나 시도하는 아이디어"가 됐지만, **cross-harness와 결합한 사례는 여전히 0건**이다. 결합 지점이 FlowProbe의 남은 영역이다.

### §3.4 Cursor 관측 가능성 — 예상과 달리 "부분적으로 열려 있다"

예상 답은 "닫혀 있다"였으나 **두 개의 공식 관측 표면이 존재**한다.

**(1) Cursor Hooks** — https://cursor.com/docs/hooks
`hooks.json`(Enterprise/Team/Project/User 4계층)로 agent loop 단계마다 stdio JSON 프로세스를 붙인다. FlowProbe 관점에서 결정적인 항목:

- `beforeSubmitPrompt` — 프롬프트 제출 전 관측/차단
- **`preCompact`** — "Observe context window compaction". 압축 시점 관측 훅이 공식 제공된다
- `sessionStart` — "Inject context at session start"
- `postToolUse` → 출력 필드 `additional_context`(대화에 컨텍스트 주입), `updated_mcp_tool_output`(모델이 보는 tool output 교체)
- `preToolUse` → `updated_input`(도구 입력 변조)
- `subagentStart`/`subagentStop` — subagent별 `agent_transcript_path`, `modified_files`, `tool_call_count`
- 공통 입력 필드 **`transcript_path`** — "Path to the main conversation transcript file"

즉 `updated_input`/`updated_mcp_tool_output`/`additional_context` + `transcript_path`의 조합은 **Cursor에서 컨텍스트 조각을 교체하고 결과를 관측하는 counterfactual 개입 지점이 이미 공식 API로 열려 있다**는 뜻이다.

**(2) Claude Code 훅 호환** — https://cursor.com/docs/reference/third-party-hooks
Cursor가 `.claude/settings.json`의 Claude Code 훅을 그대로 로드하고 이름을 매핑한다: `PreToolUse→preToolUse`, `UserPromptSubmit→beforeSubmitPrompt`, `PreCompact→preCompact`, `SessionStart/SessionEnd`, `Stop`, `SubagentStop`. 응답도 Claude의 nested `hookSpecificOutput`과 flat 형식 모두 수용. **사실상 Claude Code 훅 스키마가 cross-harness 캡처 표준이 되어 있다**(미지원: `Notification`, `PermissionRequest`, tool `Glob`/`WebFetch`/`WebSearch`).

**(3) 한계 — Enterprise OpenTelemetry Export** — https://cursor.com/docs/enterprise/opentelemetry-export
서버측에서 OTLP/HTTP protobuf로 metrics(`cursor.token.usage`, `cursor.tool.calls`, `cursor.cost.usage`)와 logs(`cursor.api.request`, `cursor.skill.activated`, `cursor.hook.execution_complete`, …)를 내보낸다. 그러나 Limitations에 명시: **"No prompt content, no traces, and no historical backfill."** 또한 `cursor.tool.calls`는 metric-only로 conversation id가 없어 "Per-session tool attribution is not on the wire yet", subagent는 "Parent rollup is not exported yet". Enterprise 플랜 한정.

**결론**: Cursor의 컨텍스트 조립을 제3자가 관측하려면 **서버측 OTel이 아니라 클라이언트측 hooks + transcript 파일**이 유일한 경로다. 원문 접근은 로컬에서만 가능하므로 privacy-preserving 설계와 오히려 부합한다.

## §4 호환성 매트릭스

지원 = 공식 문서/README가 그 하네스를 명시. `~` = 부분/조건부. `?` = 미확인.

| tool | URL | license | source_type | Claude Code | Cursor | OpenCode | Pi | Codex | context lineage | counterfactual replay | privacy-preserving | evidence |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Microsoft Orchard | github.com/microsoft/Orchard | (미확인) | oss-code | ✅ | ❌ | ✅ | ✅ | ✅ | ❌ | ~ (branching은 roadmap) | ✅ (self-host k8s) | src-005-orchard-readme.md; landscape §4.9 |
| ContextSniper | github.com/Calluking/ContextSniper | (미확인) | oss-code(paper) | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ (로컬 중간계층) | explainer-007-contextsniper.ko.md |
| Agent Skills 표준 | https://agentskills.io/ | open standard | spec | ✅ | ✅ | ✅ | ✅ | ✅ | ~ (skill 노드만) | ❌ | n/a | agentskills.io clients 배열 (§3.2 표의 5개 URL) |
| MCP | modelcontextprotocol.io | open standard | spec | ✅ | ✅ | ✅ | ~ (핵심 아님) | ✅ | ~ (도구 경계만) | ❌ | n/a | explainer-001/002; https://cursor.com/docs/mcp |
| Proxy observability (Langfuse/Phoenix/LangSmith/Braintrust/Helicone) | landscape §10 URL 백업 | Apache/MIT/상용 | oss+commercial | ~ (proxy) | ~ (proxy) | ~ (proxy) | ~ (proxy) | ~ (proxy) | ❌ (payload까지만) | ~ (span 단위) | ❌ (원문 SaaS 복제) | landscape §4.6; synthesis.md 공백(4) |
| **Axon** | https://github.com/danieltamas/axon | MIT | oss-code | ✅ | ❌ | ✅ | ❌ | ✅ | ❌ | ❌ | ✅ (loopback-only, zero egress) | axon README "Cross-harness ingest … Claude Code, Codex, OpenCode"; "100% local. No server." |
| **ECC** | https://github.com/affaan-m/ECC | MIT | oss-code | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ❌ | ? | 저장소 description: "for Claude Code, Codex, Opencode, Cursor and beyond" |
| **Cursor Hooks (+CC 호환)** | https://cursor.com/docs/hooks | 폐쇄(문서 공개) | vendor-spec | ✅ (스키마 원본) | ✅ | ❌ | ❌ | ❌ | ~ (`preCompact`/`beforeSubmitPrompt`/`transcript_path`) | ~ (`updated_input`/`additional_context`로 개입 가능) | ✅ (로컬 프로세스) | third-party-hooks 매핑 표 |
| Cursor Enterprise OTel Export | https://cursor.com/docs/enterprise/opentelemetry-export | 폐쇄(Enterprise) | vendor-doc | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ ("No prompt content, no traces") | ❌ | ❌ (서버측 egress) | 동 문서 Limitations |
| delta-mfp | https://github.com/DaoyuanLi2816/delta-mfp-local-agents | ? | oss-code(paper) | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ (local LLM) | 저장소 description (FAGEN @ ICML 2026) |
| causal-agent-replay | https://github.com/jaineet17/causal-agent-replay | ? | oss-code | ❌ | ❌ | ❌ | ❌ | ❌ | ~ (step 인과만) | ✅ | ? | 저장소 description |
| agent-otel | https://github.com/mirkokiefer/agent-otel | ? | oss-code | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ (provider SDK 레벨) | ✅ | ✅ (reversible PII) | 저장소 description |
| dsh-maze / dsh-plugin | https://github.com/lamost423/dsh-maze · https://github.com/loongsuite/dsh-plugin | MIT / Apache-2.0 | oss-code | ❌ | ❌ | ❌ | ❌ | ❌ | ~ (DSH 전용 data track) | ~ (multi-session 비교) | ✅ / ❌(OTLP 외부) | 각 저장소 description |

## §5 FlowProbe 포지셔닝 — 비어 있는 셀

1. **5/5 하네스 전부를 한 스키마로 다루는 도구는 0건.** 최대치는 Orchard 4/5(Cursor 없음)와 ECC 4/5(Pi 없음). **Cursor를 포함한 cross-harness는 완전 공백**이고, §3.4에 따라 Cursor는 hooks로 접근 가능하므로 이 공백은 기술적으로 닫을 수 있다.
2. **context composition lineage 셀은 전 항목 ❌ 또는 `~`.** "왜 이 조각이 들어갔/빠졌는가"를 하네스 공통 IR로 기록하는 구현체는 여전히 존재하지 않는다(landscape §4.6의 결론이 4일 뒤에도 유지됨).
3. **cross-harness × replay 교집합 0건.** replay 보유 3건은 전부 단일 환경(local agent, provider SDK, step 단위)이고, cross-harness 보유 3건(Orchard/Axon/ECC)은 전부 replay가 없다.
4. **privacy-preserving + cross-harness는 Axon이 이미 점유했다.** "로컬 SQLite·zero egress·loopback-only"는 FlowProbe의 차별점 후보였으나 선점됐다. 다만 Axon이 저장하는 것은 비용/토큰/귀속뿐이다.

즉 남은 무주공산은 정확히 한 칸: **`cross-harness(5/5, Cursor 포함)` × `context-segment lineage` × `segment 단위 counterfactual replay`**.

## §6 권고 — 좁혀라 (kill 아님)

**결론: 범위를 좁힌 채 계속(narrow & keep).**

1. **capture 계층은 만들지 말고 표준을 채택한다.** Claude Code 훅 스키마가 이미 Cursor에 이식됐고(§3.4-2), Axon이 CC/Codex/OpenCode 로그 파서를 MIT로 공개했다. FlowProbe는 (a) Claude Code 훅 스키마를 캡처 규격으로 채택하고, (b) Axon에 Cursor/Pi 파서를 기여하거나 그 정규화 이벤트를 입력으로 받는다. 자체 로그 파서 재구현은 순손실이다.
2. **차별화는 IR + 개입 두 곳에만 집중한다.**
   - lineage IR: `source × provenance × sensitivity × transform × budget × cache × effect` (landscape §6 P0 필드셋)을 훅 이벤트(`beforeSubmitPrompt`/`preCompact`/`postToolUse`/`subagentStop`)와 transcript diff로 채운다.
   - segment 단위 replay: Cursor는 `updated_input`/`additional_context`/`updated_mcp_tool_output`, Claude Code는 동일 훅, OpenCode/Pi는 OSS 훅/확장으로 **같은 개입 연산자**를 구현한다. 이것이 Orchard(컨테이너 단위)·causal-agent-replay(step 단위)와 다른 유일한 granularity다.
3. **버려야 할 범위**: 자체 대시보드/UI(Axon·Langfuse와 중복), 비용·토큰 집계(Axon 선점), 범용 harness runtime(Microsoft/AWS 직접 경쟁, landscape §9), skill 포맷 제안(agentskills.io가 5/5 통일).
4. **남는 UVP 한 문장**: "Cursor를 포함한 5개 하네스에서, 컨텍스트 조각 하나를 빼거나 바꿨을 때 업무 성공률이 어떻게 변하는지를 원문을 밖으로 보내지 않고 같은 스키마로 비교하는 계층."
5. **중단 기준**: Axon이 Cursor 파서 + segment lineage를 로드맵에 넣거나, Orchard branching GA에 컨텍스트 조각 단위 fork가 포함되면 이 UVP는 소멸한다. 두 저장소를 분기별로 재확인해야 한다.

## §7 신뢰도

**confirmed (1차 문서 직접 확인)**
- Agent Skills 5/5 채택 — agentskills.io clients 배열 + 5개 구현 문서 URL.
- Cursor hooks의 `preCompact`/`beforeSubmitPrompt`/`transcript_path`/`updated_input`/`additional_context` 존재, Claude Code 훅 매핑 표.
- Cursor OTel Export의 "No prompt content, no traces" 한계, `cursor.skill.activated` 존재.
- Axon의 3-harness 수집 범위·MIT·zero-egress·lineage/replay 부재(README 자체 비교표).
- smoltrace 부재(GitHub 전역 검색 1건, HF 조직 저장소 없음).
- Orchard·ContextSniper·MCP 셀 — 기존 리서치 파일 인용.

**uncertain (근거 있으나 검증 부족)**
- ECC의 Cursor/Codex/OpenCode 지원 — description 주장만 확인, 코드/문서 미검증. star 243,605는 이 환경의 GitHub 지표이며 실사용 증거로 취급하지 않는다.
- Proxy observability 5종의 "cross-harness `~`" 셀 — 프록시로 LLM 호출은 가로챌 수 있다는 일반 원리에 기반한 추론이고, 각 벤더가 CC/Cursor를 공식 지원한다고 명시한 문서는 이번에 확인하지 않았다.
- delta-mfp / causal-agent-replay / agent-otel의 license·성숙도 — 검색 결과 메타데이터만.
- `bench-my-harness`의 실제 하네스 목록.

**unknown (확인 실패, 후속 필요)**
- `earendil-works/pi` ↔ `badlogic/pi-mono`의 관계(리네임/포크/별개).
- AgentOps deprecation 여부.
- Maxim experiments, Traceloop Metronome, Confident AI DeepEval의 개별 replay granularity — 이번 라운드 미조회.
- Orchard의 license 필드, ContextSniper의 license.
- Codex/OpenCode/Pi가 Claude Code 훅 스키마를 수용하는지(Cursor만 확인됨) — FlowProbe 설계의 핵심 전제이므로 **다음 라운드 최우선**.
