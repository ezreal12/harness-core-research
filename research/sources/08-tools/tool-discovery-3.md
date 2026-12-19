---
url: https://arxiv.org/abs/2307.16789
title: ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs
fetched_at: 2026-08-31
source_type: arxiv
relevance: tool-discovery
authors: Yujia Qin, Shihao Liang, Yining Ye, Kunlun Zhu, Lan Yan, Yaxi Lu, Yankai Lin, Xin Cong, Xiangru Tang, Bill Qian, Sihan Zhao, Lauren Hong, Runchu Tian, Ruobing Xie, Jie Zhou, Mark Gerstein, Dahai Li, Zhiyuan Liu, Maosong Sun
year: 2023
venue: arXiv preprint (NeurIPS 2024)
---

# ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs

Despite the advancements of open-source large language models (LLMs), e.g., LLaMA, they remain significantly limited in tool-use capabilities, i.e., using external tools (APIs) to fulfill human instructions. The reason is that current instruction tuning largely focuses on basic language tasks but ignores the tool-use domain. This is in contrast to the excellent tool-use capabilities of state-of-the-art (SOTA) closed-source LLMs, e.g., ChatGPT. To bridge this gap, we introduce ToolLLM, a general tool-use framework encompassing data construction, model training, and evaluation. We first present ToolBench, an instruction-tuning dataset for tool use, which is constructed automatically using ChatGPT. Specifically, the construction can be divided into three stages: (i) API collection: we collect 16,464 real-world RESTful APIs spanning 49 categories from RapidAPI Hub; (ii) instruction generation: we prompt ChatGPT to generate diverse instructions involving these APIs, covering both single-tool and multi-tool scenarios; (iii) solution path annotation: we use ChatGPT to search for a valid solution path (chain of API calls) for each instruction. To enhance the reasoning capabilities of LLMs, we develop a novel depth-first search-based decision tree algorithm. It enables LLMs to evaluate multiple reasoning traces and expand the search space. Moreover, to evaluate the tool-use capabilities of LLMs, we develop an automatic evaluator: ToolEval. Based on ToolBench, we fine-tune LLaMA to obtain an LLM ToolLLaMA, and equip it with a neural API retriever to recommend appropriate APIs for each instruction. Experiments show that ToolLLaMA demonstrates a remarkable ability to execute complex instructions and generalize to unseen APIs, and exhibits comparable performance to ChatGPT. Our ToolLLaMA also demonstrates strong zero-shot generalization ability in an out-of-distribution tool-use dataset: APIBench.

Subjects: Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Machine Learning (cs.LG)

Submitted 31 Jul 2023 (v1), last revised 3 Oct 2023 (v2). arXiv:2307.16789. DOI: 10.48550/arXiv.2307.16789

## 이 출처가 "사용 가능한 도구 발견"과 관련된 이유

ToolLLM은 RapidAPI 허브에서 16,464개의 실제 REST API를 수집해 도구 후보 풀의 규모를 한 단계 끌어올렸다. 핵심 기여는 (1) **신경망 API retriever(neural API recommender)** 를 도입해 사용자 명령에 적합한 API 후보를 검색하는 "대규모 도구 발견" 메커니즘을 제안한 점, (2) DFS 기반 결정 트리(DFSDT)로 다중 도구 호출 경로를 탐색해 미지의 도구 후보에서도 일반화하는 점이다. 즉, "수만 개 스케일의 도구 풀에서 어떻게 후보를 발굴·제한하는가"의 표준 사례다.
