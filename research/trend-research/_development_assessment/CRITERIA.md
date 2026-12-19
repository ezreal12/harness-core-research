# 114 프로젝트 개발 가능성 평가 기준

평가 일자: 2026-09-08
평가자: Sisyphus
출력 위치: `research/trend-research/_development_assessment/`

## 1. 목적

사용자 지시(2026-09-08): "114개의 프로젝트를 어떻게 스킬/하네스로 개발 가능할지" 판단.
**hub 설계 단계는 이번 평가의 범위 밖**이다. 매니페스트의 `artifact_type` 필드는 **이 프로젝트가 무엇인지**(분류 점수)이며, 여기서 매길 **개발 가능성**은 **실제로 소프트웨어로 만들 수 있는지**(구현 가능성)와는 다르다.

## 2. 4분류 정의 (배타적)

각 프로젝트당 아래 4개 중 정확히 1개를 선택한다.

### A. skill-development-feasible (skill로 개발 가능)

순수하게 skill 단위로 만들어 외부 하네스에 plug-in 가능한 상태로 구현 가능한 것.

판정 기준 (모두 충족):
1. 단일 책임 (한 가지 기능을 명확히 정의)
2. 표준 입출력 (텍스트, JSON, file path 수준의 I/O)
3. 다른 하네스 코드를 건드리지 않음 (API 호출, 파일 읽기/쓰기, stdout 만으로 동작)
4. 의존하는 다른 프로젝트가 없거나 있어도 모두 skill로 존재
5. 100~1,000 LOC 규모로 구현 가능

예: 06-1-0 (memory portability bench), 09-3-X (quality telemetry skill), 14-2-4 (replayable failure case library)

### B. harness-development-feasible (harness로 개발 가능)

새 하네스(또는 하네스 확장 모듈) 단위로 만들어야 의미가 있는 것.

판정 기준 (1개 이상 충족):
1. 하네스 내부 hook/pre/post-call 단계에 개입해야 동작
2. 하네스의 event loop 또는 context assembly 단계를 변경해야 함
3. 기존 하네스의 정책/permission/sandbox 구조를 새로 만들어야 함
4. 1,000+ LOC 규모 + 다중 모듈이 필요
5. 표준 skill I/O로 표현 불가능한 side effect (process spawn, network intercept, FS watcher 등)

예: 01-2-5 (indeterminacy gate, harness hook), 03-X-Y (cross-harness reasoning envelope), 07-X-Y (tool registry adapter)

### C. both (둘 다 가능)

작은 skill로 시작해서 큰 harness로 확장 가능한 것. 또는 skill + harness 조합이 모두 자연스러운 것.

판정 기준 (모두 충족):
1. 최소 코어 기능은 skill로 wrap 가능 (예: 정책 평가 함수)
2. 전체 기능을 쓰려면 harness hook이 필요 (예: pre-tool-call 차단)
3. artifact_type = hybrid 또는 multi-mode (cat01_meta 등에서 shared_interface_proposal에 skill+harness 둘 다 명시)
4. 점진적 도입이 가능한 단계 구조

예: 01-1-0 (intent-to-action envelope) — protocol이지만 작은 skill wrapper로도 검증 가능, 본격 도입은 harness hook 필요

### D. neither (둘 다 불가)

현재로서는 어떤 형태로도 소프트웨어 구현이 비현실적인 것.

판정 기준 (1개 이상 충족):
1. 본질이 학술 개념/이론/방법론 (예: "bisimulation 기반 semantic fusion")
2. 본질이 표준/규약/문서 (예: "cross-harness eval protocol")
3. 본질이 벤치마크 데이터셋/평가 환경 (예: "LongMemEval V2")
4. 본질이 벤치마크/오라클/외부 제품 의존 (예: 특정 cloud managed service)
5. 평가 가능한 artifact가 없음 (개념만 있고 reference impl 없음)
6. 다른 프로젝트에 완전히 종속되어 그것이 선행되어야만 구현 가능 (depends_on이 미구현)

예: 12-04-08 (Semantic Fusion bisimulation), 16-04-6 (Long-horizon cross-domain bench), Cat05의 context budget ledger 표준화

## 3. 판정 절차

각 프로젝트에 대해:
1. 매니페스트의 name, one_line_summary, manifest_template를 읽는다
2. depends_on이 있으면 선행 프로젝트가 무엇인지 확인한다
3. category_archetype과 shared_interface_proposal을 참고한다
4. 위 4분류 기준 중 어디에 해당하는지 1개를 선택한다
5. 사유 1~3줄 + 핵심 의존성을 md 파일에 적는다

## 4. 출력 형식

각 카테고리 md 파일 구조:

```
# Category NN — <카테고리 한국어 이름>

총 N개 프로젝트. 4분류 결과:
- A. skill-development-feasible: X개
- B. harness-development-feasible: Y개
- C. both: Z개
- D. neither: W개

## A. skill-development-feasible

### NN-TT-ii: <프로젝트 이름>
- artifact_type: <skill|standard|...>
- tier: S/A/B
- portability: 1~5
- depends_on: [...]
- 분류 사유: ...
- 선행 의존성: ...
- 구현 참고: (manifest_template 요약)

... (B, C, D 동일 구조)

## 요약 표

| ID | 이름 | tier | artifact_type | 분류 | 사유 한 줄 |
|---|---|---|---|---|---|
| NN-TT-ii | ... | ... | ... | A/B/C/D | ... |
```

## 5. 절대 하지 말 것

- artifact_type = skill이라고 무조건 A로 매기지 말 것 (artifact_type과 개발 가능성은 별개)
- tier = S라고 무조건 개발 가능이라고 단정하지 말 것
- depends_on이 있어도 그것이 실제 구현되면 자동으로 개발 가능은 아님
- 한 프로젝트에 복수 분류를 주지 말 것 (정확히 1개)
- 추측하지 말 것. 매니페스트 데이터 + category meta + per-project 데이터만 사용
