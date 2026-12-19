# Raw snapshot: langchain-ai/langgraph (OSS repo)
- URL: https://github.com/langchain-ai/langgraph
- Fetched: 2026-08-25
- Format: oss-repo
- License: MIT
- Stars: 40.4k, Forks: 6.8k

# LangGraph

Low-level orchestration framework for building, managing, and deploying long-running, stateful agents.

## Why use LangGraph?

LangGraph provides low-level supporting infrastructure for any long-running, stateful workflow or agent:

- **Durable execution** — Build agents that persist through failures and can run for extended periods, automatically resuming from exactly where they left off.
- **Human-in-the-loop** — Seamlessly incorporate human oversight by inspecting and modifying agent state at any point during execution.
- **Comprehensive memory** — Create truly stateful agents with both **short-term working memory** for ongoing reasoning and **long-term persistent memory** across sessions.
- **Debugging with LangSmith** — Deep visibility into complex agent behavior with visualization tools that trace execution paths, capture state transitions, and provide detailed runtime metrics.
- **Production-ready deployment** — Deploy sophisticated agent systems confidently with scalable infrastructure designed to handle the unique challenges of stateful, long-running workflows.

Tip: For developing, debugging, and deploying AI agents and LLM applications, see LangSmith.

## LangGraph ecosystem

- Deep Agents — Build agents that can plan, use subagents, leverage file systems
- LangChain — Integrations and composable components
- LangSmith — Agent evals and observability
- LangSmith Deployment

## Acknowledgements

LangGraph is inspired by Pregel and Apache Beam. The public interface draws inspiration from NetworkX. LangGraph is built by LangChain Inc, the creators of LangChain, but can be used without LangChain.