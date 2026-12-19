---
url: https://arxiv.org/abs/2406.18665
title: RouteLLM: Learning to Route LLMs with Preference Data
fetched_at: 2026-08-31
source_type: arxiv
relevance: agent-selection
authors: Isaac Ong, Amjad Almahairi, Vincent Wu, Wei-Lin Chiang, Tianhao Wu, Joseph E. Gonzalez, M Waleed Kadous, Ion Stoica
year: 2024
venue: arXiv preprint (last revised Feb 2025)
---

# RouteLLM: Learning to Route LLMs with Preference Data

Large language models (LLMs) exhibit impressive capabilities across a wide range of tasks, yet the choice of which model to use often involves a trade-off between performance and cost. More powerful models, though effective, come with higher expenses, while less capable models are more cost-effective. To address this dilemma, we propose several efficient router models that dynamically select between a stronger and a weaker LLM during inference, aiming to optimize the balance between cost and response quality. We develop a training framework for these routers leveraging human preference data and data augmentation techniques to enhance performance. Our evaluation on widely-recognized benchmarks shows that our approach significantly reduces costs-by over 2 times in certain cases-without compromising the quality of responses. Interestingly, our router models also demonstrate significant transfer learning capabilities, maintaining their performance even when the strong and weak models are changed at test time. This highlights the potential of these routers to provide a cost-effective yet high-performance solution for deploying LLMs.

## 이 출처가 "에이전트 선택"과 관련된 이유
RouteLLM은 Chatbot Arena 같은 인간 선호 데이터로 학습한 라우터가 "강한 모델(GPT-4 등)"과 "약한 모델(Mistral 등)" 사이를 매 쿼리마다 동적으로 선택한다. 다중 에이전트 시스템에서 "이 하위 작업은 어떤 에이전트/LLM에 보낼 것인가"를 학습한 라우터로 결정하는 가장 대표적인 사례이며, 12.02 에이전트 선택에서 "능력 기반 비용 효율 라우팅"의 reference이다.
