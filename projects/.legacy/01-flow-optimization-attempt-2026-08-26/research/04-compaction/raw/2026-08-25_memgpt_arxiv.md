# arXiv:2310.08560 — MemGPT: Towards LLMs as Operating Systems (paper snapshot)

- URL: https://arxiv.org/abs/2310.08560
- fetched_at: 2026-08-25
- source_type: paper
- recency: 2023-10 (v1), 2024-02 (v2)
- license: arXiv nonexclusive-distrib
- axis: 04 (and 07)

## Authors
Charles Packer, Sarah Wooders, Kevin Lin, Vivian Fang, Shishir G. Patil, Ion Stoica, Joseph E. Gonzalez (UC Berkeley)

## Abstract (verbatim)
> "Large language models (LLMs) have revolutionized AI, but are constrained by limited context windows, hindering their utility in tasks like extended conversations and document analysis. To enable using context beyond limited context windows, we propose virtual context management, a technique drawing inspiration from hierarchical memory systems in traditional operating systems that provide the appearance of large memory resources through data movement between fast and slow memory. Using this technique, we introduce MemGPT (Memory-GPT), a system that intelligently manages different memory tiers in order to effectively provide extended context within the LLM's limited context window, and utilizes interrupts to manage control flow between itself and the user."

## Memory hierarchy (paraphrased from paper)
- **Main context (in-context)**: equivalent to RAM; limited size; visible in prompt.
- **External context (out-of-context)**: equivalent to disk; archival storage accessed via tool calls.
- **Recall storage**: append-only log of all events.
- Memory moves between tiers via function calls (`core_memory_append`, `core_memory_replace`, `archival_memory_insert`, `archival_memory_search`, `conversation_search`).
- **Triggers**: the LLM itself decides when to move data; also "system messages" with queue-based interrupts force movement at token limits.

## Compaction patterns introduced
- LLM-driven memory paging (write core → archival, read archival → core).
- Token-limit-based context overflow triggers paging.
- Conversation search (semantic over recall storage) is itself a form of retrieval-based compression.

## Domains evaluated
- Document analysis (large docs beyond context window).
- Multi-session chat (long-term memory).

## For axis 04
- **Foundational reference** for "compaction as memory paging between tiers." Every later system (Letta, Mem0, etc.) is a derivative.
- Triggers: model-initiated (tool call) + system-initiated (token overflow interrupt).
- Granularity: variable — from single sentence to full conversation chunk.
