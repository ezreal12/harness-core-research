# Raw snapshot — LangGraph Graph API overview

- URL: https://docs.langchain.com/oss/python/langgraph/graph-api
- Fetched: 2026-08-25
- Source type: oss-docs
- License: MIT

## Three components (verbatim)
"At its core, LangGraph models agent workflows as graphs. You define the behavior of your agents using three key components:
1. State: A shared data structure that represents the current snapshot of your application. It can be any data type, but is typically defined using a shared state schema.
2. Nodes: Functions that encode the logic of your agents. They receive the current state as input, perform some computation or side-effect, and return an updated state.
3. Edges: Functions that determine which Node to execute next based on the current state. They can be conditional branches or fixed transitions."

## Message-passing algorithm (verbatim)
"LangGraph's underlying graph algorithm uses message passing to define a general program. When a Node completes its operation, it sends messages along one or more edges to other node(s). These recipient nodes then execute their functions, pass the resulting messages to the next set of nodes, and the process continues. Inspired by Google's Pregel system, the program proceeds in discrete 'super-steps.'
A super-step can be considered a single iteration over the graph nodes. Nodes that run in parallel are part of the same super-step, while nodes that run sequentially belong to separate super-steps."

## Reducers (verbatim)
"Reducers are key to understanding how updates from nodes are applied to the State. Each key in the State has its own independent reducer function. If no reducer function is explicitly specified then it is assumed that all updates to that key should override it. ... Every reducer is a binary function with two positional arguments: Left argument: The current value already stored in state for that key. Right argument: The update for that key returned by a node."

## Default reducer (verbatim)
"The default reducer ignores the left argument and replaces the state value with the right argument."

## Messages and add_messages (verbatim)
"Since having a list of messages in your state is so common, there exists a prebuilt state called MessagesState which makes it easy to use messages. MessagesState is defined with a single messages key which is a list of AnyMessage objects and uses the add_messages reducer."

## Send (verbatim)
"To support this design pattern, LangGraph supports returning Send objects from conditional edges. Send takes two arguments: first is the name of the node, and second is the state to pass to that node."

## Command (verbatim)
"Command is a versatile primitive for controlling graph execution. It accepts four parameters: update: Apply state updates (similar to returning updates from a node). goto: Navigate to specific nodes (similar to conditional edges). graph: Target a parent graph when navigating from subgraphs. resume: Provide a value to resume execution after an interrupt."

## Subgraph re-composition (verbatim, Command.graph)
"If you are using subgraphs, you can navigate from a node within a subgraph to a different node in the parent graph by specifying graph=Command.PARENT in Command:
return Command(update={"foo": "bar"}, goto="other_subgraph", graph=Command.PARENT)
...
This is particularly useful when implementing multi-agent handoffs."

## Key claim for axis 06
LangGraph is the canonical "sub-agent via subgraph" implementation. Each subgraph has its own state and reducer for its messages channel (typically `add_messages`); the parent's reducer for a shared key determines how subgraph outputs flow back into the parent context. `Command(goto=..., graph=Command.PARENT)` is the explicit re-composition primitive: a subgraph node returns to a specific node in the parent and updates a state channel, with a reducer deciding whether to append, replace, or summarize. This is the most explicit, well-typed sub-agent re-composition interface among the surveyed frameworks.