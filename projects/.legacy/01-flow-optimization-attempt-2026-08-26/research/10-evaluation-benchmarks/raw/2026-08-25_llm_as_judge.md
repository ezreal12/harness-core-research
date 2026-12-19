# Agent-as-Judge / MT-Bench / Chatbot Arena — raw snapshot

- URL: https://arxiv.org/abs/2306.05685
- fetched_at: 2026-08-25
- source_type: paper
- recency: 2023 (NeurIPS 2023 Datasets and Benchmarks Track)
- license: nonexclusive-distrib (arXiv)
- axis: 10

## Key facts
- Authors: Lianmin Zheng, Wei-Lin Chiang, Ying Sheng, Siyuan Zhuang, Zhanghao Wu, Yonghao Zhuang, Zi Lin, Zhuohan Li, Dacheng Li, Eric P. Xing, Hao Zhang, Joseph E. Gonzalez, Ion Stoica
- Title: "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena"

## Abstract (key quotes)
- "Evaluating large language model (LLM) based chat assistants is challenging due to their broad capabilities and the inadequacy of existing benchmarks in measuring human preferences."
- "We explore using strong LLMs as judges to evaluate these models on more open-ended questions."
- "We examine the **usage and limitations of LLM-as-a-judge**, including **position, verbosity, and self-enhancement biases**, as well as **limited reasoning ability**, and propose solutions to mitigate some of them."
- "We then verify the agreement between LLM judges and human preferences by introducing two benchmarks: **MT-bench, a multi-turn question set; and Chatbot Arena, a crowdsourced battle platform**."
- "Our results reveal that strong LLM judges like GPT-4 can match both controlled and crowdsourced human preferences well, achieving **over 80% agreement, the same level of agreement between humans**."
- "Hence, LLM-as-a-judge is a scalable and explainable way to approximate human preferences, which are otherwise very expensive to obtain."

## Three biases and their mitigations
- **Position bias**: judge prefers output in certain position (e.g., "first"). Mitigated by swapping positions.
- **Verbosity bias**: judge prefers longer output. Mitigated by length-controlled win rates (Dubois et al. 2024) — later formalized in AlpacaEval 2.0.
- **Self-enhancement bias**: judge prefers output from same model family. Mitigated by using a different model family as judge.

## Resources released
- MT-bench questions
- 3K expert votes
- 30K conversations with human preferences
- URL: https://github.com/lm-sys/FastChat/tree/main/fastchat/llm_judge

## Why it matters
- Establishes LLM-as-judge as a legitimate evaluation methodology with quantitative human-agreement numbers
- Creates the templates (MT-bench questions, pairwise comparison prompts) used by 100+ downstream benchmarks
- Defines biases to check when using LLM judges — should be in every project's eval design checklist
