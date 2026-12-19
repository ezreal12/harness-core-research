# Raw snapshot — Cognition "Don't Build Multi-Agents" (cost-relevant excerpt)

- URL: https://www.cognition.ai/blog/dont-build-multi-agents
- fetched_at: 2026-08-25
- source_type: blog (Cognition / Walden Yan)
- recency: 2025-06-12
- license: vendor proprietary (Cognition blog content)

## Headline

A counter-position to Anthropic's multi-agent thesis. Argues that **single-threaded** agents with compression are more reliable than multi-agent fan-out.

## Principles

1. "Share context, and share full agent traces, not just individual messages"
2. "Actions carry implicit decisions, and conflicting decisions carry bad results"

## Why the principles matter for cost

> "It is very fragile. The key failure point is this: Suppose your Task is 'build a Flappy Bird clone'. This gets divided into Subtask 1 'build a moving game background with green pipes and hit boxes' and Subtask 2 'build a bird that you can move up and down'. It turns out subagent 1 actually mistook your subtask and started building a background that looks like Super Mario Bros."

Failed multi-agent work = the cost is still paid but the output is bad. → unit economics worse than single-threaded with compression.

## Recommended architecture

"In this world, we introduce a new LLM model whose key purpose is to compress a history of actions & conversation into key details, events, and decisions. This is *hard to get right.*"

- One long-running single-thread agent + a separate compression model
- "Depending on the domain, you might even consider fine-tuning a smaller model (this is in fact something we've done at Cognition)"

## Edit Apply Models (history)

"In 2024, many models were really bad at editing code. A common practice among coding agents, IDEs, app builders, etc. (including Devin) was to use an 'edit apply model'." — Multi-model orchestration pattern that has since been folded back into a single model call.

## Claude Code Subagents (cited as simple)

"As of June 2025, Claude Code is an example of an agent that spawns subtasks. However, it never does work in parallel with the subtask agent, and the subtask agent is usually only tasked with answering a question, not writing any code."

→ "the subtask agent lacks context from the main agent that would otherwise be needed to do anything beyond answering a well-defined question. And if they were to run multiple parallel subagents, they might give conflicting responses, resulting in the reliability issues."

Cost-relevant: Claude Code's subagents are usually read-only / Q&A, not full parallel workers. This avoids the context-coordination tax.

## Conclusion relevant to our project

- Anthropic and Cognition agree multi-agent amplifies cost (4–15× per Anthropic, "burned tokens fast" per Cognition)
- Anthropic accepts the cost for high-value research tasks; Cognition argues it's almost never worth it
- For FlowProbe: the choice of multi-agent vs single-thread is a per-task cost/quality trade that should be measured, not assumed

## Linked reads

- [1] anthropic.com/engineering/building-effective-agents
- [2] openai.com/business-guides-and-resources/a-practical-guide-to-building-agents.pdf
- [3] arxiv.org/abs/2304.03442 (Generative Agents)
- [4] github.com/FoundationAgents/MetaGPT