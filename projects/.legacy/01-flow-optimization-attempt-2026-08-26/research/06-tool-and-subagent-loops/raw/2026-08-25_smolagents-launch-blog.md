# Raw snapshot — Smolagents launch blog post

- URL: https://huggingface.co/blog/smolagents
- Fetched: 2026-08-25
- Source type: vendor-blog (Hugging Face)
- License: N/A

## Publication metadata
"Published December 31, 2024 ... By Aymeric Roucher, merve, Thomas Wolf, with +1203 co-authors."

## Agent definition (verbatim)
"AI Agents are programs where LLM outputs control the workflow."

## Multi-step agent loop (verbatim)
```python
memory = [user_defined_task]
while llm_should_continue(memory): # this loop is the multi-step part
    action = llm_get_next_action(memory) # this is the tool-calling part
    observations = execute_action(action)
    memory += [action, observations]
```

## Code agents rationale (verbatim)
"In a multi-step agent, at each step, the LLM can write an action, in the form of some calls to external tools. A common format (used by Anthropic, OpenAI, and many others) for writing these actions is generally different shades of 'writing actions as a JSON of tools names and arguments to use, which you then parse to know which tool to execute and with which arguments'.
Multiple research papers have shown that having the tool calling LLMs in code is much better. The reason for this is simply that we crafted our code languages specifically to be the best possible way to express actions performed by a computer. If JSON snippets were a better expression, JSON would be the top programming language and programming would be hell on earth."

## Code vs JSON advantages (verbatim)
"Writing actions in code rather than JSON-like snippets provides better:
- Composability: could you nest JSON actions within each other, or define a set of JSON actions to re-use later, the same way you could just define a python function?
- Object management: how do you store the output of an action like generate_image in JSON?
- Generality: code is built to express simply anything you can have a computer do.
- Representation in LLM training data: plenty of quality code actions is already included in LLMs' training data which means they're already trained for this!"

## Quick demo (verbatim)
```python
from smolagents import CodeAgent, DuckDuckGoSearchTool, HfApiModel
agent = CodeAgent(tools=[DuckDuckGoSearchTool()], model=HfApiModel())
agent.run("How many seconds would it take for a leopard at full speed to run through Pont des Arts?")
```

## Key claim for axis 06
This launch blog is the strongest public argument that **code-as-actions > JSON-as-actions** for tool positioning. It claims composability, object management, generality, and training-distribution fit as the four reasons. The ReAct-like memory loop (`memory += [action, observations]`) is exactly the "text-spliced tool result" positioning that Anthropic's appendix 2 calls out as a bad ACI, so this is an explicit disagreement between vendors about what the right tool-spec format is.