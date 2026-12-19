---
id: src-005
fetched_at: 2026-08-24T10:30:00Z
url: https://arxiv.org/abs/2607.14159
canonical_url: https://arxiv.org/abs/2607.14159
source_type: paper
title: "MemoHarness: Agent Harnesses That Learn from Experience"
authors: ["Yue Huang", "Wenjie Wang", "Han Bao", "Yuchen Ma", "Xiaonan Luo", "Yi Nian", "Haomin Zhuuang", "Zheyuan Liu", "Yue Zhao", "Xiangliang Zhang"]
organization: unknown
published_or_released: 2026-07-14
relevance_axes: ["03"]
already_in_landscape: yes
duplicate_of:
reliability: primary
access_notes: "arxiv 초록 직접 발췌; 본문 pdf 검색으로 보강"
---

# 원문 발췌 / 본문

> An agent harness is the external control layer that turns a base LLM into an executable agent by managing context, tools, orchestration, memory, decoding, and output handling.

> MemoHarness decomposes the harness along the temporal flow of inference into six editable control dimensions, stores diagnoses and patterns in a dual-layer experience bank, and adapts to each test case using retrieved experience without test-time labels or feedback.

> Improvements over fixed harnesses across shell-agent, code-generation, and analytical-reasoning benchmarks, with selective transfer to unseen suites and base models.

# 우리 프로젝트와의 연결

> LANDSCAPE의 (1) atlas 공백에서 "harness를 어떤 차원으로 분해할 것인가"의 가장 명시적 분해(6 editable dimensions)를 우리 차원 후보 풀(pool)로 가져올 수 있다. 이는 우리가 만들 atlas schema의 평가 axis 후보군이기도 하다.

# 추후 검증 필요

> - 6 dimensions의 명시적 이름/정의 본문 3장에서 확인(현재 후보: context assembly, tool selection, generation configuration 외 3개).
> - dual-layer experience bank의 두 레이어 구분(replay bank vs parametric bank?) — 본문 확인.
