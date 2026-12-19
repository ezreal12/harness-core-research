# Raw snapshot — Anthropic "How we built our multi-agent research system"

- URL: https://www.anthropic.com/engineering/multi-agent-research-system
- Fetched: 2026-08-25
- Source type: vendor-blog (engineering)
- License: N/A

## Publication metadata
"Published Jun 13, 2025 ... Written by Jeremy Hadfield, Barry Zhang, Kenneth Lien, Florian Scholz, Jeremy Fox, and Daniel Ford."

## Architecture (verbatim)
"Our Research system uses a multi-agent architecture with an orchestrator-worker pattern, where a lead agent coordinates the process while delegating to specialized subagents that operate in parallel.
[diagram] When a user submits a query, the lead agent analyzes it, develops a strategy, and spawns subagents to explore different aspects simultaneously. As shown in the diagram above, the subagents act as intelligent filters by iteratively using search tools to gather information, in this case on AI agent companies in 2025, and then returning a list of companies to the lead agent so it can compile a final answer."

## Specific tool-result placement (verbatim)
"Process diagram showing the complete workflow of our multi-agent Research system. When a user submits a query, the system creates a LeadResearcher agent that enters an iterative research process. The LeadResearcher begins by thinking through the approach and saving its plan to Memory to persist the context, since if the context window exceeds 200,000 tokens it will be truncated and it is important to retain the plan. It then creates specialized Subagents (two are shown here, but it can be any number) with specific research tasks. Each Subagent independently performs web searches, evaluates tool results using interleaved thinking, and returns findings to the LeadResearcher. The LeadResearcher synthesizes these results and decides whether more research is needed—if so, it can create additional subagents or refine its strategy. Once sufficient information is gathered, the system exits the research loop and passes all findings to a CitationAgent, which processes the documents and research report to identify specific locations for citations."

## Performance and cost (verbatim)
"Our internal evaluations show that multi-agent systems excel especially for breadth-first queries that involve pursuing multiple independent directions simultaneously. We found that a multi-agent system with Claude Opus 4 as the lead agent and Claude Sonnet 4 subagents outperformed single-agent Claude Opus 4 by 90.2% on our internal research eval.
...
Multi-agent systems work mainly because they help spend enough tokens to solve the problem. In our analysis, three factors explained 95% of the performance variance in the BrowseComp evaluation (which tests the ability of browsing agents to locate hard-to-find information). We found that token usage by itself explains 80% of the variance, with the number of tool calls and the model choice as the two other explanatory factors.
...
In our data, agents typically use about 4× more tokens than chat interactions, and multi-agent systems use about 15× more tokens than chats."

## Prompting lessons (verbatim headings)
1. Think like your agents.
2. Teach the orchestrator how to delegate.
3. Scale effort to query complexity.
4. Tool design and selection are critical.
5. Let agents improve themselves.
6. Start wide, then narrow down.
7. Guide the thinking process.
8. Parallel tool calling transforms speed and performance.

## Parallelism (verbatim)
"For speed, we introduced two kinds of parallelization: (1) the lead agent spins up 3-5 subagents in parallel rather than serially; (2) the subagents use 3+ tools in parallel. These changes cut research time by up to 90% for complex queries, allowing Research to do more work in minutes instead of hours while covering more information than other systems."

## Long-horizon memory trick (verbatim)
"Production agents often engage in conversations spanning hundreds of turns, requiring careful context management strategies. ... We implemented patterns where agents summarize completed work phases and store essential information in external memory before proceeding to new tasks. When context limits approach, agents can spawn fresh subagents with clean contexts while maintaining continuity through careful handoffs. Further, they can retrieve stored context like the research plan from their memory rather than losing previous work when reaching the context limit."

## Artifact subagent pattern (verbatim)
"Subagent output to a filesystem to minimize the 'game of telephone.' Direct subagent outputs can bypass the main coordinator for certain types of results, improving both fidelity and performance. Rather than requiring subagents to communicate everything through the lead agent, implement artifact systems where specialized agents can create outputs that persist independently. Subagents call tools to store their work in external systems, then pass lightweight references back to the coordinator. This prevents information loss during multi-stage processing and reduces token overhead from copying large outputs through conversation history. The pattern works particularly well for structured outputs like code, reports, or data visualizations where the subagent's specialized prompt produces better results than filtering through a general coordinator."

## Synchronous bottleneck (verbatim)
"Currently, our lead agents execute subagents synchronously, waiting for each set of subagents to complete before proceeding. This simplifies coordination, but creates bottlenecks in the information flow between agents. For instance, the lead agent can't steer subagents, subagents can't coordinate, and the entire system can be blocked while waiting for a single subagent to finish searching. Asynchronous execution would enable additional parallelism: agents working concurrently and creating new subagents when needed. But this asynchronicity adds challenges in result coordination, state consistency, and error propagation across the subagents."

## Key claim for axis 06
The Anthropic multi-agent research system is the canonical "tool spec + sub-agent re-composition" pattern in 2025 production:
- Tool specs are exposed to subagents; each subagent picks a subset based on the orchestrator's prompt
- Subagent results are condensed "findings" then returned to the orchestrator
- A separate CitationAgent post-processes the artifact
- Subagents can write artifacts to a filesystem and pass lightweight references back (the "game of telephone" mitigation)
- Subagents are spawned with "fresh contexts" to bypass context overflow; the plan is persisted in external Memory and re-read on resume

This is the strongest published reference for "tool result positions and sub-agent re-composition" in 2025.