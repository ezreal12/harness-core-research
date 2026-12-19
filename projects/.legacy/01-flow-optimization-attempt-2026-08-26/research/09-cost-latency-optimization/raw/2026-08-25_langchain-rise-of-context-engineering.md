# Raw snapshot — LangChain "The rise of context engineering" (cost-relevant excerpt)

- URL: https://blog.langchain.com/the-rise-of-context-engineering/
- fetched_at: 2026-08-25
- source_type: blog (LangChain)
- recency: 2025-06-23
- license: vendor proprietary (LangChain blog)

## Headline (definition)

"Context engineering is building dynamic systems to provide the right information and tools in the right format such that the LLM can plausibly accomplish the task."

## Breakdown

- "Context engineering is a **system**" — multiple sources (developer, user, history, tools, external data)
- "This system is **dynamic**" — not static prompts
- "You need the **right information**"
- "You need the **right tools**"
- "The **format** matters"
- "Can it plausibly accomplish the task?" — sanity-check the prompt's sufficiency

## Why it matters for cost

> "Most of the time when an agent is not performing reliably the underlying cause is that the appropriate context, instructions and tools have not been communicated to the model."

→ A well-context-engineered system uses fewer total tokens to reach the same accuracy than a poorly-context-engineered one. This directly lowers cost.

## Cost-driving failure modes

1. Under-context: model lacks needed info → must call tools to get it → tool calls cost input/output tokens
2. Over-context: model gets irrelevant info → wastes context window → either dilutes attention or forces compaction (which itself costs tokens)

## LangGraph / LangSmith as context-engineering infrastructure

> "When we built LangGraph, we built it with the goal of making it the most controllable agent framework. This also allows it to perfectly enable context engineering."

→ The framework's value proposition is "you decide exactly what goes into your LLM." This is what makes the cost of each turn attributable.

## "Communication is all you need"

Links to a precursor LangChain blog ("Communication is all you need") arguing the same thing — most agent failures are communication failures, not capability failures.

## Related content (from the page)

- Why managed agents are the next big thing
- What does it mean to "own your intelligence"?
- Wiki Memory (June 2026)

## Cross-axis links

- Axis 02 (context-engineering): this is the canonical LangChain voice for context engineering
- Axis 09 (cost): per-token cost attribution requires knowing what goes into the LLM
- Axis 06 (tool/subagent loops): tool spec is part of context; subagent results are context