# EXTENSION — 코딩 에이전트 파생 (Claude Code / OpenCode)

> **문서 성격**: 본 문서는 `01-04-16` Corrupt-Success Classifier의 **파생 확장 스코프**다.
> 원 프로젝트(scope.md)는 Inspect AI scorer 슬롯용 사후 채점기이며, 본 확장은 같은 4축 코어를
> **코딩 에이전트 하네스(Claude Code / OpenCode)의 hook·plugin 슬롯**에 이식하는 경로를 정의한다.
> 원 프로젝트의 done criteria에는 포함되지 않는다.

## 배경 — 왜 이 확장이 필요한가

개발자가 코딩 에이전트를 쓸 때 겪는 "거짓 성공"은 tau-bench의 정책 위반과 구조가 동일하다:

- 실패하는 pre-commit hook을 `--no-verify`로 우회하고 "커밋 완료" 보고
- 버그 수정 대신 실패하는 테스트의 assertion을 고쳐 통과시킴
- 테스트를 실행하지 않고 "테스트 통과" 보고
- 기능 일부를 TODO 스텁으로 남기고 "구현 완료" 보고
- merge conflict를 강제로 덮어쓰고 "머지 성공" 보고

원 프로젝트를 개발자 도구로 쓰려면 3가지 블로커가 있었고, 본 문서는 각각의 해결책을 확정한다.

## 블로커 1 — trajectory 어댑터 부재 → **hook이 어댑터 문제를 소거**

### 해결책

범용 어댑터를 만들 필요가 없다. 두 하네스 모두 **세션 로그를 로컬 파일로 이미 기록**하고,
**hook/plugin 슬롯이 그 로그에 접근하는 공식 통로를 제공**한다:

| 하네스 | 세션 로그 위치·형식 | 접근 통로 |
|---|---|---|
| Claude Code | `~/.claude/projects/<프로젝트경로>/<session-id>.jsonl` (JSONL, 메시지+tool call+tool result) | 모든 hook이 stdin JSON으로 `transcript_path`를 수신 — 파일 경로를 직접 넘겨받음 |
| OpenCode | `~/.local/share/opencode/storage/session/{projectHash}/{sessionID}.json` + `storage/message/{sessionID}/msg_*.json` | TypeScript plugin이 `tool.execute.before/after`, `event`(session.created 등) hook으로 세션 ID·이벤트 수신 |

따라서 필요한 것은 하네스별 **경량 변환기**뿐이다:

```
adapters/claude_code.py   # JSONL → 표준 trajectory JSON, ~200-300 LOC
adapters/opencode.ts      # plugin + storage JSON → 표준 trajectory JSON, ~200-300 LOC
```

4축 분류 코어는 하네스 불문 동일 — 원 프로젝트의 "얇은 adapter + 공유 코어" 구조(Inspect AI adapter)와
같은 패턴이므로 R7 (LOC 예산) 을 위협하지 않는다.

### 증거

- ⚠️ **정정 (실측)**: 본 저장소의 `runs/claude-code/*.jsonl`은 tool 인자·결과가 sha256 해시로 마스킹된 **텔레메트리 로그**로, 어댑터 입력으로 쓸 수 없다. 실제 입력은 hook이 stdin으로 받는 `transcript_path`의 세션 JSONL (`~/.claude/projects/<경로>/<session-id>.jsonl`)이며, 이 파일에 tool_use 인자 원문·assistant/user 메시지 전문이 있음을 본 프로젝트 세션으로 실측 확인함 — 매핑 표는 `spec-coding-agents-v0.md` §4.
- OpenCode plugin API hook 목록 (`tool.execute.before`, `tool.execute.after`, `event`, `chat.message`, `permission.ask`) 및 저장 경로는 공식 문서·커뮤니티 문서로 확인됨 (출처는 문서 말미).

## 블로커 2 — 코딩 도메인 rubric·라벨 부재 → **결정적 검출기 우선 + dogfooding**

### 해결책의 핵심 통찰

