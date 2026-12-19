---
id: src-008
fetched_at: 2026-08-24T10:30:00Z
url: https://arxiv.org/abs/2603.03329
canonical_url: https://arxiv.org/html/2603.03329v1
source_type: paper
title: "AutoHarness: Improving LLM Agents by Automatically Synthesizing a Code Harness"
authors: ["Xinghua Lou", "Miguel Lázaro-Gredilla", "Antoine Dedieu", "Carter Wendelken", "Wolfgang Lehrach", "Kevin P. Murphy"]
organization: Google DeepMind (likely, based on author affiliations from WebSearch)
published_or_released: 2026-02-10
relevance_axes: ["03"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: "arxiv 초록 직접 발췌"
---

# 원문 발췌 / 본문

> In a recent Kaggle GameArena chess competition, 78% of Gemini-2.5-Flash losses were attributed to illegal moves. The authors demonstrate that Gemini-2.5-Flash can automatically synthesize a code harness through iterative code refinement given feedback from the game environment.

> Resulting harness eliminates illegal moves across 145 TextArena games, allowing the smaller model to surpass Gemini-2.5-Pro.

> The model can generate an entire policy in code, eliminating the need to use the LLM at decision time. This code-policy achieves higher average reward than Gemini-2.5-Pro and GPT-5.2-High on 16 TextArena 1-player games.

> Conclusion: "Using a smaller model to synthesize a custom code harness (or entire policy) can outperform a much larger model, while also being more cost effective."

# 우리 프로젝트와의 연결

> LANDSCAPE의 (1) atlas 공백에 강력한 증거를 더한다 — model보다 harness가 결정적일 수 있다는 점을 empirical로 보인다. CHILL, Harness-Bench의 위치 주장과 일치. 우리가 만들 atlas에서 "작은 모델 + 큰 harness" 와 "큰 모델 + 작은 harness" 의 Pareto-front를 그릴 때, 이 사례가 anchor.

# 추후 검증 필요

> - "iterative code refinement given feedback"의 구체적 루프(실행 → 위반 탐지 → patch) — 본문 3장 확인.
> - 145 게임에 대한 환경 카탈로그와 metric 정의 — 본문 Appendix 확인.
