# DECISIONS_v1 — 코드 시작 직전 결정 8개

조사 결과(`round-1/` 산출물)와 부모 프로젝트 규약을 기반으로, 코드 작성 직전에 고정해야 할 결정 8개.

| # | 결정 | 권장안 | 출처 |
|---|---|---|---|
| D1 | 언어/스택 + 코드명 | Python 3.11+ (Hermes) + TS 5.x (Pi) + **FlowProbe** | 사용자 위임 |
| D2 | Mock LLM server 명세 | OpenAI-compatible HTTP, tiktoken, prefix-hash cache | pi-recon §4 / cache-miss-taxonomy §3 |
| D3 | Adapter 통합 패턴 | npm 패키지 (Pi) + sitecustomize.py (Hermes) | pi-recon §8 / hermes-recon §9 |
| D4 | 이벤트 저장 형식 | JSONL, jsonschema (Py) / ajv (TS) | manifest-schema-v1 §8 |
| D5 | 첫 task RW-1 source | SWE-bench Lite 1~2 instance | first-task-suite §2 |
| D6 | 테스트 프레임워크 | pytest (Py) + jest (TS) + sha256 snapshot | first-task-suite §5 |
| D7 | 환경변수 명명 | `FLOWPROBE_*` prefix | cache-miss-taxonomy §5 / pi-adapter-design §5 |
| D8 | Adapter 코드명 | FlowProbe (D1에 흡수) | D1 |

---

## D1 — 언어/스택 + Adapter 코드명

### 결정

- **Python 3.11+** — `flow_probe_hermes` 어댑터, mock server, eval runner, manifest writer
- **TypeScript 5.x / Node 22 LTS** — `flow-probe-pi` 어댑터, manifest type generator (`json-schema-to-typescript`)
- **Adapter 코드명: FlowProbe** (브리핑 가칭 `FlowProbe` 공식 승격)
- 패키지명: `flow-probe-pi` (npm), `flow_probe_hermes` (PyPI 내부)

### 근거

- Pi는 TypeScript — extension 시스템(`extensions/types.ts`)이 TS interface 기반. Subprocess bridge 시 read-only와 hook 직접 등록을 깨뜨림.
- Hermes는 Python — `invoke_hook` decorator와 observer 패턴이 Python native. subprocess IPC로 가면 monkey-patch 없이 등록 불가.
- Mock server / eval runner는 Python으로 단일화 — Pi도 HTTP로 mock 호출하므로 양쪽 공유.
- 14-event 형식이 이미 JSON Schema로 정의되어 있어 양 언어 adapter가 같은 schema를 검증 가능.

### 출처

- `round-1/02-pi-recon.md` — Pi hook 5개 모두 `.ts` 파일
- `round-1/03-hermes-recon.md` — Hermes hook 5개 모두 `.py` 파일
- `round-1/01-manifest-schema-v1.md` — schema는 JSON Schema (언어 비종속)

---

## D2 — Mock LLM server 명세

### 결정

- **프로토콜**: OpenAI-compatible HTTP (둘 다 vendor-agnostic하게 사용 가능)
  - `/v1/chat/completions` (Hermes 기본)
  - `/v1/responses` (Pi의 Responses API 경로)
  - `/v1/messages` (Anthropic 호환은 후속)
- **Endpoint base**: `http://127.0.0.1:${FLOWPROBE_MOCK_PORT:-9999}/v1`
- **Token counting**: `tiktoken` (cl100k_base 기본, o200k_base 옵션)
- **Latency 모델 (deterministic mode)**:
  - `prefill_ms = FLOWPROBE_MOCK_PREFILL_MS_PER_TOK * input_tokens`
  - `decode_ms  = FLOWPROBE_MOCK_DECODE_MS_PER_TOK * output_tokens`
  - `jitter_ms  = 0` (deterministic), `--jitter`로 ±5ms 가능 (Aider discipline test 모드)
- **Cache simulation**:
  - prefix hash = `sha256(canonical_json(segment))`
  - hit = `cached_tokens = prefix_match_length`
  - miss = `cache_write_tokens = segment_length`
  - 5분 TTL, no eviction
  - 응답에 `usage.prompt_tokens_details.cached_tokens` 포함
- **Streaming**: SSE (`text/event_stream`)
- **Deterministic mode**: `FLOWPROBE_REPLAY_DETERMINISTIC=1` 일 때 latency + cache + randomness 모두 결정

