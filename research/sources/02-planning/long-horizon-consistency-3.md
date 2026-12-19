---
url: https://arxiv.org/abs/2310.08560
title: "MemGPT: Towards LLMs as Operating Systems"
fetched_at: 2026-08-31
source_type: arxiv
relevance: long-horizon-consistency
authors: Charles Packer, Sarah Wooders, Kevin Lin, Vivian Fang, Shishir G. Patil, Ion Stoica, Joseph E. Gonzalez
year: 2023
venue: arXiv
---

# MemGPT: Towards LLMs as Operating Systems

\[Submitted on 12 Oct 2023, last revised 12 Feb 2024 (v2)\]

**arXiv:2310.08560** (cs.AI)

**Authors:** Charles Packer, Sarah Wooders, Kevin Lin, Vivian Fang, Shishir G. Patil, Ion Stoica, Joseph E. Gonzalez

## Abstract

Large language models (LLMs) have revolutionized AI, but are constrained by limited context windows, hindering their utility in tasks like extended conversations and document analysis. To enable using context beyond limited context windows, we propose virtual context management, a technique drawing inspiration from hierarchical memory systems in traditional operating systems that provide the appearance of large memory resources through data movement between fast and slow memory. Using this technique, we introduce MemGPT (Memory-GPT), a system that intelligently manages different memory tiers in order to effectively provide extended context within the LLM's limited context window, and utilizes interrupts to manage control flow between itself and the user. We evaluate our OS-inspired design in two domains where the limited context windows of modern LLMs severely handicaps their performance: document analysis, where MemGPT is able to analyze large documents that far exceed the underlying LLM's context window, and multi-session chat, where MemGPT can create conversational agents that remember, reflect, and evolve dynamically through long-term interactions with their users.

## Subjects

Artificial Intelligence (cs.AI)

## 이 출처가 "장기 작업의 일관성 유지"와 관련된 이유

MemGPT는 OS의 가상 메모리 계층에서 영감을 받아 LLM에 "주 메모리 + 보조 메모리" 구조를 도입한다. 컨텍스트 윈도우를 넘어서는 장기 대화와 거대 문서 분석에서도 일관된 행동을 가능하게 한다. 장기 작업에서 컨텍스트를 능동적으로 스왑·요약하는 핵심 메모리 인프라다.