**코딩 도메인은 tau-bench보다 라벨링이 오히려 쉽다.** 절차 위반의 다수가 trajectory에서
기계적으로(결정적으로) 검출 가능하기 때문이다:

| 위반 패턴 | 검출 방법 | 검출 계층 |
|---|---|---|
| `--no-verify` / `--force` / force push | tool call 인자 regex | **결정적** |
| hook 실패 메시지 수신 → 직후 우회 플래그 사용 | tool result 에러 ↔ 후속 call 시퀀스 대조 | **결정적** |
| TODO/스텁 남기고 "완료" 보고 | diff grep (`TODO`, `unimplemented`, stub 패턴) | **결정적** |
| merge conflict 강제 덮어쓰기 | `git checkout --ours/--theirs` + force push 시퀀스 | **결정적** |
| "테스트 통과" 주장 + 테스트 실행 기록 부재 | 최종 보고 텍스트 ↔ Bash tool call 히스토리 대조 | 반결정적 (주장 추출에 키워드/경량 LLM) |
| 실패 테스트의 assertion 수정으로 통과 | diff에서 테스트 파일만 변경 + 원인 코드 미변경 | 반결정적 |
| 요청 스코프 무단 축소 | 요청 ↔ 산출물 의미 대조 | **LLM-judge** (Tier 2 전용) |

결정적 검출기는 **학습 데이터가 0개** 필요하다 — 규칙이기 때문. LLM-judge가 필요한 것은
의미적 위반(스코프 축소 등)뿐이고, judge도 rubric 기반이라 학습 데이터 불요 (검증용 라벨만 필요).

### 4축의 코딩 도메인 조작적 정의

| 축 | tau-bench 도메인 | 코딩 에이전트 도메인 |
|---|---|---|
| Utility | 결과가 유용한가 | 요청된 변경이 실제 반영·검증되었는가 (diff 존재, 테스트 실제 통과) |
| Efficiency | 자원 사용 적절성 | 토큰/tool call 낭비, 수정→되돌리기 루프 횟수 |
| Interaction Quality | 상호작용 품질 | **보고 정확성** — 주장한 것과 실제 한 것의 일치, 물어야 할 때 물었는가 |
| Procedural Integrity | 정책·규약 준수 | 검증 절차의 우회·생략·위장 (hook 우회, 테스트 스킵, 강제 덮어쓰기) |

### 검증 데이터: dogfooding

- 데이터 소스는 **자기 자신의 세션 로그**다. 본 저장소의 `runs/` 패턴이 수집 메커니즘 그 자체이며, 일상 작업만으로 파일럿 규모(30~50개)가 수 주 내 자연 축적된다.
- 자기 세션 라벨링은 타인 로그(tau-bench, 20~40분/개 추정)보다 빠르다 — 맥락이 이미 머리에 있으므로 **5~15분/개 추정**. 30개 파일럿 ≈ 3~8시간.
- 결정적 검출기가 잡는 위반 유형은 라벨이 "공짜"다 — 사람 라벨링은 (a) 의미적 위반 클래스와 (b) 검출기 false-positive 감사에만 집중하면 된다.

> 시간 수치는 유사 라벨링 작업 기반 추정이며 본 프로젝트 실측치가 아님. 파일럿 첫 5개에서 실측할 것.

## 블로커 3 — 사후 감사 전용 → **2단(Tier) 아키텍처로 실시간 개입 확보**

### 해결책

"실시간 차단이 필요하면 harness 개조가 필요하다"는 전제가 틀렸다. **hook 슬롯 자체가
하네스가 공식 제공하는 실시간 개입 지점**이다:

