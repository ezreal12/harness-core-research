---
id: src-012
fetched_at: 2026-08-24T10:30:00Z
url: https://arxiv.org/abs/2605.22166
canonical_url: https://arxiv.org/html/2605.22166v2
source_type: paper
title: "Adapting the Interface, Not the Model: Runtime Harness Adaptation for Deterministic LLM Agents"
authors: ["Tianshi Xu", "Huifeng Wen", "Meng Li"]
organization: unknown
published_or_released: 2026-05-21
relevance_axes: ["03"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "arxiv 초록 직접 발췌; v1 2026-05-21, v2 2026-05-27"
---

# 원문 발췌 / 본문

> Proposes "Life-Harness," a lifecycle-aware runtime harness that improves frozen LLM agents without changing model weights or evaluation environments.

> Evolves from training trajectories by converting recurring interaction failures into reusable interventions across environment contracts, procedural skills, action realization, and trajectory regulation.

## 결과(보고치)

- On seven deterministic environments from τ-bench, τ²-bench, and AgentBench.
- Improves 116/126 model-environment settings across 18 backbones.
- 88.5% average relative improvement.
- Harnesses evolved from Qwen3-4B-Instruct transfer to 17 other models.

# 우리 프로젝트와의 연결

> LANDSCAPE의 (2) lineage + (3) 포함/제외 사유 기록 공백에 인접. "recurring interaction failures를 reusable interventions로 변환"한다는 점은 우리가 잘림·교체 사유를 lineage로 누적하는 것과 같은 데이터 구조. frozen model 위에 harness만 진화시키는 분리는 우리가 atlas에서 model vs harness를 분리해 비교하는 데 직접 인용 가능.

# 추후 검증 필요

> - "deterministic environments"가 replay와 어떤 관계인지(τ-bench가 deterministic simulation인지, 환경 결정성이 보장되는지) — 본문 3장 환경 정의 확인.
> - "transferable interventions"의 schema/format — 우리가 IR 차용 여부에 필요.
