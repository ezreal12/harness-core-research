---
id: src-002
fetched_at: 2026-08-24T10:32:00Z
url: https://arxiv.org/abs/2607.14159
canonical_url: https://arxiv.org/abs/2607.14159
source_type: paper
title: "MemoHarness: Agent Harnesses That Learn from Experience"
authors: ["Yue Huang", "Wenjie Wang", "Han Bao", "Yuchen Ma", "Xiaonan Luo", "Yi Nian", "Haomin Zhuang", "Zheyuan Liu", "Yue Zhao", "Xiangliang Zhang"]
organization: multi-institution (paper authors)
published_or_released: 2026-07-14
relevance_axes: ["06"]
already_in_landscape: yes
duplicate_of: ""
reliability: primary
access_notes: "arXiv abstract page; 본 PDF는 본 작업에서 추출하지 않음. 오픈 repo: github.com/HowieHwong/MemoHarness."
---

# 원문 발췌 / 본문

> Abstract verbatim + 본 작업에서 식별한 책임경계 매핑.

## Abstract (verbatim)

"An agent harness is the external control layer that turns a base LLM into an executable agent by managing context, tools, orchestration, memory, decoding, and output handling. While harness design strongly affects agent behavior, most automatic improvement methods optimize narrower artifacts such as prompts, pipelines, or workflows, and deployed agents usually reuse a single global harness for all cases. We introduce MemoHarness, an adaptive harness optimization framework that learns from its own executions. MemoHarness decomposes the harness into six editable control dimensions, stores per-case diagnoses and distilled global patterns in a dual-layer experience bank, and adapts the learned harness to each test case using retrieved experience without test-time labels, feedback, or additional search. In our evaluation across shell-agent, code-generation, and analytical-reasoning benchmarks, MemoHarness improves over the fixed harnesses we compare against and shows selective transfer to unseen suites and base models. Its additional context can also remain cost-competitive when much of the retrieved experience is cacheable. These results provide evidence that execution experience is a practical substrate for building agent harnesses that are more adaptive than a single static configuration, while leaving broader claims about statistical robustness and component attribution to future work."

## Six Editable Control Dimensions

harness는 다음 6개 차원으로 분해됨 (각 차원이 편집 가능):
1. context
2. tools
3. orchestration
4. **memory**
5. decoding
6. output handling

## Dual-Layer Experience Bank

- **Per-case diagnoses layer** — 사례별 진단/실행 결과 기록
- **Distilled global patterns layer** — 사례들을 추상화·응축한 교훈

추론 시점에 이 bank에서 검색해 케이스별 harness를 적응시킴. **테스트 타임 라벨, 피드백, 추가 탐색이 필요 없음**.

## 평가

- Shell-agent, code generation, analytical reasoning 벤치마크 패밀리에서 고정 harness baseline 대비 개선
- 보지 못한 suite/base model에 selective transfer 보고
- retrieved experience가 cacheable할 때 비용 경쟁력 유지

## 자기 한계 인정

저자: "broader claims about statistical robustness and component attribution are deferred to future work."

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md에 "메모리 프로젝트와 책임 중복" 항목으로 이미 등재. 본 프로젝트 책임경계의 핵심 사례. **memory**가 6개 harness 차원 중 하나라는 점은 메모리 기능을 harness 자체의 일부로 흡수하려는 시도이며, 이 경우 메모리 프로젝트는 (5) 다중 메트릭+노출 측정에서 memory-aware 메트릭을 별도로 두지 않아 가시성을 잃을 위험이 있다. dual-layer experience bank는 src-007(IAAR-Shanghai)의 episodic/semantic 분류와 직접 대응.

# 추후 검증 필요

- PDF 본문에서 memory 차원의 편집 인터페이스(어떤 필드가 노출되는지)
- per-case vs global 패턴의 캐시 정책
- "cacheable"의 정확한 정의 (KV-cache? prefix?)
