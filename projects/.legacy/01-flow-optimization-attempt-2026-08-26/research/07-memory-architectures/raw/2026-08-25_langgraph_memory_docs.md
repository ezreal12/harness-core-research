# Raw snapshot: LangGraph — Memory overview (vendor docs)
- URL: https://docs.langchain.com/oss/python/langgraph/memory
- Fetched: 2026-08-25
- Format: vendor-docs
- License: © LangChain

# Memory overview

Memory is a system that remembers information about previous interactions. For AI agents, memory is crucial because it lets them remember previous interactions, learn from feedback, and adapt to user preferences.

This conceptual guide covers two types of memory, based on their recall scope:

- **Short-term memory**, or thread-scoped memory, tracks the ongoing conversation by maintaining message history within a session. LangGraph manages short-term memory as a part of your agent's state. State is persisted to a database using a checkpointer so the thread can be resumed at any time. Short-term memory updates when the graph is invoked or a step is completed, and the State is read at the start of each step.
- **Long-term memory** stores user-specific or application-level data across sessions and is shared *across* conversational threads. It can be recalled *at any time* and *in any thread*. Memories are scoped to any custom namespace, not just within a single thread ID. LangGraph provides stores to let you save and recall long-term memories.

## Short-term memory

LangGraph manages short-term memory as part of the agent's state, persisted via thread-scoped checkpoints. This state can normally include the conversation history along with other stateful data, such as uploaded files, retrieved documents, or generated artifacts.

Long conversations pose a challenge to today's LLMs. A full history may not fit inside an LLM's context window, resulting in an irrecoverable error. Even if your LLM supports the full context length, most LLMs still perform poorly over long contexts. They get "distracted" by stale or off-topic content, all while suffering from slower response times and higher costs.

## Long-term memory — Three memory types

| Memory Type | What is Stored | Human Example | Agent Example |
| --- | --- | --- | --- |
| Semantic | Facts | Things I learned in school | Facts about a user |
| Episodic | Experiences | Things I did | Past agent actions |
| Procedural | Instructions | Instincts or motor skills | Agent system prompt |

These types are inspired by human memory and the CoALA paper (arxiv 2309.02427).

### Semantic memory

Managed as either:

#### Profile
A single, continuously updated "profile" (JSON document) of well-scoped information about a user, organization, or agent. Memory update = ask the model to generate a new profile (or JSON patch). Can become error-prone as profile grows — may benefit from splitting into multiple documents or strict decoding.

#### Collection
A collection of documents that are continuously updated and extended. Each memory can be more narrowly scoped and easier to generate — less likely to lose information. But model must now *delete* or *update* existing items (Trustcall package addresses this).

### Episodic memory

Often implemented through few-shot example prompting. Few-shot learning lets you "program" your LLM by updating the prompt with input-output examples.

### Procedural memory

Combination of model weights, agent code, and agent's prompt. Most commonly modified by agents via **Reflection** or meta-prompting — refining own instructions based on feedback.

## Writing memories — two primary methods

- **In the hot path**: e.g., ChatGPT uses a `save_memories` tool to upsert memories as content strings. Reference: https://openai.com/index/memory-and-new-controls-for-chatgpt/
- **In the background**: separate background task; common strategies = cron schedule, time-based, manual trigger.

## Memory storage

LangGraph stores long-term memories as JSON documents in a store. Each memory is organized under a custom `namespace` (like a folder) and a distinct `key` (like a file name).

```python
from langgraph.store.memory import InMemoryStore

store = InMemoryStore(index={"embed": embed, "dims": 2})
namespace = (user_id, application_context)
store.put(namespace, "a-memory", {"rules": [...]})

# Search
items = store.search(namespace, filter={"my-key": "my-value"}, query="language preferences")
```