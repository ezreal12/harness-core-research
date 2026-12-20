# harness-core-research

여러 LLM 에이전트 하네스에 공통으로 적용될 수 있는 운영 계층 기술을 연구하는 저장소다.

Last updated: 2026-12-20

## 한 줄 설명

모델 호출을 둘러싼 컨텍스트·도구·메모리·권한·관측 계층의 공통 문제를 재현 가능하게 측정하고, Pi와 Hermes 같은 서로 다른 하네스에서의 이식성을 연구한다.

## 주요 기능 및 용도

- **공통 하네스 연구**: context·prompt·tool·memory 선택과 변환, 토큰·캐시·비용·지연, trace·replay·평가, provenance·개인정보 제거·키 관리, 최소 권한·승인·sandbox·복구, 하네스 간 이식성을 다룬다.
- **연구 문서**: `research/` 아래 시장·증거 기준, Pi·Hermes 기준선, 흐름 최적화, 보안·암호화·권한, Go/No-Go 판단 문서를 둔다.
- **트렌드 조사·랭킹**: `research/trend-research/` 에 16개 주제별 연구 노트, rubric v2.2 점수화 자료(`_rubric_v2.2.md`, `_scores_v2.json`), librarian evidence 파일(`_librarian_cat*.json`), 114개 프로젝트 후보 목록(`_projects_114.json`)이 있다.
- **세부 연구 산출물**: `research/sources/`, `research/sub-lists/`, `research/review/`, `research/harness-security-risks/`, `research/2026-08-24-flow-optimization-research/` 등에 조사·검토 자료가 정리되어 있다.
- **연구 후보 작업공간**: `projects/` 아래에 흐름 최적화(`01-flow-optimization`), 프로브, 상태 관리, 메모리 아키텍처, 보안·검증 프로토타입 관련 작업공간이 있다. 예를 들어 `projects/01-flow-optimization/` 은 FlowProbe 후보를 탐색하는 독립 작업공간이며 승인된 계획이 아니다.
- **실험 하네스**: `research-harness/` 에 PowerShell 기반 실험 관리 스크립트(`init-experiment.ps1`, `guard.ps1`, `accept.ps1`, `log-append.ps1`), 에이전트 정의(`agents/`), 테스트(`tests/run-unit.ps1`, `tests/sandbox.sh`)가 있다.
- **마인드맵 HTML 검증**: `scripts/open-mindmap-with-playwright-mcp.mjs` 가 Playwright MCP와 설치된 Chrome을 사용해 `research/llm-agent-efficiency-accuracy-mindmap.html` 을 열고 카테고리·항목 수와 겹침 여부를 점검한다.
- **OpenCode 플러그인 골격**: `.opencode/plugin/research-loop.ts` 에 `research_loop_ping` 도구를 등록하는 최소 플러그인이 있다.

## 연구 범위와 현재 판단

- 연구 대상은 모델 호출을 둘러싼 공통 운영 계층이다.
- 범용 runtime, 일반 trace UI, 모델 router, prompt cache, memory DB를 새로 만드는 프로젝트가 아니라, 기존 제품·표준을 활용하면서 검증이 약한 공통 문제를 연구한다.
- 현재 가장 좁은 제품화·연구 후보는 **content-value redaction + signed span envelope + customer-controlled KMS + cross-harness adapter** 조합이다. `research/go-no-go-decision-v2.md` 의 판단은 조건부 Go다.
- 범위 밖: 고객별 workflow·UI·가격·유통, 특정 고객군 도메인 규칙, 완성형 vertical SaaS, prompt cache·LLM gateway·observability dashboard 재구현, prompt injection을 완전히 막는다는 주장.

## 먼저 읽을 문서

1. [연구 전략](./PROJECT_STRATEGY.md)
2. [범용 하네스 시장·증거 기준](./research/market-framing-and-rubric.md)
3. [Pi와 Hermes 연구 기준선](./research/pi-hermes-baseline.md)
4. [컨텍스트·프롬프트 흐름 연구](./research/flow-optimization-landscape.md)
5. [보안·암호화·권한 연구](./research/security-landscape.md)
6. [현재 Go/No-Go 판단](./research/go-no-go-decision-v2.md)

추가로 `research/trend-research/_rubric_v2.2.md` 에서 16개 카테고리 프로젝트 점수화 기준을, `research/llm-agent-efficiency-accuracy-list-handoff.md` 에서 연구 목록 HTML의 작성 경위와 현재 상태를 확인할 수 있다.

## 사용법 및 실행 방법

### 실험 하네스 (`research-harness/`)

