# OPEN_RESEARCH_OPTIONS — 첫 질문과 비교 기준

> [`LANDSCAPE_AND_SOURCES.md`](./LANDSCAPE_AND_SOURCES.md) (또는 `research/LANDSCAPE_FINDINGS.md`)에서 도출한 measurement target 후보 중, **이번 사이클에서 검증할 첫 질문**을 고르기 위한 문서다.
> "최적화 알고리즘부터 구현"이 아니라 "관측·비교가 가능한가"부터 확인하는 게 본 프로젝트의 방향이다.

---

## 0. 평가 기준 (모든 후보에 공통)

| 기준 | 설명 |
|---|---|
| **reproducibility** | 동일 환경에서 누가 실행해도 같은 trace가 나오는가 |
| **measurable** | 토큰 수 / 정답률 / cache hit / latency가 정량으로 나오는가 |
| **counterfactual-friendly** | 컨텍스트 조각을 빼거나 바꿔서 비교 실행이 가능한가 |
| **vendor-neutral** | Claude / OpenAI / Gemini / OSS LLM 모두 위에서 같은 측정이 가능한가 |
| **answer-quality ≠ context-quality** | 답변 품질과 컨텍스트 기여를 분리 측정할 수 있는가 |
| **smallest viable** | 가장 작은 작업으로 위 5개를 입증할 수 있는가 |

---

## 1. 후보 — 첫 질문 (Q1 ~ Q5)

### Q1. **counterfactual replay 가능성 입증**
**질문**: 동일 task의 컨텍스트에서 한 조각을 빼거나 바꿔도 모델 호출을 다시 실행해 lineage와 정답률을 비교할 수 있는가?

- 변형 (a) `--context_full` (b) `--compaction_on` (c) `--no_compression` (d) `--tool_result_truncated` 4가지
- 측정: 토큰, 정답률, cache hit, latency
- 검증 단위: NIAH v2의 byte-identical context reconstruction 차용, Open Interpreter `/harness` 에뮬레이션 활용
- **핵심 판정**: 4개 변형의 trace가 동일 schema로 캡처되고, 같은 task에서 다른 조각이 다른 정답률을 만들면 통과

### Q2. **real-harness cache hit rate 측정**
**질문**: 동일 prompt를 Claude Code / opencode / Cline / Aider / OpenHands에 돌렸을 때 prefix stability와 cache hit rate가 어떻게 다른가?

- 측정: stable prefix 길이 / volatile suffix 길이 / cache breakpoint 위치 / sub-agent 분리
- 차이: 각 하네스의 컨텍스트 합성 정책 (축 01의 6-layer)
- **핵심 판정**: vendor 공식 cache 문서(Anthropic, vLLM) vs 실제 하네스 동작의 차이가 정량으로 드러나면 통과

### Q3. **Skills metadata injection 위치 vendor matrix**
**질문**: Skills / MCP metadata가 system prompt에 inject되는지 user prompt에 inject되는지가 vendor별로 어떻게 다른가? 이 차이가 cache stability에 어떤 영향을 주는가?

- 측정: Anthropic (system) vs OpenAI (user) vs Cline / Cursor / opencode (각자 위치)
- 도구: OpenTelemetry GenAI semconv + OpenInference attribute로 span 단위 캡처
- **핵심 판정**: 위치 차이 → cache breakpoint 위치 차이 → cache hit 차이가 입증되면 통과

### Q4. **context contribution vs answer quality 분리 측정**
**질문**: 같은 task에서 컨텍스트를 (a) fully provided (b) partially provided (c) omitted 했을 때 답변 품질의 변화 곡선을 정량으로 그릴 수 있는가?

- 차용: NIAH v2의 byte-identical reconstruction + Anthropic "Context utilization" 카테고리 + AlpacaEval 2.0 LC judge bias disclosure
- 측정: `--no_context` / `--context_full` ablation, 정답률 차이, hallucination rate
- **핵심 판정**: "context가 없으면 답이 달라진다"가 정량 + 분리되어 입증되면 통과

### Q5. **compaction trigger의 cross-vendor 정량 비교**
**질문**: Anthropic / OpenAI / Letta / opencode에서 컨텍스트 압축이 (a) 언제 (b) 어떤 단위로 (c) 어떤 가역성으로 일어나는가?

- 측정: trigger 빈도, 단위 (turn / window / token), 가역성 (opaque vs 원본 외부화), 압축 후 정답률
- 도구: 축 04·07·12 통합 trace + 축 03 observability span
- **핵심 판정**: vendor별 compaction table이 작성되고 cross-vendor 정량 비교 가능 상태가 되면 통과

