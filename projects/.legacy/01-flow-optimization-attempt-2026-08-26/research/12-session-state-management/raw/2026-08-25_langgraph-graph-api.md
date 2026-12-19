# LangGraph Graph API (LangGraph docs) — for session/branch primitives

- URL: https://docs.langchain.com/oss/python/langgraph/graph-api
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown (LangChain docs)
- axis: 12 — session-state-management

## Key passages for axis 12

### Typed state with reducer
> "The first thing you do when you define a graph is define the State of the graph. The State consists of the schema of the graph as well as reducer functions which specify how to apply updates to the state. The schema of the State will be the input schema to all Nodes and Edges in the graph."

> "All Nodes will emit updates to the State which are then applied using the specified reducer function."

### `add_messages` reducer for resumable message history
> "In many cases, it is helpful to store prior conversation history as a list of messages in your graph state. ... If you don't specify a reducer, every state update will overwrite the list of messages with the most recently provided value. If you wanted to simply append messages to the existing list, you could use `operator.add` as a reducer.
>
> However, you might also want to manually update messages in your graph state (e.g. human-in-the-loop). If you were to use `operator.add`, the manual state updates you send to the graph would be appended to the existing list of messages, instead of updating existing messages. To avoid that, you need a reducer that can keep track of message IDs and overwrite existing messages, if updated. To achieve this, you can use the prebuilt `add_messages` function. For brand new messages, it will simply append to existing list, but it will also handle the updates for existing messages correctly."

### `MessagesState` — typical conversation state schema
> "Since having a list of messages in your state is so common, there exists a prebuilt state called `MessagesState` which makes it easy to use messages. `MessagesState` is defined with a single `messages` key which is a list of `AnyMessage` objects and uses the `add_messages` reducer."

### Re-execution idempotency + thread checkpoint
> "When you compile with a checkpointer, LangGraph saves checkpoints at super-step boundaries, not mid-function inside a node. If execution stops and later resumes (for example after an interrupt or a retry), the affected node runs again from the start of its function."
> "Idempotency. Design node logic so re-execution does not corrupt state."

### Interrupt + resume pattern
> "First run - hits the interrupt and pauses. Resume with a value - the interrupt() call returns 'yes'."

### Command primitive (state + flow combined)
> "[`Command`] accepts four parameters:
> - update: Apply state updates
> - goto: Navigate to specific nodes
> - graph: Target a parent graph when navigating from subgraphs
> - resume: Provide a value to resume execution after an interrupt"

### Branching: subgraph + Command.PARENT
> "If you are using subgraphs, you can navigate from a node within a subgraph to a different node in the parent graph by specifying `graph=Command.PARENT` in Command."

### Resume with input
> "To continue a conversation on an existing thread, pass a plain input dict: graph.invoke({...}, config)."

### Migration rules (= "what does the session metadata tolerate?")
> "For threads at the end of the graph (i.e. not interrupted) you can change the entire topology of the graph (i.e. all nodes and edges, remove, add, rename, etc)
> For threads currently interrupted, we support all topology changes other than renaming / removing nodes
> State keys that are renamed lose their saved state in existing threads"

### Per-node caching with TTL + key
> "Each cache policy supports: key_func used to generate a cache key based on the input to a node, which defaults to a hash of the input with pickle. ttl, the time to live for the cache in seconds."

### Node metadata: langgraph_step
> "The current step counter is accessible in `config['metadata']['langgraph_step']`. ... RemainingSteps is a managed value that tracks how many steps remain before hitting the recursion limit."