### 근거

- Pi의 9/10 wire payload 정독에서 `payload.input` (OpenAI Responses) 또는 `payload.messages` (OpenAI Completions) 둘 다 일반화된 위치 식별됨.
- Hermes는 OpenAI 호환 provider 설정 가능.
- Tiktoken은 byte vendor와 동일한 token hash. Pi pi-ai 정독에서 wire payload 해싱의 토대가 됨.
- cache simulation이 manifest v1의 `cache.segment_hash`와 1:1 매핑되어 byte-stable replay 가능.

### 출처

- `round-1/01-pi-piai-wire-payload.md` §3.1~§3.9 — 10개 API payload 위치
- `round-1/05-cache-miss-taxonomy.md` §3 — cache hit/miss 통합 taxonomy
- `round-1/design/01-pi-adapter-design.md` §5 — pre-sink scrubbing + cache_salt

---

## D3 — Adapter 통합 패턴

### 결정

- **Pi (`flow-probe-pi`)**: 별도 npm 패키지 (private repo). Pi의 `extensions/types.ts`에서 export한 `ExtensionRunner` interface를 implement. Pi 부팅 시 `extensions=[new FlowProbeExtension(...)]`로 등록.
  - 위치: `round-1/code/flow-probe-pi/` (별도 package.json)
  - 진입점: `src/extension.ts` → `FlowProbeExtension implements ExtensionRunner`
  - read-only: 모든 hook handler는 pass-through (Pi 동작 변경 없음)
- **Hermes (`flow_probe_hermes`)**: 별도 Python 패키지. `sitecustomize.py` 또는 `PYTHONSTARTUP=flow_probe_hermes.bootstrap`으로 import. Hermes의 `invoke_hook` registry에 observer 추가.
  - 위치: `round-1/code/flow_probe_hermes/` (별도 pyproject.toml)
  - 진입점: `flow_probe_hermes/bootstrap.py` → register observers
  - read-only: monkey-patch 없음, decorator/observer만

### 근거

- Pi의 extension 시스템은 `extensions/types.ts`의 type export에 의존. in-tree 수정은 부모 README "Pi/Hermes fork 제품화" 보류 위반.
- Hermes의 hook은 Python runtime에서 호출됨. sitecustomize는 Python의 공식 extension point.
- 둘 다 fork 없이 read-only attach.

### 출처

- `round-1/02-pi-recon.md` §8 — `before_provider_request` extension point
- `round-1/03-hermes-recon.md` §2 — `invoke_hook` registry
- 부모 README §이 프로젝트가 아닌 것 — "Pi 또는 Hermes의 포크를 제품으로 확정하는 일"

---

## D4 — 이벤트 저장 형식

### 결정

- **JSONL** (1 session = 1 file)
- 위치: `${FLOWPROBE_RUNS_DIR:-round-1/runs}/<harness>/<session_id>.jsonl`
- 각 line: 14-event 중 하나 (manifest v1 §4 discriminated union) 또는 envelope metadata (session start/end)
- Schema 검증: Python `jsonschema` (with `manifest.schema.json`), TS `ajv` (compiled from same)
- pii_policy=local-only 필드는 파일에 들어가지 않음 (집계값·해시만)
- 회귀 테스트 snapshot: 같은 seed로 재생성된 JSONL이 sha256으로 byte-identical인지 검증

### 근거

- JSONL이 가장 단순·universal. SQLite는 over-engineering (manifest v1은 relational이 아님).
- Parquet은 toolchain 무거움.
- 양 adapter가 같은 schema 파일을 검증하므로 cross-harness 비교 가능.

### 출처

- `round-1/01-manifest-schema-v1.md` §8 — privacy rule
- `round-1/04-first-task-suite.md` §5 — evaluation rubric

---

## D5 — 첫 task RW-1 source

### 결정

- **SWE-bench Lite** 1~2 instance
- 각 instance = 단일 Python repo + 단일 이슈 + 명확한 통과 테스트
- mock LLM으로 돌리므로 실제 API 비용 0
- 통과 기준: SB-1 manifest가 5회 byte-stable replay 일관

### 후보 (구체적 instance 예시)

- `django__django-10973` (SWE-bench Lite에 포함된 single-fix instance)
- `pytest-dev__pytest-5103` (test infrastructure 변경, 작은 diff)

### 근거

