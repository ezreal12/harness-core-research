# Raw snapshot: CoALA paper (arXiv 2309.02427)
- URL: https://arxiv.org/abs/2309.02427
- Fetched: 2026-08-25
- Format: paper
- License: CC BY 4.0
- v1: 2023-09-05, v3 (TMLR camera ready): 2024-03-15

# Cognitive Architectures for Language Agents (CoALA)

Authors: Theodore R. Sumers, Shunyu Yao, Karthik Narasimhan, Thomas L. Griffiths

## Abstract

Recent efforts have augmented large language models (LLMs) with external resources (e.g., the Internet) or internal control flows (e.g., prompt chaining) for tasks requiring grounding or reasoning, leading to a new class of language agents. While these agents have achieved substantial empirical success, we lack a systematic framework to organize existing agents and plan future developments.

In this paper, **we draw on the rich history of cognitive science and symbolic artificial intelligence to propose Cognitive Architectures for Language Agents (CoALA).** CoALA describes a language agent with **modular memory components, a structured action space to interact with internal memory and external environments, and a generalized decision-making process to choose actions**.

We use CoALA to retrospectively survey and organize a large body of recent work, and prospectively identify actionable directions towards more capable agents.

Taken together, CoALA contextualizes today's language agents within the broader history of AI and outlines a path towards language-based general intelligence.

## Subjects

Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Machine Learning (cs.LG); Symbolic Computation (cs.SC)

## Memory taxonomy

CoALA proposes a memory taxonomy — **declarative memory (facts/semantic), episodic memory (events), procedural memory (skills/programs)** — and explicitly maps this to LLM agent modules. (Memories are accessed by a "decision procedure" / decision-making process that selects internal or external actions.)

## Repo

A CoALA-based repo of recent work on language agents: https://github.com/ysymyth/awesome-language-agents