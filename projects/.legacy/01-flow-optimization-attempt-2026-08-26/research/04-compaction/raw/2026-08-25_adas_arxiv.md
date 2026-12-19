# arXiv:2408.08435 — Automated Design of Agentic Systems (ADAS) (paper snapshot)

- URL: https://arxiv.org/abs/2408.08435
- fetched_at: 2026-08-25
- source_type: paper
- recency: 2024-08 (v1), 2025-03 (v2)
- license: CC BY 4.0
- axis: 04 (relevant context — meta-search for compaction routines)

## Authors
Shengran Hu, Cong Lu, Jeff Clune (UBC, Google DeepMind, Sakana AI)

## Abstract (verbatim)
> "Researchers are investing substantial effort in developing powerful general-purpose agents, wherein Foundation Models are used as modules within agentic systems (e.g. Chain-of-Thought, Self-Reflection, Toolformer). However, the history of machine learning teaches us that hand-designed solutions are eventually replaced by learned solutions. We describe a newly forming research area, Automated Design of Agentic Systems (ADAS), which aims to automatically create powerful agentic system designs, including inventing novel building blocks and/or combining them in new ways. We further demonstrate that there is an unexplored yet promising approach within ADAS where agents can be defined in code and new agents can be automatically discovered by a meta agent programming ever better ones in code. Given that programming languages are Turing Complete, this approach theoretically enables the learning of any possible agentic system: including novel prompts, tool use, workflows, and combinations thereof. We present a simple yet effective algorithm named Meta Agent Search to demonstrate this idea, where a meta agent iteratively programs interesting new agents based on an ever-growing archive of previous discoveries. Through extensive experiments across multiple domains including coding, science, and math, we show that our algorithm can progressively invent agents with novel designs that greatly outperform state-of-the-art hand-designed agents. Importantly, we consistently observe the surprising result that agents invented by Meta Agent Search maintain superior performance even when transferred across domains and models, demonstrating their robustness and generality."

## Key facts
- ADAS = new research area aiming to automatically create powerful agentic system designs, "including inventing novel building blocks and/or combining them in new ways."
- **Meta Agent Search** algorithm: a meta agent iteratively programs new agents based on an archive of prior discoveries.
- Tested across coding, science, and math domains.
- Discovered agents maintain performance when transferred across domains and models.

## For axis 04
- ADAS is mostly about discovering agent workflows, not specifically about compaction. But compaction is one of the agent building blocks a meta-search could discover — so ADAS is **relevant as a methodology for designing compaction routines** rather than as a direct compaction reference.
- Useful for our project: an automated search of "what compaction trigger/granularity to use in this harness" is in scope for ADAS-style research.

## Notes
- Note: This is the Shengran Hu, Cong Lu, Jeff Clune version, *not* a separate "Qiao et al. ADAS" — the earlier reference I was looking for is the same paper. No "Qiao ADAS" exists; the canonical ADAS is this one.

## Quote (verbatim)
> "ADAS ... aims to automatically create powerful agentic system designs, including inventing novel building blocks and/or combining them in new ways."
