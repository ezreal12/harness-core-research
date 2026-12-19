---
id: src-003
fetched_at: 2026-08-24T10:37:00Z
url: https://inferencex.semianalysis.com/blog/agentic-benchmark-agent-benchmark-guide
canonical_url: https://inferencex.semianalysis.com/blog/agentic-benchmark-agent-benchmark-guide
source_type: documentation
title: "Agentic Benchmark for LLM Inference: Metrics and Methodology"
authors: []
organization: SemiAnalysis / InferenceX (AgentX)
published_or_released: 2026 (access only, dated within last 6 months)
relevance_axes: ["05", "06"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "WebFetch only, no PDF."
---

# 원문 발췌 / 본문

## 핵심 명제

> 에이전틱 추론 벤치마크는 에이전트 품질 테스트가 아니라 systems benchmark이다. 다회전 에이전트 트래픽(컨텍스트 증가, 공유 prefix, 도구 일시정지, 서브에이전트 분기)을 처리할 수 있는지 측정하며, latency, throughput, cache reuse, concurrency, serving cost를 함께 보고한다.

## 에이전틱 vs 전통 추론 벤치마크

| 차원 | 고정 시퀀스 벤치마크 | 에이전틱 벤치마크 |
|---|---|---|
| 요청 형태 | 고정 input/output 길이 | 회전마다 길이 변화 |
| 도착 패턴 | 독립, rate 제어 | 의존성, 이전 완성에 의해 트리거 |
| Prefix 재사용 | 선택 또는 합성 | 큰 공유 prefix가 시간에 따라 증가 |
| 도구 시간 | 없음 | 회전 간 불균등 일시정지 |
| 병렬성 | 요청 수준 동시성 | 메인+서브에이전트 fan-out + join |
| 유용한 출력 | 단일 요청 분포 성능 | 세션 전체의 용량·반응성 |

## 측정 메트릭 (다중 메트릭 동시)

1. Output throughput per chip (가속기당 토큰)
2. P90 interactivity (per-client 생성 속도 = p90 inter-token latency)
3. Time to first token (TTFT) – 응답 스트리밍 시작까지 지연
4. Inter-token latency (ITL)
5. Input throughput (프롬프트 토큰/초)
6. **Cache-source distribution** – HBM/host memory/재계산 중 어디서 prompt 토큰이 서비스되는지
7. Queue / in-flight 깊이 – branch fan-out 시 스케줄러 압력
8. Cost per million tokens – 목표 latency/interactivity에서 비용

> 백분위 수가 중요. 낮은 mean TTFT가 p90/p99의 나쁜 경험을 숨길 수 있다.

## 토큰 비용 측정 방법론

- "사용 가능한 운영점에서 분당 1백만 토큰당 비용"으로 보고 (피크 throughput 아님)
- 권장:
  - 동시 에이전트 클라이언트를 sweep해 throughput-interactivity Pareto 곡선 그리기
  - 동일 p90 interactivity/latency 목표에서 비교 (피크 throughput 매칭 금지)
  - 시스템 규모가 다르면 per-chip + whole-system 모두 보고
  - 실패·불안정 구성도 보고
  - iso-interactivity 비교가 피크 throughput보다 배포 적합

## 재현성 통제 (AgentX)

- Cache warmup: seed 고정 (세션의 25–75%), `max_tokens=1` primer, warmup 10 요청 후 1시간 측정 창 (cache-bust marker 포함)
- 합성 페이로드: SPEED-Bench coding 범주의 acceptance length 기반 결정성 토큰, golden 파일 버전 관리
- DRAM/KV-cache offload: 표준 외 시스템은 3 TB 캡; 표준 시스템 (GB200/GB300 NVL72, TPUv7)은 GPU 할당 비례
- 데이터셋 규칙: AgentX v1.0 = 393 세션 (≥20 요청, ≤10 동시 서브에이전트), median 142K input / 444 output 토큰, 풀 변형은 1M 컨텍스트, 256K 제한 변형

## 측정 가능 / 불가능

- 가능: 서빙 용량, 반응성, 캐시 재사용, 메모리 압력, throughput, trace-기반 workload에서 비용, SW/HW 변화가 Pareto frontier를 옮기는지
- **불가능: 모델이 올바른 코드를 썼는지, 올바른 도구를 골랐는지, 정책을 따랐는지** – task 품질은 별도 에이전트 평가 영역, 두 점수는 다른 시스템을 설명함

# 우리 프로젝트와의 연결

> (5) (6) 캐시·지연·비용을 정밀 측정하는 inference-관점 프레임워크. 우리 "흐름을 어떻게 압축해 캐시 적중률과 first-token 지연을 함께 낼 것인가"를 정량화하는 메트릭 축(per-chip throughput, p90 interactivity, cache-source distribution)을 차용할 수 있음. 또한 (6) "내부 코드를 볼 수 없는 하네스"에 대해 trace-replay를 적용한 inference 재현 통제 사례.

# 추후 검증 필요

> AgentX v1.0이 사용한 실제 393 세션의 호스트 환경 목록(어떤 모델+스캐폴드) 확인. 비용 산정식이 per-provider 공개가를 그대로 쓰는지 또는 negotiated price 가정을 두는지 본문 §4 참조.
