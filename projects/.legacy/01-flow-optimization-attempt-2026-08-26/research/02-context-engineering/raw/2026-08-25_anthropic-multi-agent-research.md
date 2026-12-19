# Anthropic — How we built our multi-agent research system

- URL: https://www.anthropic.com/engineering/multi-agent-research-system
- fetched_at: 2026-08-25
- source_type: vendor-docs (engineering blog)
- recency: 2025
- license: © Anthropic
- axis: 02 (also relevant to axes 06 and 07)

## Key claims

**Published Jun 13, 2025. Authors: Jeremy Hadfield, Barry Zhang, Kenneth Lien, Florian Scholz, Jeremy Fox, Daniel Ford.**

### Sub-agent compression rationale

> The essence of search is compression: distilling insights from a vast corpus. Subagents facilitate compression by operating in parallel with their own context windows, exploring different aspects of the question simultaneously before condensing the most important tokens for the lead research agent. Each subagent also provides separation of concerns — distinct tools, prompts, and exploration trajectories — which reduces path dependency and enables thorough, independent investigations.

### Performance result

> A multi-agent system with Claude Opus 4 as the lead agent and Claude Sonnet 4 subagents outperformed single-agent Claude Opus 4 by 90.2% on our internal research eval.

### Token usage scaling

> In our analysis, three factors explained 95% of the performance variance in the BrowseComp evaluation. We found that token usage by itself explains 80% of the variance, with the number of tool calls and the model choice as the two other explanatory factors.

> In practice, these architectures burn through tokens fast. In our data, agents typically use about 4× more tokens than chat interactions, and multi-agent systems use about 15× more tokens than chats.

### Prompting principles

1. Think like your agents.
2. Teach the orchestrator how to delegate.
3. Scale effort to query complexity.
4. Tool design and selection are critical.
5. Let agents improve themselves.
6. Start wide, then narrow down.
7. Guide the thinking process.
8. Parallel tool calling transforms speed and performance.

### Long-horizon context management

> When context limits approach, agents can spawn fresh subagents with clean contexts while maintaining continuity through careful handoffs. Further, they can retrieve stored context like the research plan from their memory rather than losing previous work when reaching the context limit.

### Artifact pattern

> Rather than requiring subagents to communicate everything through the lead agent, implement artifact systems where specialized agents can create outputs that persist independently. Subagents call tools to store their work in external systems, then pass lightweight references back to the coordinator.

### Synchronous bottleneck

> Currently, our lead agents execute subagents synchronously, waiting for each set of subagents to complete before proceeding. This simplifies coordination, but creates bottlenecks in the information flow between agents.
