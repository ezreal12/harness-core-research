# Raw snapshot — Tool Learning with Foundation Models (Qin et al. 2023, v3 2024)

- URL: https://arxiv.org/abs/2304.08354
- Fetched: 2026-08-25
- Source type: paper
- License: arXiv nonexclusive-distrib 1.0

## Bibliographic info
- arXiv:2304.08354 (cs.CL)
- Submitted: 17 Apr 2023 (v1), last revised 6 Aug 2024 (v3)
- Authors: Yujia Qin, Shengding Hu, Yankai Lin, ..., Zhiyuan Liu, Maosong Sun (40+ authors)

## Abstract (verbatim)
"Humans possess an extraordinary ability to create and utilize tools ... With the advent of foundation models, AI systems have the potential to be equally adept in tool use as humans. This paradigm, i.e., tool learning with foundation models, combines the strengths of specialized tools and foundation models to achieve enhanced accuracy, efficiency, and automation in problem-solving. ... We formulate a general tool learning framework: starting from understanding the user instruction, models should learn to decompose a complex task into several subtasks, dynamically adjust their plan through reasoning, and effectively conquer each sub-task by selecting appropriate tools."

## Key claim for axis 06
This survey formalizes the agent loop as: instruction → plan → tool selection → observation → re-plan. The "tool spec position" survey makes explicit the two main designs (text-spliced vs. structured call) and lists 18 representative tools evaluated in their experiments. Useful as a one-stop canonical reference for tool-loop vocabulary.