- SWE-bench는 표준 benchmark이고 Pi/Hermes 둘 다 처리 가능한 형태 (Python repo + shell + read file).
- custom mini repo 작성은 추가 시간 듦.
- mock LLM이 정답을 알고 있어야 judge가 가능 → SB-1은 planted needle, RW-1은 SWE-bench의 test 통과.

### 출처

- `round-1/04-first-task-suite.md` §2 (real workflow)

---

## D6 — 테스트 프레임워크

### 결정

- **Python**: `pytest` + `jsonschema` 검증 + byte-stable replay snapshot (`pytest-regressions` 또는 자체 sha256 비교)
- **TypeScript**: `jest` + `ajv` 검증 + 같은 byte-stable replay snapshot (jest snapshot 또는 자체 sha256 비교)
- **통합 smoke test**: pytest로 양 harness manifest를 비교 (단방향, sha256 비교)

### 근거

- 각 언어의 표준 testing framework.
- pytest-regressions / jest snapshot은 byte-stable replay 검증에 적합.

### 출처

- `round-1/04-first-task-suite.md` §5 — evaluation rubric (byte-stable, schema coverage, 14-event coverage, privacy)

---

## D7 — 환경변수 명명

### 결정

| 변수 | 기본값 | 용도 |
|---|---|---|
| `OPENROUTER_API_KEY` | (없음, opt-in) | OpenRouter 실 호출용. 사용자가 env에 작성 예정 |
| `FLOWPROBE_OPENROUTER_MODEL` | `anthropic/claude-sonnet-4-5` | OpenRouter 모델 ID |
| `FLOWPROBE_MOCK_PORT` | `9999` | Mock LLM server port |
| `FLOWPROBE_MOCK_PREFILL_MS_PER_TOK` | `30` | Prefill latency (deterministic) |
| `FLOWPROBE_MOCK_DECODE_MS_PER_TOK` | `15` | Decode latency (deterministic) |
| `FLOWPROBE_RECIPES_DIR` | `round-1/recipes` | Task suite 경로 |
| `FLOWPROBE_RUNS_DIR` | `round-1/runs` | 이벤트 저장 경로 |
| `FLOWPROBE_REPLAY_DETERMINISTIC` | `1` | Byte-stable replay mode (jitter off, hash canonical) |
| `FLOWPROBE_LOG_LEVEL` | `INFO` | DEBUG/INFO/WARN/ERROR |

### 근거

- 모든 `FLOWPROBE_*` prefix로 일관성. Mock 우선, OpenRouter는 opt-in.
- 사용자가 명시한 `OPENROUTER_API_KEY`는 그대로 유지 (OpenRouter의 표준 변수명과 충돌 회피).

### 출처

- `round-1/05-cache-miss-taxonomy.md` §5 — cache_salt 등
- `round-1/design/01-pi-adapter-design.md` §5 — privacy scrubbing
- 사용자 메시지 ("OpenRouter의 특정 API키와 LLM을 이용할 예정")

---

## D8 — Adapter 코드명

D1에 흡수. 코드명은 **FlowProbe**로 확정. 패키지명:

- npm: `flow-probe-pi`
- PyPI: `flow_probe_hermes` (내부)

---

## 코드 시작 직전 체크리스트

- [x] D1: 언어/스택 + 코드명 (사용자 위임 → FlowProbe + Py/TS native)
- [x] D2: Mock LLM server 명세
- [x] D3: Adapter 통합 패턴
- [x] D4: 이벤트 저장 형식
- [x] D5: 첫 task RW-1 source
- [x] D6: 테스트 프레임워크
- [x] D7: 환경변수 명명
- [x] D8: Adapter 코드명 (D1에 흡수)

## 다음 단계 (사인오프 후)

1. `round-1/code/flow-probe-pi/` (npm package scaffold)
2. `round-1/code/flow_probe_hermes/` (Python package scaffold)
3. `round-1/code/mock-server/` (Python FastAPI)
4. `round-1/code/eval-runner/` (pytest + cross-harness comparison)
5. `round-1/recipes/sb-1.jsonl` + `round-1/recipes/rw-1-swe.jsonl` (task inputs)
6. README + runbook

## 메타

- 작성일: 2026-08-26
- 직전: `round-1/` 9개 문서 + `manifest.schema.json`
- 차기: 사용자 사인오프 → 코드 scaffold → 첫 byte-stable replay 검증