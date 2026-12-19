# 01-harness-implementations — notes

## 3 core findings

### Finding 1 — 모든 현대 하네스는 동일한 6개 컨텍스트 합성 레이어의 부분집합으로 설명된다

`code.claude.com/docs/en/best-practices`(2026), OpenHands SDK arch overview(2025), Cursor changelog(2026-08-19), Manus Context Engineering(2025-07-18)을 가로지르면, 모든 비교 가능한 2025-2026 하네스에서 다음 여섯 메커니즘이 직교로 등장한다. (a) **영속 시스템 프롬프트 레이어** — Claude Code의 `CLAUDE.md`(@import 지원), OpenHands의 `Skill`(트리거 기반 활성화), Cursor의 Custom Mode(always-on skill), Goose의 `.goosehints`/`CLAUDE.md`/`AGENTS.md` 다중 인식, ChatDev 2.0의 YAML context flow, Manus의 외부화된 파일 시스템. (b) **요청 시 로드되는 컨텍스트** — Claude Code Skills(.claude/skills/), OpenHands public skills marketplace, Aider의 `/read-only`로 명시된 읽기전용 파일, Tabby의 `@-mention` 파일. (c) **서브에이전트 / 격리 컨텍스트 윈도우** — Claude Code의 `.claude/agents/`, Cursor의 "subagents on their own machines", Manus Wide Research의 fresh empty context per sub-agent, Hermes Agent의 "RPC into Python → zero-context-cost turns". (d) **도구 명세** — MCP 통합이 거의 모든 하네스에서 표준; 도구 명세는 일반적으로 시스템 프롬프트 근처에 위치하며 캐시 경계를 만듦. (e) **결정적 후크/게이트** — Claude Code의 `.claude/settings.json` 후크, OpenHands의 `Security` 컴포넌트, Cline SDK의 `@cline/shared` hooks. (f) **자동 압축** — Claude Code의 auto-compaction(`/compact`), Aider의 trajectory cache keepalive, OpenHands의 `Condenser` 모듈, Cognition의 fine-tuned compression model. 이 6축은 본 프로젝트가 어떤 하네스를 보더라도 동일한 분석 언어로 풀 수 있음을 보장한다.

### Finding 2 — KV-cache 경계가 모든 하네스의 진짜 최적화 표적이다 (단일 가장 중요한 메트릭)

Manus의 Yichao Ji는 "**the KV-cache hit rate is the single most important metric for a production-stage AI agent**"라고 명시했다. 두 가지 정량 근거: (1) Manus의 input/output 토큰 비율은 약 100:1 — 즉 prefilling 비용이 지배적; (2) Claude Sonnet 기준 캐시 입력은 $0.30/MTok, 비캐시는 $3/MTok — 10x 비용 차이. 이로부터 도출되는 모든 하네스의 공통 패턴: (a) **append-only 컨텍스트** (이전 메시지 수정/삭제 금지) — Aider caching 문서가 가장 명시적으로 이를 드러냄("The system prompt, Read only files, The repository map, The editable files"가 캐시 영역; 새로 추가된 메시지/도구 결과는 비캐시); (b) **프롬프트 prefix의 안정성** — Manus가 명시적으로 "단 한 토큰의 차이도 캐시를 무효화"한다고 경고; 따라서 timestamp, 결정적이지 않은 JSON 키 순서, prefix 수정은 모두 금지; (c) **도구 정의는 prefix 근처에 고정** — Cursor welcome 페이지가 모델별로 다른 캐시 정책을 보임(예: Claude 4.5 Haiku "Cache: writes 1.25x, reads 0.1x"), 그래서 harness가 도구 set을 자주 바꾸면 캐시 적중률이 붕괴됨; (d) **도구 추가/제거 대신 logit masking** — Manus가 동적 tool loading을 거부한 이유. 본 프로젝트의 측정 대상은 이 네 가지 하위 변수가 된다. SWE-agent의 "Agent-Computer Interfaces Enable Automated Software Engineering"(NeurIPS 2024)은 ACI 디자인이 모델 선택보다 더 큰 영향을 준다는 양적 결과를 보여주며 — ACI는 곧 캐시 경계 + 도구 명세 + 옵저베이션 처리다. 이 발견은 축 05(prompt-caching)와 가장 강하게 결합한다.

### Finding 3 — 다중 에이전트 vs 단일 에이전트 디자인 논쟁은 컨텍스트 합성의 핵심 문제로 환원된다

