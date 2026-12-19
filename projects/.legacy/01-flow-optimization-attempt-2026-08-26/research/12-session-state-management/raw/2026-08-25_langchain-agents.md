# LangChain Agents (create_agent + thread_id resume)

- URL: https://docs.langchain.com/oss/python/langchain/agents
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown (LangChain docs)
- axis: 12 — session-state-management

## Key passages for axis 12

### Agent = Model + Harness
> "An agent is a model calling tools in a loop until a given task is complete.
>
> A harness is everything around that loop: the prompt, the tools, and any middleware that shapes the model's behavior.
>
> Agent = Model + Harness. The job of a harness: get the model the right context at the right time for the given task."

### AgentState: typed, append-only messages; resumable
> "Every agent manages its execution context through `AgentState`, a typed dictionary that holds the current conversation history and any custom fields your tools and middleware need.
>
> The built-in field is:
>
> | Field      | Type                | Description                                                                                                |
> | ---------- | ------------------- | ---------------------------------------------------------------------------------------------------------- |
> | `messages` | `list[BaseMessage]` | The full conversation history for the current thread. Append-only: new messages are added, never replaced. |
>
> `AgentState` is also the type signature for every node-style middleware hook (`before_model`, `after_model`, and similar). Hooks receive the current state and can return a dict of updates to merge back into it."

### Thread ID + checkpointer = resumable session
> "All agents include a sequence of messages in their state; to invoke the agent, pass a new message along with a `thread_id` so the agent can persist and resume conversation history:
>
> ```python
> from langchain.agents import create_agent
> from langchain_core.utils.uuid import uuid7
> from langgraph.checkpoint.memory import InMemorySaver
>
> agent = create_agent(
>     model="anthropic:claude-sonnet-4-6",
>     tools=[],
>     checkpointer=InMemorySaver(),
> )
>
> config = {"configurable": {"thread_id": str(uuid7())}}
> result = agent.invoke({...}, config=config)
> ```
> 
> Persisting conversation history with `thread_id` requires the agent to be configured with a [checkpointer]. When deployed on LangSmith, a checkpointer is provisioned automatically. Locally, pass one explicitly, for example `create_agent(..., checkpointer=InMemorySaver())`."

### `thread_id` scopes conversation, `context` is per-run
> "`thread_id` scopes the conversation (message history, checkpoints), while `context` carries per-run data your tools and middleware read at invocation time. Both are commonly passed together."

### Deep Agents pre-built = off-the-shelf long-running harness
> "`create_deep_agent` pre-assembles this stack for long-running coding and research tasks (filesystem, summarization, subagents, and prompt caching included by default)."

### SummarizationMiddleware = long-horizon context compressor
> "Every model call has a fixed context window. As an agent runs, that window fills with accumulating history, tool results, and intermediate steps. Summarization compresses history before overflow hits; memory loads persistent instructions at startup so knowledge carries across sessions; skills surface domain knowledge on demand rather than loading everything upfront.
>
> ```python
> from deepagents.backends import StateBackend
> from deepagents.middleware import FilesystemMiddleware, MemoryMiddleware, SkillsMiddleware, SummarizationMiddleware
>
> backend = StateBackend()
> model = "anthropic:claude-sonnet-4-6"
>
> agent = create_agent(
>     model=model,
>     tools=[search],
>     middleware=[
>         FilesystemMiddleware(backend=backend),
>         SummarizationMiddleware(model=model, backend=backend),
>         MemoryMiddleware(backend=backend, sources=["./AGENTS.md"]),
>         SkillsMiddleware(backend=backend, sources=["./skills/"]),
>     ],
> )
> ```"

### Sub-agents run with isolated context windows
> "Delegation lets the main agent break work into pieces, hand them to subagents that each run in their own isolated context, and stay focused on coordination rather than execution. Work can run in parallel; the main agent's context stays clean."
