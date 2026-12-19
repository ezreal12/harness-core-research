---
id: src-007
fetched_at: 2026-08-24T10:41:00Z
url: https://arxiv.org/html/2607.01916v1
canonical_url: https://arxiv.org/abs/2607.01916
source_type: paper
title: "ContextSniper: Token-Efficient Code Memory for Repository-Level Program Repair"
authors: ["Chiwang Luk", "Matin Mohammad Najafi", "Zhifeng Jia", "Wei Yang", "Xiuchang Li", "Jinwei Zhu", "Yang Ren", "Lei Chen", "Gao Cong"]
organization: Huawei; HKUST(GZ); Nanyang Technological University
published_or_released: 2026-07-02
relevance_axes: ["05", "12"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "WebFetch arxiv html 발췌. PDF는 pages 매개변수 미시도 (HTML 충분)."
---

# 원문 발췌 / 본문

## 초록 요약

> ContextSniper는 호스트 코딩 에이전트와 저장소 사이에 놓이는 토큰 효율적 코드 메모리 계층. 후보 코드/런타임 증거를 검색하고 hybrid retrieval 신호로 랭킹, intention-aware context gate로 긴 출력을 걸러, 복구 가능한 소스 컨텍스트를 프롬프트 밖으로 유지하면서 압축된 증거 패킷을 반환한다.

## 평가 방법론

- Benchmark: SWE-bench Lite
- 샘플 크기: 호스트-에이전트 조건별 50개 무작위 과제
- 호스트 에이전트: OpenClaw (오픈소스), Claude Code (프로덕션 지향)
- 비교: 매칭된 task 실행에서 호스트-에이전트 baseline vs. ContextSniper 삽입 계층
- Claude Code 실행은 Claude Haiku 4.5 가격 사용

## 함께 측정된 메트릭 (paired)

- 토큰 비용: total tokens, cost, tool/action counts, context-acquisition actions
- 해결률: submitted-resolution rate (Res. Rate)
- 검증 상태는 resolution과 별도 보고

## 핵심 결과 (Table 2)

| Host | Method | Total Tok. | Cost | Res. Rate |
|---|---|---|---|---|
| OpenClaw | Baseline | 67.80M | $0.635 | 26.0% |
| OpenClaw | ContextSniper | 32.91M | $0.404 | 24.0% |
| Claude Code | Baseline | 85.97M | $15.09 | 32.0% |
| Claude Code | ContextSniper | 52.55M | $10.97 | 30.0% |

- OpenClaw: −51.5% 토큰, −36.4% 비용, −2.0 pp resolution
- Claude Code: −38.9% 토큰, −27.3% 비용, −2.0 pp resolution

## 명시적 한계

> 본문은 "SWE-bench Verified 평가가 증거를 강화할 것"이라고 명시. OpenClaw 비교에서 validation-error 불균형이 solve-rate 결론을 제한한다고 기술. 메모리/RAG 시스템 (mem0, Letta/MemGPT, OpenViking, Serena, TencentDB Memory, LlamaIndex)과의 5개 Django pilot은 exploratory only.

## 트레이드오프 프레이밍

> 저자는 결과를 "efficiency 주장은 지지하지만 solve-rate 개선 주장은 아니다"로 규정. ContextSniper는 두 호스트 에이전트 모두에서 토큰 비용을 상당히 줄이면서 submitted-resolution rate에 −2.0 pp 미세 손실.

# 우리 프로젝트와의 연결

> (5) 토큰·비용·해결률을 paired로 보고하는 가장 깔끔한 사례. (12) 컨텍스트 압축 알고리즘의 동일 모델 paired 비교 실험 설계로 차용 가능. SWE-bench Verified가 아닌 SWE-bench Lite라는 점, 50-과제 샘플이라는 점, validation-error 불균형을 인정한 점이 우리 평가에서 재현할 때 명시할 주의점.

# 추후 검증 필요

> 1) 본문 §5.4의 전체 limitation 절. 2) intention-aware context gate의 threshold 값과 실패 사례 표. 3) OpenViking, mem0, Letta 등 memory 시스템 비교 표의 평가 조건 동일성.
