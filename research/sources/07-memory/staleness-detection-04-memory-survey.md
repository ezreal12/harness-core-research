---
url: https://arxiv.org/abs/2512.13564
title: "Memory in the Age of AI Agents: A Survey"
fetched_at: 2026-08-31
source_type: arxiv
relevance: staleness-detection
authors: ["Yuyang Hu", "Shichun Liu", "Yanwei Yue", "Guibin Zhang", "Boyang Liu", "Fangyi Zhu", "Jiahang Lin", "Honglin Guo", "Shihan Dou", "Zhiheng Xi", "Senjie Jin", "Jiejun Tan", "Yanbin Yin", "Jiongnan Liu", "Zeyu Zhang", "Zhongxiang Sun", "Yutao Zhu", "Hao Sun", "Boci Peng", "Zhenrong Cheng", "Xuanbo Fan", "Jiaxin Guo", "Xinlei Yu", "Zhenhong Zhou", "Zewen Hu", "Jiahao Huo", "Junhao Wang", "Yuwei Niu", "Yu Wang", "Zhenfei Yin", "Xiaobin Hu", "Yue Liao", "Qiankun Li", "Kun Wang", "Wangchunshu Zhou", "Yixin Liu", "Dawei Cheng", "Qi Zhang", "Tao Gui", "Shirui Pan", "Yan Zhang", "Philip Torr", "Zhicheng Dou", "Ji-Rong Wen", "Xuanjing Huang", "Yu-Gang Jiang", "Shuicheng Yan"]
year: 2025
venue: arXiv preprint v1 2025-12-15, v2 2026-01-13 (47 authors)
---

# Memory in the Age of AI Agents

**arXiv:2512.13564 (cs.CL, cs.AI)**

## Abstract (verbatim)
"Memory has emerged, and will continue to remain, a core capability of foundation model-based agents. As research on agent memory rapidly expands and attracts unprecedented attention, the field has also become increasingly fragmented. Existing works that fall under the umbrella of agent memory often differ substantially in their motivations, implementations, and evaluation protocols, while the proliferation of loosely defined memory terminologies has further obscured conceptual clarity. Traditional taxonomies such as long/short-term memory have proven insufficient to capture the diversity of contemporary agent memory systems. This work aims to provide an up-to-date landscape of current agent memory research. We begin by clearly delineating the scope of agent memory and distinguishing it from related concepts such as LLM memory, retrieval augmented generation (RAG), and context engineering. We then examine agent memory through the unified lenses of **forms, functions, and dynamics**. From the perspective of forms, we identify three dominant realizations of agent memory, namely token-level, parametric, and latent memory. From the perspective of functions, we propose a finer-grained taxonomy that distinguishes **factual, experiential, and working memory**. From the perspective of dynamics, we analyze how memory is **formed, evolved, and retrieved** over time."

## 3개 통합 렌즈 (taxonomy)
- **Forms**: token-level / parametric / latent memory.
- **Functions**: factual / experiential / working memory.
- **Dynamics**: memory의 형성·진화·검색 과정.

## 구분 (scope delineation)
Agent memory ≠ LLM memory ≠ RAG ≠ Context engineering.

## Forward-looking research frontiers
memory automation, reinforcement learning integration, multimodal memory, multi-agent memory, trustworthiness issues.

## 이 출처가 "오래된 기억의 판별"과 관련된 이유
서베이 논문의 "Dynamics" 렌즈는 memory의 형성·진화·검색을 시간축으로 다룬다. staleness-detection은 "evolved memory"의 핵심 — "이전 fact가 현재 fact로 대체되는 시점과 방식"을 다루기 때문이다. 또한 "factual vs experiential vs working" 분류는 staleness 판별 시 "이 fact는 어떤 종류의 기억인가"에 따라 다른 정책이 필요함을 시사한다 (예: working memory는 staleness에 둔감, factual memory는 즉시 supersede 필요).
