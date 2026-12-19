# Raw snapshot: mem0ai/mem0 (OSS repo)
- URL: https://github.com/mem0ai/mem0
- Fetched: 2026-08-25
- Format: oss-repo
- License: Apache-2.0
- Stars: 64k, Forks: 7.5k

# Mem0

Universal memory layer for AI Agents.

Mem0 ("mem-zero") enhances AI assistants and agents with an intelligent memory layer, enabling personalized AI interactions. It remembers user preferences, adapts to individual needs, and continuously learns over time — ideal for customer support chatbots, AI assistants, and autonomous systems.

## Key Features & Use Cases

**Core Capabilities:**
- **Multi-Level Memory**: Seamlessly retains User, Session, and Agent state with with adaptive personalization
- **Developer-Friendly**: Intuitive API, cross-platform SDKs, fully managed service option

## New Memory Algorithm (April 2026)

| Benchmark | Old | New | Tokens | Latency p50 |
| --- | --- | --- | --- | --- |
| LoCoMo | 71.4 | **92.5** | 7.0K | 0.88s |
| LongMemEval | 67.8 | **94.4** | 6.8K | 1.09s |
| BEAM (1M) | — | **64.1** | 6.7K | 1.00s |
| BEAM (10M) | — | **48.6** | 6.9K | 1.05s |

Single-pass retrieval (one call, no agentic loops) at a top_200 retrieval budget. Scores reflect Mem0's managed platform, which includes proprietary optimizations not available in the open-source SDK.

**What changed:**
- **Single-pass ADD-only extraction** — one LLM call, no UPDATE/DELETE. Memories accumulate; nothing is overwritten.
- **Agent-generated facts are first-class** — when an agent confirms an action, that information is now stored with equal weight.
- **Entity linking** — entities are extracted, embedded, and linked across memories for retrieval boosting.
- **Multi-signal retrieval** — semantic, BM25 keyword, and entity matching scored in parallel and fused.
- **Temporal Reasoning** — time-aware retrieval that ranks the right dated instance for queries about current state, past events, and upcoming plans.

## Library / Self-Hosted Server / Cloud Platform

Three deployment tiers. CLI: `mem0 init`, `mem0 add`, `mem0 search`. Supports skills for Claude Code, Cursor, etc.

## Quickstart (library)

```python
from mem0 import Memory

memory = Memory()

def chat_with_memories(message: str, user_id: str = "default_user") -> str:
    relevant_memories = memory.search(query=message, filters={"user_id": user_id}, top_k=3)
    memories_str = "\n".join(f"- {entry['memory']}" for entry in relevant_memories["results"])

    system_prompt = f"You are a helpful AI. Answer the question based on query and memories.\nUser Memories:\n{memories_str}"
    messages = [{"role": "system", "content": system_prompt}, {"role": "user", "content": message}]
    response = openai_client.chat.completions.create(model="gpt-5-mini", messages=messages)
    assistant_response = response.choices[0].message.content

    messages.append({"role": "assistant", "content": assistant_response})
    memory.add(messages, user_id=user_id)
    return assistant_response
```

The example shows retrieval-then-system-prompt injection — a common pattern for memory layers.

## Citation

```bibtex
@article{mem0,
  title={Mem0: Building Production-Ready AI Agents with Scalable Long-Term Memory},
  author={Chhikara, Prateek and Khant, Dev and Aryan, Saket and Singh, Taranjeet and Yadav, Deshraj},
  journal={arXiv preprint arXiv:2504.19413},
  year={2025}
}
```

License: Apache-2.0.