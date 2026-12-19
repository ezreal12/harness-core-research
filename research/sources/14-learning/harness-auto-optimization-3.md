---
url: https://arxiv.org/abs/2406.07496
title: TextGrad: Automatic "Differentiation" via Text
fetched_at: 2026-08-31
source_type: arxiv
relevance: harness-auto-optimization
authors: Mert Yuksekgonul, Federico Bianchi, Joseph Boen, Sheng Liu, Zhi Huang, Carlos Guestrin, James Zou
year: 2024
venue: arXiv preprint
---

# TextGrad: Automatic "Differentiation" via Text

arXiv:2406.07496 (cs)

\[Submitted on 11 Jun 2024\]

Authors: Mert Yuksekgonul, Federico Bianchi, Joseph Boen, Sheng Liu, Zhi Huang, Carlos Guestrin, James Zou

> Abstract:AI is undergoing a paradigm shift, with breakthroughs achieved by systems orchestrating multiple large language models (LLMs) and other complex components. As a result, developing principled and automated optimization methods for compound AI systems is one of the most important new challenges. Neural networks faced a similar challenge in its early days until backpropagation and automatic differentiation transformed the field by making optimization turn-key. Inspired by this, we introduce TextGrad, a powerful framework performing automatic ``differentiation'' via text. TextGrad backpropagates textual feedback provided by LLMs to improve individual components of a compound AI system. In our framework, LLMs provide rich, general, natural language suggestions to optimize variables in computation graphs, ranging from code snippets to molecular structures. TextGrad follows PyTorch's syntax and abstraction and is flexible and easy-to-use. It works out-of-the-box for a variety of tasks, where the users only provide the objective function without tuning components or prompts of the framework. We showcase TextGrad's effectiveness and generality across a diverse range of applications, from question answering and molecule optimization to radiotherapy treatment planning. Without modifying the framework, TextGrad improves the zero-shot accuracy of GPT-4o in Google-Proof Question Answering from $51\%$ to $55\%$, yields $20\%$ relative performance gain in optimizing LeetCode-Hard coding problem solutions, improves prompts for reasoning, designs new druglike small molecules with desirable in silico binding, and designs radiation oncology treatment plans with high specificity. TextGrad lays a foundation to accelerate the development of the next-generation of AI systems.

Subjects: Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)

## 이 출처가 "하네스 구성 자동 최적화"과 관련된 이유

TextGrad는 **복합(compound) AI 시스템의 개별 구성 요소를 LLM이 생성한 자연어 그래디언트로 자동 미분·최적화**한다. PyTorch 스타일의 API로 컴포넌트/프롬프트를 모두 학습 가능 변수로 취급하며, 사용자는 목적 함수만 제시하면 된다. 하네스 차원에서 시스템 내부 구성(코드, 프롬프트, 분자 구조 등)을 자동 튜닝하는 일반적 framework로, 하네스 구성 자동 최적화 주제의 표준 reference다.
