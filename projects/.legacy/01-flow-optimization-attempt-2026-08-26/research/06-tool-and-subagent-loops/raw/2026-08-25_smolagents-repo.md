# Raw snapshot — Smolagents repo (huggingface/smolagents)

- URL: https://github.com/huggingface/smolagents
- Fetched: 2026-08-25
- Source type: oss-repo
- License: Apache-2.0

## Top-level description (verbatim)
"smolagents is a library that enables you to run powerful agents in a few lines of code. It offers:
- Simplicity: the logic for agents fits in ~1,000 lines of code ...
- First-class support for Code Agents. Our CodeAgent writes its actions in code (as opposed to 'agents being used to write code'). To make it secure, we support executing in sandboxed environments via Blaxel, E2B, Modal, or Docker.
- Hub integrations: you can share/pull tools or agents to/from the Hub for instant sharing of the most efficient agents!
- Model-agnostic: smolagents supports any LLM ...
- Modality-agnostic: Agents support text, vision, video, even audio inputs!
- Tool-agnostic: you can use tools from any MCP server, from LangChain, you can even use a Hub Space as a tool."

## Code Agent flow (verbatim — Mermaid in README)
```
flowchart TB
    Task[User Task] -->|Add task to agent.memory| Memory[agent.memory]
    subgraph ReAct[ReAct loop]
        Memory -->|Memory as chat messages| Generate[Generate from agent.model]
        Generate -->|Parse output to extract code action| Execute[Execute Code action - Tool calls are written as functions]
        Execute -->|No call to 'final_answer' tool => Store execution logs in memory and keep running| Memory
    end
    Execute -->|Call to 'final_answer' tool| Answer[Return the argument given to 'final_answer']
```

## Code-as-actions rationale (verbatim)
"Writing actions as code snippets is demonstrated to work better than the current industry practice of letting the LLM output a dictionary of the tools it wants to call: uses 30% fewer steps (thus 30% fewer LLM calls) and reaches higher performance on difficult benchmarks. ... Alongside CodeAgent, we also provide the standard ToolCallingAgent which writes actions as JSON/text blobs. You can pick whichever style best suits your use case."

## Multi-agent hierarchies (verbatim)
"We also have multi-agent hierarchies, import from tool collections, remote code execution, vision models..."

## Quick demo (verbatim)
```python
from smolagents import CodeAgent, WebSearchTool, InferenceClientModel
model = InferenceClientModel()
agent = CodeAgent(tools=[WebSearchTool()], model=model, stream_outputs=True)
agent.run("How many seconds would it take for a leopard at full speed to run through Pont des Arts?")
```

## Key claim for axis 06
Smolagents realizes the ReAct pattern but with tool calls expressed as Python function calls inside a single code block — the system prompt describes the available tools as Python functions and the agent emits a code block. Tool results are returned to the model as execution logs (stdout, return values) appended to the conversation memory. This is the most "text-spliced" positioning of all three (vs. OpenAI structured and Anthropic content-block structured).