---

## 2. 우선순위 권고 (이번 사이클에서는 Q1부터)

### 추천: **Q1** 을 첫 질문으로
근거:
- 본 프로젝트의 차별화 지점 (counterfactual replay는 OSS/논문 모두에 부재 — 축 03·10·12의 공백)
- LANDSCAPE_FINDINGS의 7개 cross-cutting theme 중 "Counterfactual replay is the missing primitive"이 가장 큰 통합 가치
- 다른 Q는 Q1의 primitive 위에 얹힐 수 있음 (Q2는 Q1의 cache hit 측정으로, Q3는 Q1의 span attribute로, Q4는 Q1의 ablation 변형으로, Q5는 Q1의 trace event로)

### 권고 실행 순서
1. **Q1** (counterfactual replay) — reproduction 코드 + 4-variant trace schema 작성
2. Q1 primitive 검증 후 Q2 (real-harness cache hit) — 동일 schema를 vendor별 harness에 적용
3. Q3 (Skills metadata injection 위치) — Q2의 prefix stability 측정과 동시에
4. Q4 (context contribution 분리) — Q1의 ablation 변형을 평가 벤치마크와 연결
5. Q5 (compaction trigger cross-vendor) — Q1·Q4 위에 통합

---

## 3. 비교 기준 (Q1을 진행할 때 동시에 기록할 항목)

### 3.1 환경 / 재현성
- 사용 모델 (Claude / OpenAI / OSS LLM)
- 사용 하네스 버전 (commit hash 또는 release tag)
- 사용 벤치마크 task (선정 task 목록 + URL)
- 동일 환경 보장 방법 (container / seed)

### 3.2 측정 단위
- tokens (input / output / cached / cache_write)
- cache_hit_rate (per turn / per session / per provider)
- latency (first-token / per-token / total)
- answer_quality (task 정확도 / judge-as-judge / human eval)
- context_utilization (axis 10의 자체 정의 메트릭)
- cache_breakpoint_positions (vendor 지원 시)

### 3.3 lineage 단위
- 어떤 메시지가 어떤 role로 어떤 형식으로 합쳐졌는지 (per turn)
- 어떤 tool spec / tool result가 포함/제외/요약/잘렸는지 (per tool call)
- 어떤 sub-agent가 호출되었고 결과가 어떤 형식으로 합류했는지 (per sub-agent)
- 어떤 compaction / memory read가 일어났는지 (per compaction event)

### 3.4 비교 가능성
- 4개 변형(full / compaction / no-compression / truncated) 간 trace 차이 diff
- 동일 task의 vendor별 (Claude / OpenAI / Gemini) trace diff
- 동일 harness의 task별 (coding / search / Q&A) trace diff

---

## 4. 사인오프 체크리스트

다음 항목이 모두 yes여야 Q1을 "이번 사이클의 첫 질문"으로 확정할 수 있다.

- [ ] Q1의 4개 변형이 모두 같은 trace schema로 캡처 가능
- [ ] 평가 기준 6개 (reproducibility / measurable / counterfactual-friendly / vendor-neutral / answer≠context / smallest viable) 모두 만족
- [ ] Q2~Q5가 Q1 primitive 위에 빌드 가능한지 매핑 완료
- [ ] 첫 task 선정 (예: NIAH v2의 JSONL 또는 SWE-bench Lite의 subset)
- [ ] 사용자 사인오프

---

## 5. 보류 (이번 사이클에서 하지 않음)

README와 일관되게 다음은 보류:

- 최적화 알고리즘 자체 구현 (예: "더 좋은 compaction", "더 좋은 cache layout")
- Pi / Hermes fork 제품화
- 범용 토큰 절약기 선행 구축
- 메모리 수명주기 / 보안 정책 / 트랜잭션 복구 자체 소유
- 2023년 이전 자료 확장 (토대/원형만 이미 수집됨)

---

## 6. 메타

- 작성자: 메인 에이전트
- 일자: 2026-08-25
- 직전 단계: `LANDSCAPE_AND_SOURCES.md` (= `research/LANDSCAPE_FINDINGS.md`)
- 차기 단계: Q1 reproduction 코드 + 첫 trace schema 작성 → 측정 → 회고 → 다음 질문 도출
- 관련: `research/_meta/RESEARCH_AXES.md`, `research/_meta/SEARCH_KEYWORDS.md`, `research/INDEX.md`