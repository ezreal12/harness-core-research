# arXiv:2304.03442 — Generative Agents (paper snapshot)

- URL: https://arxiv.org/abs/2304.03442
- fetched_at: 2026-08-25
- source_type: paper
- recency: 2023-04 (v1), 2023-08 (v2)
- license: arXiv nonexclusive-distrib
- axis: 04 (memory stream summarization)

## Title
Generative Agents: Interactive Simulacra of Human Behavior

## Authors
Joon Sung Park, Joseph C. O'Brien, Carrie J. Cai, Meredith Ringel Morris, Percy Liang, Michael S. Bernstein (Stanford)

## Abstract (verbatim, abbreviated)
> "Believable proxies of human behavior can empower interactive applications ranging from immersive environments to rehearsal spaces for interpersonal communication to prototyping tools. In this paper, we introduce generative agents — computational software agents that simulate believable human behavior. ... We describe an architecture that extends a large language model to store a complete record of the agent's experiences using natural language, synthesize those memories over time into higher-level reflections, and retrieve them dynamically to plan behavior."

## Memory stream architecture (paraphrased)
- **Memory stream**: time-stamped list of all observations in natural language.
- **Reflection**: periodic LLM call that produces higher-level summaries ("X is talking to Y because…"). Recursively produces deeper reflections.
- **Planning**: retrieved relevant memories + reflections → LLM plan.
- **Importance score**: each memory gets a score; retrieval uses recency × importance × relevance.
- Reflection trigger: when cumulative importance of recent observations exceeds a threshold.

## For axis 04
- Reference implementation of **importance-thresholded summarization** in agent memory. Triggered by content (importance sum), not by token count.
- Confirms that compaction can be:
  1. **Periodic** (on every N steps or every T time),
  2. **Threshold-based** (when accumulated importance > X),
  3. **Hierarchical** (summaries of summaries).
- Relevance to our project: we should record whether the model's compaction trigger is token-budget, step-count, importance, or user-initiated.
