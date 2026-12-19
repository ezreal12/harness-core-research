---
id: src-004
fetched_at: 2026-08-24T10:30:00Z
url: https://arxiv.org/abs/2606.06324
canonical_url: https://arxiv.org/html/2606.06324v2
source_type: paper
title: "From Failed Trajectories to Reliable LLM Agents: Diagnosing and Repairing Harness Flaws"
authors: ["Mengzhuo Chen", "Junjie Wang", "Zhe Liu", "Yawen Wang", "Haiming Zheng", "Qing Wang"]
organization: unknown
published_or_released: 2026-06-04
relevance_axes: ["03"]
already_in_landscape: yes
duplicate_of:
reliability: primary
access_notes: "arxiv 초록 직접 발췌; v1 2026-06-04, v2 2026-07-02; 분야 cs.SE, cs.MA"
---

# 원문 발췌 / 본문

> Existing self-improving agent methods rely on runtime supervision, prompt optimization, workflow search, or harness modification based on final outcomes, but fail to localize responsible evidence or the causing harness mechanism. HarnessFix is a trace-grounded, diagnosis-driven framework treating failed trajectories as structured evidence.

## 단계

1. **HTIR (Harness-aware Trace Intermediate Representation)** — raw execution trace와 harness artifact를 정규화, step-level data-flow/control-flow 포함.
2. **Failure attribution** — 실패를 특정 단계와 artifact에 귀속, 반복 결함을 repair-oriented flaw records로 통합.
3. **Scoped repair** — flaw record를 repair operator에 매핑, flaw-specific specification 하에서 patch 생성, regression-aware 테스트로 검증.

## 결과(보고치)

> 4 benchmarks에서 initial harness 대비 6.3~18.4% 향상, human-designed 및 self-evolution baseline 모두 초과.

# 우리 프로젝트와의 연결

> LANDSCAPE의 (2) lineage + (3) 포함/제외 사유 기록 공백에 직접 매핑. HTIR은 "raw trace를 harness-aware IR로 정규화"한다는 점에서 우리 atlas IR의 가장 정교한 1차 사례다. flaw record 구조는 우리가 잘림 사유를 기록하는 데 참고할 형식. 다만 자동 repair는 우리 범위 밖 — 관측/표현만 차용.

# 추후 검증 필요

> - HTIR의 구체적 스키마(필드, 깊이) — 본문 Appendix A 또는 코드 repo 확인.
> - "harness artifact" 정의가 시스템 prompt, tool schema, 중간 checkpoint 중 무엇을 포함하는지 — 본문 2장 확인.
