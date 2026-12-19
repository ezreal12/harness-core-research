# Raw snapshot: LangChain overview (vendor docs)
- URL: https://docs.langchain.com/oss/python/langchain/overview
- Fetched: 2026-08-25
- Format: vendor-docs
- License: © LangChain

# LangChain overview

> LangChain provides create_agent: a minimal, highly configurable agent harness. Compose exactly the agent your use case needs from model, tools, prompt, and middleware.

**Agent = Model + Harness.** LangChain provides `create_agent`: a minimal, highly configurable harness. The harness is everything around the model loop: the prompt, the tools, and any middleware that shapes behavior.

## LangChain vs. LangGraph vs. Deep Agents

- **Deep Agents** — for a "batteries-included" agent with automatic context compression, virtual filesystem, subagent-spawning. Built on LangChain agents.
- **LangChain** (`create_agent`) — for a highly customizable harness.
- **LangGraph** — low-level orchestration framework for advanced needs.

## Create an agent (example)

```python
from langchain.agents import create_agent

def get_weather(city: str) -> str:
    """Get weather for a given city."""
    return f"It's always sunny in {city}!"

agent = create_agent(
    model="openai:gpt-5.5",
    tools=[get_weather],
    system_prompt="You are a helpful assistant",
)

result = agent.invoke({"messages": [{"role": "user", "content": "What's the weather in San Francisco?"}]})
```

## Core benefits

- Standard model interface
- Highly configurable harness
- Built on top of LangGraph
- Debug with LangSmith

## Note

LangChain v1 deprecated the old `langchain.memory` module's standalone classes. The current recommended path is `langgraph` for state persistence (checkpointer + store). See LangGraph memory docs entry.