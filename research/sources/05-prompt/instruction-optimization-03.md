---
url: https://arxiv.org/abs/2406.07496
title: TextGrad: Automatic "Differentiation" via Text
fetched_at: 2026-08-31
source_type: arxiv
relevance: instruction-optimization
authors: Mert Yuksekgonul, Federico Bianchi, Joseph Boen, Sheng Liu, Zhi Huang, Carlos Guestrin, James Zou
year: 2024
venue: arXiv (cs.CL)
---

# TextGrad: Automatic "Differentiation" via Text

## Abstract

AI is undergoing a paradigm shift, with breakthroughs achieved by systems orchestrating multiple large language models (LLMs) and other complex components. As a result, developing principled and automated optimization methods for compound AI systems is one of the most important new challenges. Neural networks faced a similar challenge in its early days until backpropagation and automatic differentiation transformed the field by making optimization turn-key. Inspired by this, we introduce TextGrad, a powerful framework performing automatic ``differentiation'' via text. TextGrad backpropagates textual feedback provided by LLMs to improve individual components of a compound AI system. In our framework, LLMs provide rich, general, natural language suggestions to optimize variables in computation graphs, ranging from code snippets to molecular structures. TextGrad follows PyTorch's syntax and abstraction and is flexible and easy-to-use. It works out-of-the-box for a variety of tasks, where the users only provide the objective function without tuning components or prompts of the framework. We showcase TextGrad's effectiveness and generality across a diverse range of applications, from question answering and molecule optimization to radiotherapy treatment planning. Without modifying the framework, TextGrad improves the zero-shot accuracy of GPT-4o in Google-Proof Question Answering from 51% to 55%, yields 20% relative performance gain in optimizing LeetCode-Hard coding problem solutions, improves prompts for reasoning, designs new druglike small molecules with desirable in silico binding, and designs radiation oncology treatment plans with high specificity. TextGrad lays a foundation to accelerate the development of the next-generation of AI systems.

## Submission

- **arXiv ID:** 2406.07496 (cs.CL)
- **Submitted:** 11 Jun 2024
- **Subjects:** Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)
- **Pages:** 41 pages, 6 figures
- **DOI:** https://doi.org/10.48550/arXiv.2406.07496

## 이 출처가 "지시 구성 최적화"와 관련된 이유

TextGrad는 PyTorch 스타일의 자동미분을 **자연어 피드백 그래프**로 흉내 내어, 하네스처럼 LLM 호출이 그래프 형태로 구성된 시스템에서 각 노드의 프롬프트를 자동으로 개선한다. 본 카테고리에서 "프롬프트 자동 최적화 + 그래프 단위 개선" 사례의 핵심 인용 자료이며, harness 연구의 흐름과 직접 맞물린다.
