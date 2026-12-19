---
url: https://arxiv.org/abs/2411.17465
title: ShowUI: One Vision-Language-Action Model for GUI Visual Agent
fetched_at: 2026-08-31
source_type: arxiv
relevance: state-awareness
authors: Kevin Qinghong Lin, Linjie Li, Difei Gao, Zhengyuan Yang, Shiwei Wu, Zechen Bai, Weixian Lei, Lijuan Wang, Mike Zheng Shou
year: 2024
venue: arXiv (cs.CV) Technical Report
---

# ShowUI: One Vision-Language-Action Model for GUI Visual Agent

## Abstract

Building Graphical User Interface (GUI) assistants holds significant promise for enhancing human workflow productivity. While most agents are language-based, relying on closed-source API with text-rich meta-information (e.g., HTML or accessibility tree), they show limitations in perceiving UI visuals as humans do, highlighting the need for GUI visual agents. In this work, we develop a vision-language-action model in digital world, namely ShowUI, which features the following innovations: (i) UI-Guided Visual Token Selection to reduce computational costs by formulating screenshots as an UI connected graph, adaptively identifying their redundant relationship and serve as the criteria for token selection during self-attention blocks; (ii) Interleaved Vision-Language-Action Streaming that flexibly unifies diverse needs within GUI tasks, enabling effective management of visual-action history in navigation or pairing multi-turn query-action sequences per screenshot to enhance training efficiency; (iii) Small-scale High-quality GUI Instruction-following Datasets by careful data curation and employing a resampling strategy to address significant data type imbalances. With above components, ShowUI, a lightweight 2B model using 256K data, achieves a strong 75.1% accuracy in zero-shot screenshot grounding. Its UI-guided token selection further reduces 33% of redundant visual tokens during training and speeds up the performance by 1.4x. Navigation experiments across web Mind2Web, mobile AITW, and online MiniWob environments further underscore the effectiveness and potential of our model in advancing GUI visual agents.

## Submission

- arXiv ID: 2411.17465
- Submitted: 26 Nov 2024
- Subjects: Computer Vision and Pattern Recognition (cs.CV); Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Human-Computer Interaction (cs.HC)
- GitHub: 공개

## 이 출처가 "실제 상태 인식"과 관련된 이유

ShowUI는 2B 경량 모델로 zero-shot screenshot grounding 75.1%를 달성하며, UI-Guided Visual Token Selection으로 화면 안의 redundant 영역을 자동으로 식별해 처리한다. "현재 화면이 어떤 상태인지"(어떤 UI 요소가 보이고, 어디 있고, 어떤 관계인지)를 인간처럼 시각으로 읽는 것이 모델의 핵심이며, 이는 카테고리 09.01 "실제 상태 인식"의 가장 현실적인 평가인 동시에, 작은 모델이 화면 인식 정확도를 어떻게 끌어올리는지를 보여주는 reference다. Interleaved Vision-Language-Action Streaming은 매 step마다 screenshot이 갱신되는 환경에서 "이전 인식과 현재 인식을 어떻게 연결할지"의 메커니즘도 함께 다룬다.