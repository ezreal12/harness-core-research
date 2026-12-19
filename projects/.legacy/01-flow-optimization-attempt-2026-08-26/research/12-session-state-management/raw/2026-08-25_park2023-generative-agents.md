# Generative Agents: Interactive Simulacra of Human Behavior (Park et al., arXiv)

- URL: https://arxiv.org/abs/2304.03442
- fetched_at: 2026-08-25
- source_type: paper
- recency: 2023-04-07 (v1) / 2023-08-06 (v2)
- license: arXiv non-exclusive-distrib
- axis: 12 — session-state-management

## Key passages for axis 12

### Memory stream + reflection architecture (foundation for axis 12)
> "Believable proxies of human behavior can empower interactive applications ranging from immersive environments to rehearsal spaces for interpersonal communication to prototyping tools. In this paper, we introduce generative agents—computational software agents that simulate believable human behavior."

> "To enable generative agents, we describe an architecture that extends a large language model to store a complete record of the agent's experiences using natural language, synthesize those memories over time into higher-level reflections, and retrieve them dynamically to plan behavior."

### Importance score as session-time summarization trigger
> "For example, starting with only a single user-specified notion that one agent wants to throw a Valentine's Day party, the agents autonomously spread invitations to the party over the next two days..."

> "We demonstrate through ablation that the components of our agent architecture—observation, planning, and reflection—each contribute critically to the believability of agent behavior."

### Branch/resume analog
- Generative agents persist observations into a memory stream.
- Reflection step periodically summarizes the stream into higher-level reflections.
- On resume, the agent retrieves relevant memories based on recency, importance, and relevance — thus reconstructing context dynamically rather than passing all past events into the prompt.

### Citations
- 4 blog links tracked by arXiv (e.g., Simon Willison, others) — see https://arxiv.org/tb/2304.03442
- Authors: Joon Sung Park, Joseph C. O'Brien, Carrie J. Cai, Meredith Ringel Morris, Percy Liang, Michael S. Bernstein.
- Stanford / Google Research.
- DOI: 10.48550/arXiv.2304.03442