실험 루트를 초기화하고 보호 파일 무결성 manifest를 봉인한 뒤, 지표를 기준으로 가설을 채택/기각한다.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File research-harness/scripts/init-experiment.ps1 -Root <실험경로>
powershell -NoProfile -ExecutionPolicy Bypass -File research-harness/scripts/guard.ps1 -Root <실험경로> -Seal
powershell -NoProfile -ExecutionPolicy Bypass -File research-harness/scripts/guard.ps1 -Root <실험경로>
powershell -NoProfile -ExecutionPolicy Bypass -File research-harness/scripts/accept.ps1 -Root <실험경로> -Metric <값> -HypId <가설ID> -Direction lower
powershell -NoProfile -ExecutionPolicy Bypass -File research-harness/tests/run-unit.ps1
```

- `init-experiment.ps1` 는 `program.md`, `hypotheses.md`, `sources.md`, `results.tsv`, `log.jsonl`, `eval/run.ps1`을 생성하고 `guard.ps1 -Seal`로 보호 파일 manifest를 만든다.
- `guard.ps1` 는 `program.md` 와 `eval/` 파일의 SHA-256을 `.guard.sha256` 과 비교하며, 불일치 시 종료 코드 `2`를 반환한다.
- `accept.ps1` 는 먼저 guard를 확인하고 중복 `HypId` 를 거부한 뒤, 기존 accepted 기록과 `-Direction`(`lower` 또는 `higher`)을 기준으로 채택/기각을 기록한다.
- `tests/sandbox.sh` 는 격리된 `HOME`/프로젝트 설정으로 OpenCode를 실행하는 bash 헬퍼다.

### 마인드맵 HTML 점검

```powershell
npm install
node scripts/open-mindmap-with-playwright-mcp.mjs
```

`package.json` 의 devDependency는 `@playwright/mcp` `0.0.79` 이며, 스크립트는 Chrome을 `--browser chrome` 으로 실행한다.

## 저장소 구조

```text
.
├─ PROJECT_STRATEGY.md          # 연구 목적·질문·우선순위·성공 정의
├─ README.md
├─ package.json                 # @playwright/mcp devDependency
├─ package-lock.json
├─ scripts/
│  └─ open-mindmap-with-playwright-mcp.mjs
├─ .opencode/
│  └─ plugin/research-loop.ts   # research_loop_ping 플러그인 골격
├─ research/
│  ├─ market-framing-and-rubric.md
│  ├─ pi-hermes-baseline.md
│  ├─ flow-optimization-landscape.md
│  ├─ security-landscape.md
│  ├─ go-no-go-decision-v2.md
│  ├─ trend-research/           # 16개 카테고리 연구, rubric v2.2, 점수·랭킹·librarian 파일
│  ├─ sources/                  # 주제별 출처·근거 자료
│  ├─ sub-lists/                # 16개 카테고리 하위 목록
│  ├─ review/                   # 비평·검증 게이트 자료
│  ├─ harness-security-risks/   # 보안 위험·사례 연구
│  ├─ harness-defect-evidence/
│  ├─ 2026-08-24-flow-optimization-research/
│  └─ llm-agent-efficiency-accuracy-mindmap*.html
├─ projects/
│  ├─ 01-flow-optimization/     # FlowProbe 후보 작업공간 및 문서
│  ├─ 01-flow-latency-optimization/
│  ├─ 01-flow-probe/
│  ├─ 01-flow-state-management/
│  ├─ 01-memory-architectures/
│  ├─ cool/                     # 개별 프로토타입·검증 스키마 작업공간
│  └─ .legacy/                  # 이전 작업 보관
└─ research-harness/
   ├─ agents/                   # rl-scout, rl-verifier, rl-worker 정의
   ├─ scripts/                  # init-experiment, guard, accept, log-append, VERSION
   └─ tests/                    # run-unit.ps1, sandbox.sh, template/
```

## 요구사항 및 주의사항

- `research-harness/scripts/*.ps1` 와 `tests/run-unit.ps1` 은 PowerShell 기반이며, 테스트는 `powershell -NoProfile -ExecutionPolicy Bypass` 호출을 사용한다. `research-harness/tests/sandbox.sh` 는 bash용이다.
- `research-harness/scripts/guard.ps1` 는 `-Seal` 로 manifest를 먼저 만든 뒤 검증할 수 있다.
- `research-harness/agents/` 의 에이전트 정의는 `MiniMax/MiniMax-M3` 모델과 `read`, `grep`, `glob`, `webfetch`, `websearch` 도구를 참조한다.
- 마인드맵 HTML 점검 스크립트는 Node.js, `npm install` 로 설치되는 `@playwright/mcp`, Chrome이 필요하다.
- `Pi`와 `Hermes` 는 비교 기준선이며 이 저장소에 vendoring되어 있지 않다. `.gitignore` 에 `pi/`, `hermes-agent/`, `node_modules/`, `runs/`, `.opencode/state/` 등이 제외되어 있다.
- 실행 trace와 보고서에 API 키, 토큰, 비밀번호, 고객 원문을 기록하지 않는다. 기능 존재·성능·수요·사업성은 별도 증거로 다루고, 모든 개선은 재현 가능한 baseline·입력·metric·실패 사례를 남긴다.
- 하네스 간 이식성이 검증되기 전에는 특정 runtime 전용 기능을 공통 기술로 부르지 않는다.
