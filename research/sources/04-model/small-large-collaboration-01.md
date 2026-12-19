---
url: https://arxiv.org/abs/2401.04088
title: "Mixtral of Experts"
fetched_at: 2026-08-31
source_type: arxiv
relevance: small-large-collaboration
authors: Albert Q. Jiang, Alexandre Sablayrolles, Antoine Roux, Arthur Mensch, Blanche Savary, Chris Bamford, Devendra Singh Chaplot, Diego de las Casas, Emma Bou Hanna, Florian Bressand, Gianna Lengyel, Guillaume Bour, Guillaume Lample, Lélio Renard Lavaud, Lucile Saulnier, Marie-Anne Lachaux, Pierre Stock, Sandeep Subramanian, Sophia Yang, Szymon Antoniak, Teven Le Scao, Théophile Gervet, Thibaut Lavril, Thomas Wang, Timothée Lacroix, William El Sayed
year: 2024
venue: arXiv preprint (Mistral AI team)
---

# Mixtral of Experts

**arXiv:2401.04088** (cs.LG), submitted 8 Jan 2024.

## Abstract

We introduce Mixtral 8x7B, a Sparse Mixture of Experts (SMoE) language model. Mixtral has the same architecture as Mistral 7B, with the difference that each layer is composed of 8 feedforward blocks (i.e. experts). For every token, at each layer, a router network selects two experts to process the current state and combine their outputs. Even though each token only sees two experts, the selected experts can be different at each timestep. As a result, each token has access to 47B parameters, but only uses 13B active parameters during inference. Mixtral was trained with a context size of 32k tokens and it outperforms or matches Llama 2 70B and GPT-3.5 across all evaluated benchmarks. In particular, Mixtral vastly outperforms Llama 2 70B on mathematics, code generation, and multilingual benchmarks. We also provide a model fine-tuned to follow instructions, Mixtral 8x7B - Instruct, that surpasses GPT-3.5 Turbo, Claude-2.1, Gemini Pro, and Llama 2 70B - chat model on human benchmarks. Both the base and instruct models are released under the Apache 2.0 license.

## Notes

- Sparse MoE: each token routed to top-2 of 8 experts per layer.
- Total parameters ~47B; active parameters per token ~13B → much faster inference than dense 47B model.
- Benchmark results: matches/beats Llama 2 70B and GPT-3.5 on commonsense, math, code, multilingual; Mixtral 8x7B Instruct beats GPT-3.5 Turbo, Claude 2.1, Gemini Pro, and Llama 2 70B Chat on MT Bench / LMSys human preference evaluation.
- Released under Apache 2.0.

## 이 출처가 "소형·대형 모델 협업"과 관련된 이유

Mixtral은 "하나의 거대한 dense 모델" 대신 "다수의 전문가 FFN + 작은 라우터 네트워크"를 동일 forward pass 안에서 결합한다. 13B active parameter만으로 47B dense와 비슷한 정확도를 달성하는 사례는 "작은 활성 + 큰 총 용량"이라는 소형/대형 협업의 새로운 형태이며, 라우팅 자체가 모델 내부에서 일어난다는 점에서 04.03의 "내부 라우터 기반 sparse 협업" 사례로 인용된다.
