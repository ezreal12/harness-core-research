# Raw snapshot: Cognee paper (arXiv 2505.24478)
- URL: https://arxiv.org/abs/2505.24478
- Fetched: 2026-08-25
- Format: paper
- License: CC BY-NC-ND 4.0
- Submitted: 2025-05-30

# Optimizing the Interface Between Knowledge Graphs and LLMs for Complex Reasoning

Authors: Vasilije Markovic, Lazar Obradovic, Laszlo Hajdu, Jovan Pavlovic

## Abstract

Integrating Large Language Models (LLMs) with Knowledge Graphs (KGs) results in complex systems with numerous hyperparameters that directly affect performance. While such systems are increasingly common in retrieval-augmented generation, the role of systematic hyperparameter optimization remains underexplored.

In this paper, we study this problem in the context of **Cognee, a modular framework for end-to-end KG construction and retrieval**. Using three multi-hop QA benchmarks (HotPotQA, TwoWikiMultiHop, and MuSiQue) we optimize parameters related to chunking, graph construction, retrieval, and prompting. Each configuration is scored using established metrics (exact match, F1, and DeepEval's LLM-based correctness metric).

Our results demonstrate that meaningful gains can be achieved through targeted tuning. While the gains are consistent, they are not uniform, with performance varying across datasets and metrics. This variability highlights both the value of tuning and the limitations of standard evaluation measures.

While demonstrating the immediate potential of hyperparameter tuning, we argue that future progress will depend not only on architectural advances but also on clearer frameworks for optimization and evaluation in complex, modular systems.

## Subjects

Artificial Intelligence (cs.AI); Computation and Language (cs.CL)