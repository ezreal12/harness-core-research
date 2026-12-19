---
url: https://arxiv.org/abs/2310.08560
title: "MemGPT: Towards LLMs as Operating Systems"
fetched_at: 2026-08-31
source_type: arxiv
relevance: memorization-selection
authors: ["Charles Packer", "Sarah Wooders", "Kevin Lin", "Vivian Fang", "Shishir G. Patil", "Ion Stoica", "Joseph E. Gonzalez"]
year: 2024
venue: arXiv preprint (v2 2024-02-12, originally 2023-10-12)
---

# MemGPT: Towards LLMs as Operating Systems

**arXiv:2310.08560 (cs.AI)**

## Abstract (verbatim)
"Large language models (LLMs) have revolutionized AI, but are constrained by limited context windows, hindering their utility in tasks like extended conversations and document analysis. To enable using context beyond limited context windows, we propose virtual context management, a technique drawing inspiration from hierarchical memory systems in traditional operating systems that provide the appearance of large memory resources through data movement between fast and slow memory. Using this technique, we introduce MemGPT (Memory-GPT), a system that intelligently manages different memory tiers in order to effectively provide extended context within the LLM's limited context window, and utilizes interrupts to manage control flow between itself and the user. We evaluate our OS-inspired design in two domains where the limited context windows of modern LLMs severely handicaps their performance: document analysis, where MemGPT is able to analyze large documents that far exceed the underlying LLM's context window, and multi-session chat, where MemGPT can create conversational agents that remember, reflect, and evolve dynamically through long-term interactions with their users. We release MemGPT code and data for our experiments at https://memgpt.ai."

## Authors
Charles Packer, Sarah Wooders, Kevin Lin, Vivian Fang, Shishir G. Patil, Ion Stoica, Joseph E. Gonzalez (UC Berkeley).

## Comments / Code
- v1: 2023-10-12; v2: 2024-02-12 (419 KB).
- Subjects: cs.AI. License: CC BY 4.0.
- Code and data: https://memgpt.ai (now evolved into the Letta project at github.com/letta-ai/letta).

## 이 출처가 "기억할 정보의 선택"과 관련된 이유
MemGPT는 한 번에 모든 정보를 컨텍스트에 넣지 않고 "core / archival / recall" 등 여러 메모리 등급(tier)으로 분류한 뒤, 어떤 정보를 in-context(빠른 메모리)에 남기고 어떤 정보를 out-of-context(느린 메모리)로 보낼지를 명시적으로 선택·관리하는 최초의 운영체제-영감 프레임워크다. 후속 Letta Memory Blocks, Graphiti, A-MEM 등 거의 모든 메모리 선택 정책이 인용하는 원형 모델이다.
