# Raw snapshot — LangGraph repo index (langchain-ai/langgraph)

- URL: https://github.com/langchain-ai/langgraph
- Fetched: 2026-08-25
- Source type: oss-repo
- License: MIT

## Top-level description (verbatim)
"Low-level orchestration framework for building stateful agents."

"Why use LangGraph? LangGraph provides low-level supporting infrastructure for any long-running, stateful workflow or agent:
- Durable execution — Build agents that persist through failures and can run for extended periods, automatically resuming from exactly where they left off.
- Human-in-the-loop — Seamlessly incorporate human oversight by inspecting and modifying agent state at any point during execution.
- Comprehensive memory — Create truly stateful agents with both short-term working memory for ongoing reasoning and long-term persistent memory across sessions.
- Debugging with LangSmith — Gain deep visibility into complex agent behavior with visualization tools that trace execution paths, capture state transitions, and provide detailed runtime metrics."

## Sub-agent guidance
"Deep Agents — Build agents that can plan, use subagents, and leverage file systems for complex tasks." (linked from docs.langchain.com/oss/python/deepagents/overview)

## Acknowledgements: "LangGraph is inspired by Pregel and Apache Beam. The public interface draws inspiration from NetworkX."

## Star/fork as of fetch
40.4k stars, 6.8k forks, 7,046 commits on main, MIT license.

## Key claim for axis 06
LangGraph's primitive is a stateful graph (nodes + edges) where messages are items in a typed state object. Sub-agents in LangGraph are realized as subgraphs whose state is either independently scoped or merged into the parent's state, depending on whether the developer uses a node with its own private StateGraph or invokes another graph as a tool. Tool specs are exposed to the model via LangChain's `bind_tools` / tool node pattern, where tool messages flow as `ToolMessage` items in the message list.