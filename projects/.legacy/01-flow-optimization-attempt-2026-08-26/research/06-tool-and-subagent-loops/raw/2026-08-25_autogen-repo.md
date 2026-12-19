# Raw snapshot — AutoGen repo (microsoft/autogen)

- URL: https://github.com/microsoft/autogen
- Fetched: 2026-08-25
- Source type: oss-repo
- License: CC-BY-4.0 (docs) / MIT (code)

## Status (verbatim)
"AutoGen is now in maintenance mode. It will not receive new features or enhancements and is community managed going forward.
New users should start with Microsoft Agent Framework. Existing users are encouraged to migrate using the AutoGen → Microsoft Agent Framework migration guide."

## Sub-agent composition (verbatim — AgentTool example)
```python
from autogen_agentchat.agents import AssistantAgent
from autogen_agentchat.tools import AgentTool
from autogen_ext.models.openai import OpenAIChatCompletionClient

math_agent = AssistantAgent("math_expert", model_client=model_client, system_message="You are a math expert.", ...)
math_agent_tool = AgentTool(math_agent, return_value_as_last_message=True)

agent = AssistantAgent("assistant", system_message="You are a general assistant. Use expert tools when needed.",
                     model_client=model_client, tools=[math_agent_tool, chemistry_agent_tool], max_tool_iterations=10)
```

## Tool positioning (verbatim — MCP server example)
```python
server_params = StdioServerParams(command="npx", args=["@playwright/mcp@latest", "--headless"],)
async with McpWorkbench(server_params) as mcp:
    agent = AssistantAgent("web_browsing_assistant", model_client=model_client, workbench=mcp, ...)
```

## Multi-agent architecture (verbatim)
"The autogen framework uses a layered and extensible design.
- Core API implements message passing, event-driven agents, and local and distributed runtime ...
- AgentChat API implements a simpler but opinionated API for rapid prototyping ... supports common multi-agent patterns such as two-agent chat or group chats.
- Extensions API enables first- and third-party extensions ...
Example: Magentic-One is a state-of-the-art multi-agent team built using AgentChat API and Extensions API that can handle a variety of tasks that require web browsing, code execution, and file handling."

## Key claim for axis 06
AutoGen's AgentTool is the canonical pattern for "sub-agent as tool" — when a parent invokes the sub-agent tool, the sub-agent runs its own loop and the parent's tool result slot receives either the final message (`return_value_as_last_message=True`) or the full chat history. Tools are bound via the `workbench` (e.g., `McpWorkbench`) abstraction; an agent's tool list is declared on construction. Sub-agents are first-class, addressable, message-passing entities.