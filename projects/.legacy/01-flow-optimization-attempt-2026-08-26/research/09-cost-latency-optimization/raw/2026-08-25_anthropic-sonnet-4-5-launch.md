# Raw snapshot — Anthropic Claude Sonnet 4.5 launch blog (cost-relevant)

- URL: https://www.anthropic.com/news/claude-sonnet-4-5
- fetched_at: 2026-08-25
- source_type: blog (vendor)
- recency: 2025-09-29
- license: vendor proprietary

## Headline (cost)

"Pricing remains the same as Claude Sonnet 4, at **$3/$15 per million tokens**."

(Input/output; cache write $3.75, cache read $0.30 — per the pricing page.)

## Customer-reported cost / quality improvements

- **Figma Make**: edit capabilities moved from 9% error rate on Sonnet 4 to **0%** on internal code-editing benchmark
- **Hai security agents**: average vulnerability intake time **-44%** with **+25% accuracy**
- **Devin**: planning performance **+18%**, end-to-end eval scores **+12%** — "biggest jump since Sonnet 3.6"
- **GitHub Copilot**: "significant improvements in multi-step reasoning and code comprehension"
- **iManage**: "state of the art on the most complex litigation tasks"

## Latency claim

> "We've observed it maintaining focus for more than 30 hours on complex, multi-step tasks."

Combined with parallel tool calling improvements (Sonnet 4.5 cited as "surprisingly efficient at maximizing actions per context window through parallel tool execution, for example running multiple bash commands at once").

## Methodology footnote (verifiable cost-relevant)

> "SWE-bench Verified: All Claude results were reported using a simple scaffold with two tools — bash and file editing via string replacements. We report 77.2%, which was averaged over 10 trials, no test-time compute, and 200K thinking budget on the full 500-problem SWE-bench Verified dataset."

→ Methodology notes are unusually transparent; useful for axis 10 eval-benchmark comparison.

## Parallel tool calling as latency lever (cross-axis to 06)

> "It's surprisingly efficient at maximizing actions per context window through parallel tool execution, for example running multiple bash commands at once." (Jeff Wang, CEO, Windsurf/Devin)

→ Parallel tool calls = the modern default for agent latency reduction. Single-tool loops (the original ReAct pattern) are now an anti-pattern for production agents.