Cursor의 "agent swarms"(2026-07-20)와 Cognition의 "Don't Build Multi-Agents"(2025-06-12)는 정확히 같은 문제 — *서브에이전트가 부모 컨텍스트에 어떻게 합쳐지는가* — 에 대해 정반대 결론을 내린다. Cursor의 입장: 트리 분해 + 각 워커 fresh context + planner는 low-level detail을 보지 않음 → 컨텍스트 효율로 확장성 확보. SQLite-from-scratch 실험에서 Opus 4.8(설계)+Composer 2.5(실행) 하이브리드가 GPT-5.5 단독 대비 1/8 비용, 64,305 LOC vs 9,908 LOC. Cognition의 반대 입장: 두 원칙 — "Share full agent traces" + "Actions carry implicit decisions" → 다중 에이전트는 결정을 흩뜨리고 컨텍스트 공유가 불완전해 신뢰성을 잃음; 대신 전용 압축 모델을 단일 스레드 linear agent에 붙여 권장. Claude Code의 실제 선택은 중간: 병렬 서브에이전트 실행을 거부하고, 각 서브에이전트는 (a) 자신의 분리된 컨텍스트와 (b) 질문에 답하기 위한 조사만 함, 코드 작성은 안 함. Hermes Agent의 "zero-context-cost turns via RPC"는 더 급진적 — 다중 스텝 도구 호출을 Python 스크립트로 컴파일하여 단일 tool result로 반환. Manus Wide Research는 sub-agent 간 통신을 명시적으로 차단("the sub-agents do not communicate with each other, all coordination flows through the main controller")해 Cognition 우려을 우회. 본 프로젝트는 이 4가지 위치를 동일 작업 위에서 비교 가능하도록 표현할 수 있어야 한다.

---

## Verifiable facts vs Unverified claims

### Verifiable (인용/URL 근거)

