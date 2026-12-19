# Raw snapshot — Snell et al. "Scaling LLM Test-Time Compute Optimally" (2024)

- URL: https://arxiv.org/abs/2408.03314
- fetched_at: 2026-08-25
- source_type: paper (arXiv preprint)
- recency: 2024-08-06
- license: CC BY 4.0

## Headline

"Enabling LLMs to improve their outputs by using more test-time computation is a critical step towards building generally self-improving agents that can operate on open-ended natural language."

## Key finding (cost-relevant)

> "Using this compute-optimal strategy, we can improve the efficiency of test-time compute scaling by **more than 4×** compared to a best-of-N baseline. Additionally, in a FLOPs-matched evaluation, we find that on problems where a smaller base model attains somewhat non-trivial success rates, test-time compute can be used to **outperform a 14× larger model**."

## Two mechanisms analyzed

1. Searching against dense, process-based verifier reward models
2. Updating the model's distribution over a response adaptively, given the prompt at test time

→ Best-of-N (rejection sampling) is the baseline; compute-optimal allocation is better.

## Why it matters for the project

- Establishes that **test-time compute allocation** is a primary lever for cost-vs-quality in agentic tasks
- Different prompts have different optimal compute allocation (per-prompt difficulty matters)
- "Outperform a 14× larger model" by spending compute more wisely = potential to substitute for an expensive model with a cheaper model + more compute
- Aligns with Anthropic's finding that token usage explains 80% of BrowseComp variance

## Cross-axis links

- Axis 09 (cost): "Compute-optimal scaling" is a cost optimization that beats Best-of-N by 4×
- Axis 02 (context engineering): per-prompt difficulty determines optimal context size
- Axis 06 (tool/subagent loops): process-based verifier is essentially a tool-call loop

## Limitations / context

- Published 2024-08; does not cover EAGLE-3 (2025), DeepSeek's GRPO, or modern reasoning models like o3 / Sonnet 4.5 thinking
- The "4× improvement" is in FLOPs-matched comparison; in actual API costs the multiple may differ (token-cost vs FLOP-cost diverges when batching is involved)