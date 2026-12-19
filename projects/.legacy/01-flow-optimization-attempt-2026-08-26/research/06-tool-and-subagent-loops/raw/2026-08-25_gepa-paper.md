# Raw snapshot — GEPA paper (Agrawal et al. 2025)

- URL: https://arxiv.org/abs/2507.19457
- Fetched: 2026-08-25
- Source type: paper
- License: arXiv nonexclusive-distrib 1.0

## Bibliographic info
- arXiv:2507.19457 (cs.CL / cs.AI / cs.LG / cs.SE)
- Submitted: 25 Jul 2025 (v1), last revised 14 Feb 2026 (v2)
- Authors: Lakshya A Agrawal, Shangyin Tan, Dilara Soylu, ..., Omar Khattab
- Status: Accepted to ICLR 2026 (Oral)
- Code: https://github.com/gepa-ai/gepa

## Abstract (verbatim)
"Large language models (LLMs) are increasingly adapted to downstream tasks via reinforcement learning (RL) methods like Group Relative Policy Optimization (GRPO), which often require thousands of rollouts to learn new tasks. We argue that the interpretable nature of language often provides a much richer learning medium for LLMs, compared to policy gradients derived from sparse, scalar rewards. To test this, we introduce GEPA (Genetic-Pareto), a prompt optimizer that thoroughly incorporates natural language reflection to learn high-level rules from trial and error. Given any AI system containing one or more LLM prompts, GEPA samples trajectories (e.g., reasoning, tool calls, and tool outputs) and reflects on them in natural language to diagnose problems, propose and test prompt updates, and combine complementary lessons from the Pareto frontier of its own attempts. As a result of GEPA's design, it can often turn even just a few rollouts into a large quality gain. Across six tasks, GEPA outperforms GRPO by 6% on average and by up to 20%, while using up to 35x fewer rollouts. GEPA also outperforms the leading prompt optimizer, MIPROv2, by over 10% (e.g., +12% accuracy on AIME-2025) ..."

## Key claim for axis 06
GEPA formalizes a different angle on sub-agent output: instead of relying on the parent LLM to synthesize the trajectory, a separate "reflective" LLM reads the parent's full trajectory (including every tool call and tool output) and rewrites the parent's prompt. This is the cleanest published example of **post-hoc re-composition** of an agent's full tool-result trail into a new prompt — useful for measuring how much tool-result lineage is preserved when the prompt is rewritten versus compacted by a sub-agent.