- Claude Code의 6-레이어 컨텍스트 구조(`CLAUDE.md` + Skills + Subagents + Hooks + Auto-compaction + MCP)는 공식 docs에 명시 — `code.claude.com/docs/en/best-practices` (#2).
- Aider의 cacheable 영역 정의(시스템 프롬프트 / `--read` 파일 / repo map / 편집 파일)와 `--cache-keepalive-pings`는 `aider.chat/docs/usage/caching.html` (#10)에 명시.
- Aider repo map 알고리즘은 graph ranking + `--map-tokens` 기본 1k — `aider.chat/docs/repomap.html` (#9)에 명시.
- OpenHands SDK의 4-패키지 분해 + Skill/Condenser/Events/Security 9개 컴포넌트 정의 — `docs.openhands.dev/sdk/arch/overview` (#4)에 명시.
- Cursor의 subagent VM 격리 + Custom Modes(always-on skills)는 2026-08-19 changelog (#24)에 명시.
- Cursor의 "Agent swarms" 수치(64,305 LOC vs 9,908 LOC; $10,565 vs $1,339) — Cursor blog (#25)에 명시.
- Cognition의 "Don't Build Multi-Agents" 두 원칙 + Claude Code 서브에이전트 관찰 — `cognition.ai/blog/dont-build-multi-agents` (#26)에 인용.
- Manus의 6원칙 + 100:1 input/output 비율 + Sonnet 10x 캐시 가격 — `manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus` (#28)에 명시.
- Manus Wide Research의 fresh-context-per-sub-agent + sub-agent 간 통신 차단 — `manus.im/blog/manus-wide-research-solve-context-problem` (#29)에 명시.
- SWE-agent의 "Agent-Computer Interfaces Enable Automated Software Engineering" 제목 — NeurIPS 2024 + README (#21)에 명시.
- Open Interpreter의 harness 에뮬레이션 리스트(10개) — README (#14)에 명시.

### Unverified (해석/추정/외부 관찰)

- **Devin 내부 아키텍처** — Cognition 블로그 일부는 추론 가능하나, Devin의 실제 컨텍스트 합성/캐시 정책은 공개되지 않음.
- **Cursor/Windsurf의 Cascade 내부 알고리즘** — Windsurf가 Cognition에 인수된 후 Cascade 상세 문서가 Devin docs에 통합됨; 분리된 Cascade architecture는 더 이상 공개되지 않음. 일부 추론은 블로그/changelog에서 가능.
- **Manus의 정확한 모델 라우팅/캐시 정책** — 블로그는 원칙을 설명하지만 정확한 캐시 prefix 정의는 미공개.
- **Trae** — ByteDance의 IDE. 공개 아키텍처 문서 없음. 사용자 후기로만 추론 가능 → 본 보고서에서 제외.
- **AutoCodeRover의 정확한 PSA 검색 알고리즘** — README는 AST 기반이라고 하지만 정확한 토큰 예산/캐시 동작은 미공개.
- **Hermes Agent의 FTS5 인덱싱 정확도** — README는 "LLM summarization"을 언급하지만 정확한 컨텍스트 합성 단계는 미공개.
- **MetaGPT MacNet의 "1000+ 에이전트" 주장의 일반화 가능성** — 단일 실험 결과이며 다른 task에서 재현 가능한지 미확인.
- **OpenHands SDK의 정확한 Skill 트리거 메커니즘** — "trigger-based activation"이라고만 되어 있고 트리거가 keyword-match인지 embedding similarity인지 미공개.
- **Cursor Router의 라우팅 기준** — blog #23 옆의 "How Cursor Router chooses" 글은 별도 글(미수집).
- **`{all_urls_collected}`** — 본 보고서 작성 시점(2026-08-25) 기준 모든 URL이 유효했으나, 일부 vendor docs는 자주 변경됨. 향후 raw/ 재수집 필요 가능.

---

## What this axis gives our project — candidate measurement targets

본 축 01에서 본 프로젝트가 도출 가능한 측정 후보 (FlowProbe 등 observation 도구가 캡처해야 할 단위):

### Context composition measurement
- **System prompt length, breakdown by source** — `CLAUDE.md`/`Skills`/도구 정의/SOUL/persona 각각의 토큰 수와 비율. 모든 하네스에 공통.
- **System prompt prefix hash** — 동일성 체크; 변경 시 캐시 무효화.
- **Append-only invariant check** — 각 메시지의 role/content가 직전 메시지의 변형이 아닌지. Aider caching 문서가 명시한 invariant를 모든 하네스에 일반화.
- **Tool spec position in prompt** — 시스템 프롬프트 "근처"인지, 얼마나 떨어져 있는지. Manus 원칙 2("도구 정의는 prefix 근처")의 검증.
- **Tool spec volatility count per session** — MCP 서버 추가/제거, dynamic tool loading 발생 횟수.
- **Sub-agent invocation event** — `@general`, `--team`, subagent 호출 시점과 role.
- **Sub-agent result format** — tool result로 들어오는지, 별도 user 메시지로 합쳐지는지, 트레이스가 그대로 흐르는지.

### Cache boundary measurement (axis 05 cross-cut)
- **Stable prefix length** vs **volatile suffix length** per turn. 캐시 적중률은 stable / (stable + volatile)에 비례.
- **Timestamp / randomness detection in prefix** — Manus의 경고("단 한 토큰")를 정량화.
- **JSON serialization determinism check** — 키 순서가 stable 한지.
- **Cache-breakpoint positions** (provider가 지원할 때).
- **Sub-agent clean context detection** — 부모 컨텍스트의 잔존이 새 sub-agent context에 누출되는지.

### Cost-quality tradeoff measurement (axis 09 cross-cut)
- **Input / output token ratio per turn** — Manus의 100:1이 다른 하네스에서도 같은지.
- **Token spend per tool call**, per turn, per sub-agent.
- **Compaction trigger frequency** — auto-compaction이 평균 몇 turn마다 발화되는지.
- **"Fabrication threshold" detection** — context가 N% 찼을 때 답변 품질 메트릭(예: 같은 task의 정답률) 변화 곡선. Manus Wide Research 글에서 명시한 현상.
- **Tool result truncation rate** — 평균적으로 도구 결과의 몇 %가 잘려서 모델에 들어가는지.

### Architectural position measurement
- **Harness category per system**:
  - single-agent vs multi-agent
  - sub-agent 격리 수준 (logical / process / VM)
  - planner-worker 분리 vs architect-editor 분리
  - context window 단일 vs 트리
  - sub-agent 간 통신 허용/차단
- **Customization axes count** — plugins/skills/MCP/rules 등 직교 컨텍스트 입력의 수.

### Recitation / attention-manipulation measurement
- **Todo/state file write frequency** — Manus가 명시한 "recitation as attention bias" 패턴을 다른 하네스가 흉내 내는지.
- **Repetition / few-shot pattern density** — 최근 K개 메시지/액션의 평균 유사도. Manus의 "don't few-shot yourself into a rut" 원칙의 검증.

### Failure-trace measurement
- **Failed action retention** — 실패한 액션의 흔적이 N turn 후에 컨텍스트에서 사라지는지. Manus의 "Keep the Wrong Stuff In" 원칙 검증.

---

## cross_axis_links

### 축 02 (context-engineering) — 직접 연결

- **"Effective context engineering" 시리즈** — 본 축 01이 측정한 "어떻게 합성되는가"의 학술적 근거. 축 02의 Anthropic 글은 6-레이어 모델(축 01 Finding 1)의 학술적 근거가 됨.
- **Lost-in-the-middle, attention sink** — Manus "Manipulate Attention Through Recitation" (Finding 1, #28)이 axis 02의 lost-in-the-middle 발견을 실전에서 어떻게 다루는지 보여줌.
- **Cross-cut**: 토큰 한도 적정성, attention 패턴, truncation 결정.

### 축 05 (prompt-caching) — 가장 강하게 연결

- **Finding 2**가 직접 axis 05의 주제다. KV-cache 경계, 캐시 적중률 측정, prefix 안정성 모두 axis 05 측정 대상.
- Aider의 cacheable 영역 정의 (#10)는 axis 05의 reference architecture.
- Manus의 6 cache 원칙 (#28)은 axis 05의 명시적 인용.
- **Cross-cut**: stable prefix 길이, cache-breakpoint 위치, 캐시 워밍 메커니즘 측정.

### 축 06 (tool-and-subagent-loops) — 직접 연결

- **Finding 3** (다중 에이전트 논쟁)이 axis 06의 핵심 질문 — "도구 결과 / 서브에이전트 결과를 어디에 끼워 넣는가" — 의 직접 사례.
- Open Interpreter의 harness 에뮬레이션 (#14)이 axis 06의 비교 실험 도구.
- Claude Code subagents (#26, 인용)와 Hermes Agent의 zero-context-cost turns (#12)가 axis 06의 도구 명세 / 서브에이전트 합성 사례.
- **Cross-cut**: tool spec 위치, tool result role, sub-agent 격리 수준.

### 축 07 (memory-architectures) — 직접 연결

- **Finding 1의 (a) 영속 시스템 프롬프트 레이어** = axis 07의 단기/장기 메모리 경계.
- Manus의 "Use the File System as Context" (#28) — 외부화된 메모리 전략. Letta/MemGPT의 SSM 아이디어와 동일 계열.
- Hermes Agent의 Honcho dialectic user modeling + FTS5 + LLM summarization (#12) = axis 07의 retrieval-augmented memory.
- Claude Code의 `/rewind` + 체크포인트 (#2, 인용) = axis 07/12 session resumption.
- **Cross-cut**: 메모리 합성 위치 (system prompt vs file system vs external DB), retrieval 결과 포맷.

### 부가 연결

- **축 03 (observability)** — SWE-agent의 `trajectories/` 디렉토리 (#21), OpenHands의 event stream (#4)이 axis 03의 hook 포인트. counterfactual replay의 단위로 이벤트가 적합한지 검토 필요.
- **축 04 (compaction)** — Claude Code auto-compaction (#2), OpenHands Condenser (#4), Cognition의 fine-tuned compression model (#26) — 3가지 compaction 전략.
- **축 09 (cost-latency-optimization)** — input/output ratio 100:1 (#28), 10x 캐시 비용 격차 (#28), Cursor swarm의 비용 비교 (#25).
- **축 11 (skill-plugin-mcp)** — Claude Skills, Goose recipes, Roo Code custom modes, OpenHands skill marketplace — 모두 axis 11의 loadable extension 메커니즘 사례.
- **축 12 (session-state-management)** — Cursor subscriptions / /goal / /rewind (#24, #2), ChatDev incremental mode (#20) — session lifetime 동안 컨텍스트 재구성 패턴.

---

## 일자 및 메타

- 수집 일자: 2026-08-25
- 작성자: 축 01 서서브에이전트
- 1차 스카우트 기준 13개 필수 OSS + 5개 비공개 제품 → 실제로는 16개 OSS/제품 + 추가로 14개 vendor/blog/release 문서 = 총 29 entry.
- 라이선스 표기: BACKUP_CONVENTION에 따라 명시된 라이선스만 기록. 미확인 OSS는 `unknown`.
- webfetch 도구 사용: 모든 URL은 본 보고서 작성 시점에 유효했음. 단, 일부 vendor blog/Cognition/Cursor 페이지는 자주 변경됨.
- 본 노트는 surface-level 스카우트이며, 본문 코드 clone·정밀 분석은 BACKUP_CONVENTION에 따라 생략.