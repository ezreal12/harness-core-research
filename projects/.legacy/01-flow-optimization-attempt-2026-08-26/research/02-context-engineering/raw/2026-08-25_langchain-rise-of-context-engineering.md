# LangChain — The rise of "context engineering"

- URL: https://blog.langchain.com/the-rise-of-context-engineering/
- fetched_at: 2026-08-25
- source_type: vendor-docs (blog)
- recency: 2025
- license: © LangChain
- axis: 02

## Key claims

**Published Jun 23, 2025. Author: Harrison Chase.**

### Definition (widely cited)

> Context engineering is building dynamic systems to provide the right information and tools in the right format such that the LLM can plausibly accomplish the task.

### Components of context engineering

> A system. Context can come from the developer of the application, the user, previous interactions, tool calls, or other external data.

> This system is dynamic. ... It is not just a static prompt.

> You need the right information. LLMs cannot read minds — you need to give them the right information.

> You need the right tools. ... Giving the LLM the right tools is just as important as giving it the right information.

> The format matters. ... A short but descriptive error message will go a lot further than a large JSON blob.

> Can it plausibly accomplish the task? ... Is it failing because you haven't given it the right information or tools? Or does it have all the right information and it just messed up?

### Examples of good context engineering

- Tool use — formatted for LLMs
- Short term memory — summarization of long conversations
- Long term memory — fetch user preferences from previous conversations
- Prompt Engineering — clear instructions in the prompt
- Retrieval — fetch and insert dynamically

### LangGraph enabling

> With LangGraph, you can control everything. You decide what steps are run. You decide exactly what goes into your LLM. You decide where you store the outputs. You control everything.

### LangSmith helping

> LangSmith lets you see all the steps that happen in your agent. ... lets you see the exact inputs and outputs to the LLM. ... This includes what tools the LLM has access to.

### Header image credit

> Header image from Dex Horthy on Twitter.

References **12-Factor Agents** (HumanLayer): "own your prompts", "own your context building".
