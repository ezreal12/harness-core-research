---
id: src-002
fetched_at: 2026-08-24T10:36:00Z
url: https://arxiv.org/html/2605.29676v1
canonical_url: https://arxiv.org/abs/2605.29676
source_type: paper
title: "Notation Matters: A Benchmark Study of Token-Optimized Formats in Agentic AI Systems"
authors: ["Lorenz Kutschka", "Bernhard C. Geiger"]
organization: Know Center Research GmbH, Graz; Signal Processing and Speech Communication, Graz University of Technology; Graz Center for Machine Learning
published_or_released: 2026-05-28
relevance_axes: ["05"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "WebFetch html 페이지 발췌. PDF 직접 확인은 추후."
---

# 원문 발췌 / 본문

## 초록 (요약)

> JSON을 토큰-최적화한 대안(TOON, TRON)이 에이전트 루프 종단에서 의미 있는 절감을 내는지 평가한다. 기존에는 고립된 이해/생성 과제에서만 평가되었으므로 본 논문은 schema/call/result 세 지점에서 JSON을 대체하고 input과 output 압축을 분리한다.

## 방법론

- 형식 대체 지점: (1) tool schemas (input), (2) tool calls (output), (3) tool results (input)
- 두 조건
  - 실험1: 입력만 압축 (schemas/results는 대상 형식, call은 JSON)
  - 실험2: 종단 압축 (모두 대상 형식)
- strict 파싱 파이프라인 ("Action-Input anti-pattern" 회피)

## 데이터셋 / 벤치마크

| 벤치마크 | 종류 | 규모 |
|---|---|---|
| BFCL v4 | function calling, single/multi-turn | ~2,040 tasks |
| StableToolBench | function calling, multi-turn | 330 solvable queries |
| MCPToolBenchPP | MCP, single-turn | 1,509 tasks, 87 tools |
| MCP-Universe | MCP, multi-turn | 231 tasks |

## 평가 모델

- Mistral-Small-24B-Instruct
- Qwen3-32B (thinking on/off)
- DeepSeek-R1-Distill-Qwen-32B
- Llama-4-Scout-17B-16E (MoE)

## 함께 측정된 메트릭 (per model × format × benchmark cell)

- 토큰: schema, tool-call, result tokens (cl100k_base), JSON 대비 Δ
- 정확도: BFCL AST-match, MCPToolBenchPP pass@1 / tool_pass@1 / param_pass@1, MCP-Universe strict pass rate, StableToolBench SoPR

## 핵심 결과 (RQ1: 토큰)

- TRON: 최대 27% 감소 (Qwen3-32B no-think)
- TOON: 최대 18% 감소 (Qwen3-32B no-think)
- TRON은 BFCL non-live에서 class-header 오버헤드가 본문 절감을 넘어 최대 +21% 토큰 증가
- 풀 압축은 multi-turn에서 역효과: 추론 모드는 파싱 캐스케이드 반복으로 +8~11% 증가

## 핵심 결과 (RQ2: 정확도)

- TRON: JSON baseline 대비 ±14 pp 이내 (+3 to −14 pp)
- TOON: 평균 9 pp 비용, 최대 36 pp 하락 (Mistral on BFCL: 89% → 53%)
- 일부 구성은 개선 (Mistral-Small-24B on MCPToolBenchPP: TOON +13 pp, TRON +17 pp)
- 병렬 tool-call 카테고리는 풀 압축에서 정확도 거의 0으로 붕괴

## 핵심 결과 (RQ3: 모델별 변동)

- Qwen3-32B thinking on: input-only에서 JSON TOON 정확도를 맞추는 유일 구성
- thinking off로 토글 시 TOON 정확도 −8 pp, TRON −6 pp
- DeepSeek-R1-Distill은 추론 견고성을 상속하지 않음 (TRON −10 pp)
- Llama-4-Scout MoE는 체계적 이점이 없음
- Mistral이 풀 압축 하 TRON 정확도를 JSON의 0.4 pp 이내로 유지한 유일 구성

## 실용 결론

- TRON: 구조적으로 비슷한 도구가 많은 workload에서 JSON drop-in 대체 가능
- TOON: multi-turn 에이전틱 시스템에서 기본값으로 안전하지 않음 (파싱 캐스케이드, 병렬 호출 실패)

# 우리 프로젝트와의 연결

> (5) "토큰 비용과 정확도를 한 표에서 함께 본" 전형. 또한 (1) atlas 차원에서 TOON/TRON이 도구 스키마 단계의 압축 흐름으로 어떻게 다르게 동작하는지 비교할 수 있는 통제된 데이터 셋(BFCL/StableToolBench/MCPToolBenchPP/MCP-Universe)을 제공함.

# 추후 검증 필요

> 본 논문에서 BFCL v4 외 MCP-Universe의 도구 구성(87개)과 stable 인덱스를 직접 확인. multi-turn 정확도가 특히 cache hit pattern과 어떻게 얽히는지 본문 §6 ablation 보강 필요.