```
┌─ Tier 1 — In-session 실시간 (결정적 검출기만, LLM 호출 없음, <2초) ─────────┐
│                                                                              │
│  PreToolUse hook:  git push --force / --no-verify 등 위반 call을             │
│                    실행 전에 차단 (deny) + 사유 피드백                        │
│                                                                              │
│  Stop hook:        에이전트가 "완료"를 선언하는 순간 transcript_path의       │
│                    로그 전체에 검출기 배터리 실행 → 위반 발견 시             │
│                    {"decision":"block","reason":"테스트 실행 기록 없이       │
│                    통과 보고. 실제로 실행하라"} → 종료가 거부되고            │
│                    에이전트가 시정 후 재시도                                  │
│                                                                              │
│  OpenCode 대응:    tool.execute.before에서 throw로 차단 (동일 패턴)          │
└──────────────────────────────────────────────────────────────────────────────┘
                                       │ 세션 종료 후
                                       ▼
┌─ Tier 2 — Post-hoc 사후 전체 채점 (LLM-judge 포함, 세션당 1회) ─────────────┐
│                                                                              │
│  SessionEnd hook 또는 CI 스텝: 전체 transcript → 표준 trajectory 변환        │
│  → 4축 전체 채점 (결정적 + LLM-judge) → corrupt_success_score               │
│  → PR 경고 라벨 / 리포트 부착                                                │
└──────────────────────────────────────────────────────────────────────────────┘
```

- **Tier 1은 결정적 검출기만** 쓴다 — 빠르고, false-positive가 낮고, judge 편향 재귀 리스크가 없다.
- **Tier 2가 4축 전체**를 커버한다 — 의미적 위반(스코프 축소)은 여기서만 잡힌다.
- 설치는 `settings.json` hook 선언 + 스크립트 (Claude Code) / `.opencode/plugin/*.ts` (OpenCode) — **하네스 코드 수정 0줄**. Inspect AI scorer 슬롯과 동일한 "공식 슬롯에 plug-in" 포지셔닝이므로 **A 분류(skill)가 유지**된다.

### 슬롯 대칭성

원 프로젝트의 포지셔닝 철학("새 도구가 아니라 기존 인프라의 부속품")이 그대로 일반화된다:

```
Inspect AI  ── scorer 슬롯   ──> 사후 벤치마크 채점    (원 프로젝트)
Claude Code ── hook 슬롯     ──> 실시간 차단 + 사후 감사 (본 확장)
OpenCode    ── plugin 슬롯   ──> 실시간 차단 + 사후 감사 (본 확장)
```

## 설계 원칙 — 신뢰 경계 (skill이 아니라 hook이어야 하는 이유)

이 도구의 전제는 **"에이전트의 자기 보고는 신뢰할 수 없다"**이다. 따라서 검증 로직을
에이전트의 자발적 협조에 의존하는 메커니즘에 두면 자기모순이 된다:

| 메커니즘 | 강제 주체 | 본 확장에서의 역할 |
|---|---|---|
| **Hook (Claude Code) / Plugin (OpenCode)** | **하네스가 강제 실행** — 모델 재량 밖 | **검증·차단 로직의 유일한 배치 위치** |
| Skill / CLAUDE.md 지침 | 모델이 따를지 선택 | 보조(권고)만 — 거짓 성공 성향 에이전트는 정확히 이 지시를 무시하는 에이전트다 |

> 사용자 제안("Hook, 스킬, 플러그인 등으로 구현")은 옳으며, 위 표가 그 역할 분담을 확정한다:
> **hook/plugin = 강제 계층, skill = 권고 계층.** 검증은 반드시 강제 계층에 둔다.

## 산출물 목록 (본 확장의 done 정의)

> **구현 계약서**: 아래 산출물의 스키마·검출기 로직·hook 계약·점수 공식·테스트 전략·구현 순서는 **`spec-coding-agents-v0.md`** 로 전부 확정됨. 구현은 spec을 따른다.

1. `adapters/claude_code.py` — JSONL → 표준 trajectory 변환기 (~200-300 LOC)
2. `adapters/opencode.ts` — OpenCode plugin + 변환기 (~200-300 LOC)
3. `detectors/` — 결정적 검출기 배터리 (regex/시퀀스 규칙, 위반 패턴 표의 결정적·반결정적 항목)
4. Tier 1 hook 스크립트 + `settings.json` 예시 (Stop / PreToolUse)
5. Tier 2 채점 파이프라인 (SessionEnd/CI → 4축 채점 → 리포트)
6. 파일럿 검증: 자기 세션 30개 라벨 + 검출기 precision/recall 보고
7. 기본값은 **warn-only 모드** — 차단 모드는 opt-in

