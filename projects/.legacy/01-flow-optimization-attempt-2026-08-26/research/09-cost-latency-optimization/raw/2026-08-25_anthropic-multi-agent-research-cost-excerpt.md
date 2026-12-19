# Raw snapshot — Anthropic "How we built our multi-agent research system" (cost-relevant excerpt)

- URL: https://www.anthropic.com/engineering/multi-agent-research-system
- fetched_at: 2026-08-25
- source_type: blog (Anthropic Engineering)
- recency: 2025-06-13
- license: vendor proprietary

## Headline (cost/latency axis)

"In our data, agents typically use about **4× more tokens** than chat interactions, and multi-agent systems use about **15× more tokens** than chats."

## Token-usage explains variance (BrowseComp)

> "In our analysis, three factors explained 95% of the performance variance in the BrowseComp evaluation ... We found that **token usage by itself explains 80% of the variance**, with the number of tool calls and the model choice as the two other explanatory factors."

Implication: more tokens → better performance on agentic browsing tasks. Suggests test-time compute is the dominant lever, not model size.

## Subagent compression (per-task cost)

> "Subagents facilitate compression by operating in parallel with their own context windows, exploring different aspects of the question simultaneously before condensing the most important tokens for the lead research agent."

Each subagent is given its own context window, does work, then returns a compressed summary (1k–2k tokens per subagent). The lead agent pays only for the compressed return, not the subagent's full internal tool history.

## Parallel tool calling impact

> "For speed, we introduced two kinds of parallelization: (1) the lead agent spins up 3-5 subagents in parallel rather than serially; (2) the subagents use 3+ tools in parallel. These changes cut research time by up to **90%** for complex queries."

→ Wall-clock latency reduction via parallel tool calls.

## Caching strategy

"Subagents also write to a Memory file to persist the research plan if the context window exceeds 200K tokens it will be truncated." — Anthropic uses filesystem persistence to survive the 200K truncation boundary.

## Architecture (orchestrator-worker)

- LeadResearcher (Opus 4): plans, spawns 2+ Subagents, evaluates, returns synthesized answer to user
- CitationAgent: post-processes citations
- Subagent: returns compressed findings (1k–2k tokens)

## Performance uplift

> "A multi-agent system with Claude Opus 4 as the lead agent and Claude Sonnet 4 subagents outperformed single-agent Claude Opus 4 by **90.2%** on our internal research eval."

## Tool improvements

> "This process for improving tool ergonomics resulted in a **40% decrease in task completion time** for future agents using the new description."

→ Tool description quality is a non-trivial latency lever.

## Trade-off explicit

> "For economic viability, multi-agent systems require tasks where the value of the task is high enough to pay for the increased performance."

Multi-agent is not a free optimization; it multiplies cost by 4–15× and requires a high-value task to justify.

## Evaluation methodology

- LLM-as-judge with rubric: factual accuracy, citation accuracy, completeness, source quality, tool efficiency
- Single LLM call producing 0.0–1.0 score + pass/fail — more consistent than multi-judge