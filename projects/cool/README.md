# projects/cool — 최상위권 9~10점 프로젝트 전용 디렉토리

## 목적

이 디렉터리는 `research/trend-research/_development_assessment/result-report.html` §3의 "멋진 프로젝트 랭킹"에서 **총점 9~10점**을 받은 프로젝트들을 모아둔 작업 공간입니다.

각 하위 디렉터리에는 해당 프로젝트 1개에 집중된 인수인계/요약 문서와, 출처 자료의 사본 발췌가 들어 있습니다.

## 랭킹 기준 (재확인)

- **A축 (LLM 근본 접근성) 0~5** — 모델 아키텍처·출력·컨텍스트에 얼마나 근본적으로 다가가는가
- **B축 (2026 기준 미해결/저경쟁) 0~5** — 학계/업계가 손대지 않았거나 소수만 진행 중인가
- **총점 = A + B (0~10)**

## 현재 포함된 6개 프로젝트 (총점 9~10)

| 슬러그 | 프로젝트 ID | 점수 | tier | 한국어 이름 |
|---|---|---|---|---|
| `12-04-08-semantic-fusion-bisimulation` | `12-4-8` | **10** | A | 시맨틱 융합 동형 사상 |
| `01-04-16-corrupt-success-classifier` | `01-4-16` | 9 | S | 조용한 실패 점수기 |
| `16-04-06-long-horizon-cross-domain-benchmark` | `16-04-6` | 9 | S | 장기 작업 cross-domain |
| `02-02-03-cross-harness-atomic-node-schema-adapter` | `02-2-3` | 9 | S | 원자 노드 스키마 어댑터 |
| `03-02-04-answer-convergence-marker-trace-envelope` | `03-2-4` | 9 | S | 수렴 후 스팬 자르기 |
| `03-05-12-micp-refrain-conformal-stop` | `03-5-12` | 9 | S | 오류 예산 기반 정지 |

총 6개 프로젝트, 각각 10개 파일(README/HANDOFF/SUMMARY/scope + research/ 6종) = **60개 파일**.

## 표준 하위 디렉터리 구조

각 프로젝트 디렉터리 (`projects/cool/<slug>/`)는 다음 10개 파일을 포함합니다:

```
<slug>/
├── README.md        ← 진입점: ID/점수/왜 멋진가/관련 자료 위치
├── HANDOFF.md       ← 인수인계: 읽는 순서/핵심 개념/depends_on/다음 액션
├── SUMMARY.md       ← 5줄 요약 + A/B 평가 근거 + manifest_template 발췌
├── scope.md         ← 범위/완료 기준/리스크
└── research/
    ├── manifest-entry.md         ← manifest_v1.json 발췌
    ├── per-project-assessment.md ← per_project/<cat>.json 발췌
    ├── cat-meta-snippet.md       ← per_category/<cat>_meta.json 발췌
    ├── cat-feasibility-verdict.md ← cat/<cat>-development-feasibility.md 발췌
    ├── concept-description.md    ← _concepts_descriptions/<cat>.json 발췌
    └── project-description.md    ← _projects_descriptions/<cat>.json 발췌
```

## 사용 방법

각 프로젝트 작업을 시작할 때:

1. 해당 디렉터리의 `README.md` 먼저 읽기
2. `HANDOFF.md`의 "읽는 순서" 따라가며 `research/` 6개 발췌 확인
3. `scope.md`의 "완료 기준" 읽고 작업 범위 확정
4. `SUMMARY.md`의 "다음 액션"에서 출발

## 의존성 그래프 (top-6)

```
[12-4-8 semantic fusion] ← cat13/09/14 downstream
                            
[02-2-3 atomic node schema] ← cat02 backbone
                              ↓ enables
                  [02-2-4 / 02-3-6 / 02-3-7 / 02-4-9 / 02-4-11]
                  
[03-2-4 convergence marker] → enables [03-5-13 task router]
                             
[03-3-6 REFRAIN bandit] → enables [03-5-12 MiCP+REFRAIN conformal]
                          (Note: 03-3-6 자체는 본 top-6에 없음)
                          
[01-4-16 corrupt-success] = root (depends_on: [])
                           
[16-04-6 long-horizon bench] ← depends_on: [13-agentbench-integration, 16-01-0]
                              (둘 다 미구현)
```

## 데이터 정합성 노트

각 프로젝트 HANDOFF.md에 다음 데이터 충돌이 명시되어 있습니다:

- **manifest vs per_project**: `depends_on` 표기 불일치 (예: cat16_meta의 `cat16-2-2` vs 매니페스트의 `16-04-6`)
- **skill_portability / hub_effort**: per_category vs per_project 점수 차이
- **ID 정규화**: 매니페스트는 zero-stripped (`01-1-0`), per_project는 zero-stripped 또는 padded 둘 다 사용

작업 착수 전 각 프로젝트의 HANDOFF.md §Q/A 섹션에서 정합성 확인 권장.