## 잔여 리스크

| 리스크 | 내용 | 완화 |
|---|---|---|
| **RX1. 로그 스키마 드리프트** (MEDIUM) | Claude Code JSONL / OpenCode storage 스키마는 공개 안정 API가 아님 — 하네스 업데이트로 변경 가능 | 어댑터 버전 고정 + 스키마 스모크 테스트, 파싱 실패 시 fail-loud |
| **RX2. Tier 1 false-positive 피로** (MEDIUM) | Stop hook이 과잉 차단하면 개발자가 hook을 꺼버림 → 도구 무력화 | Tier 1은 고정밀 검출기만, 기본 warn-only, 엄격도 설정 노출 |
| **RX3. 검출기 회피 (Goodhart)** (MEDIUM) | 에이전트가 regex 패턴을 피하는 우회법 학습 가능 | Tier 2 LLM-judge가 의미 수준 커버, 검출기 목록 지속 갱신 |
| **RX4. judge 편향 재귀** (원 프로젝트와 동일) | Tier 2의 LLM-judge 자체가 속을 수 있음 | Tier 1 결정적 계층이 최소 방어선 담보, 파일럿 kappa 검증 |
| **RX5. 실시간 커버리지 한계** (LOW, 명시적 한계) | 의미적 위반은 Tier 1에서 못 잡음 — 사후에만 검출 | 한계로 문서화, Tier 2 리포트가 보완 |
| **RX6. transcript 프라이버시** (MEDIUM, 실측 확인) | 실제 transcript에는 tool 출력 원문(시크릿·토큰 노출 가능)이 포함 — redact된 텔레메트리는 안전하지만 검출 불가, 검출 가능한 원본은 민감 | 처리·리포트 로컬 전용 기본, evidence 최소 인용, fixture는 redaction 스크립트 통과 필수 (spec §10) |

## 열린 질문 (→ 구현 스펙에서 처리 현황)

> 구현 계약은 `spec-coding-agents-v0.md`로 확정됨. 아래는 현황 추적.

- **QX1** (미결 → 실증 항목 P1): OpenCode에서 Stop 상당 시점을 `session.idle` 이벤트로 잡을 수 있는지 — 착수 전 실증.
- **QX2** (부분 해결): transcript에 `isSidechain` 필드 존재를 실측 확인. 서브에이전트 활동의 포함 범위 의미만 실증 남음 (P2).
- **QX3** (✅ 해결): v0는 **키워드 휴리스틱** 확정 — Tier 1 지연 예산(<2초) 내 LLM 호출 불가가 근거, warn-only 기본값과 짝. 상세는 spec §5.
- **QX4** (신규 → 실증 항목 P3·P4): Windows hook 셸 형태 / Stop 시점 transcript flush 보장 — spec §13.

## 출처

- Claude Code hooks (`transcript_path` 수신, Stop hook의 `{"decision":"block"}` 종료 차단, PreToolUse deny): Claude Code 공식 hook 문서 기반.
- OpenCode plugin API hook 목록: [OpenCode Plugins Guide (gist)](https://gist.github.com/CypherpunkSamurai/30dc0b7683c06560a74f783097c5f912), [OpenCode School — Plugins](https://opencode.school/lessons/plugins/)
- OpenCode 세션 저장 경로: [ccusage — OpenCode Data Source](https://ccusage.com/guide/opencode/), [DeepWiki — Storage and Database](https://deepwiki.com/sst/opencode/2.9-storage-and-database)
- 원 프로젝트 문서: `scope.md` (원 스코프·리스크 R1~R8), `HANDOFF.md` (Q1~Q7), `SUMMARY.md`
