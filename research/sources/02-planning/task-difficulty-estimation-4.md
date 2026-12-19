---
url: https://arxiv.org/abs/2308.03688
title: "AgentBench: Evaluating LLMs as Agents"
fetched_at: 2026-08-31
source_type: arxiv
relevance: task-difficulty-estimation
authors: Xiao Liu, Hao Yu, Hanchen Zhang, Yifan Xu, Xuanyu Lei, Hanyu Lai, Yu Gu, Hangliang Ding, Kaiwen Men, Kejuan Yang, Shudan Zhang, Xiang Deng, Aohan Zeng, Zhengxiao Du, Chenhui Zhang, Sheng Shen, Tianjun Zhang, Yu Su, Huan Sun, Minlie Huang, Yuxiao Dong, Jie Tang
year: 2023
venue: ICLR 2024
---

# AgentBench: Evaluating LLMs as Agents

\[Submitted on 7 Aug 2023, last revised 4 Oct 2025 (v3)\]

**arXiv:2308.03688** (cs.AI)

**Authors:** Xiao Liu, Hao Yu, Hanchen Zhang, Yifan Xu, Xuanyu Lei, Hanyu Lai, Yu Gu, Hangliang Ding, Kaiwen Men, Kejuan Yang, Shudan Zhang, Xiang Deng, Aohan Zeng, Zhengxiao Du, Chenhui Zhang, Sheng Shen, Tianjun Zhang, Yu Su, Huan Sun, Minlie Huang, Yuxiao Dong, Jie Tang

## Abstract

The potential of Large Language Model (LLM) as agents has been widely acknowledged recently. Thus, there is an urgent need to quantitatively evaluate LLMs as agents on challenging tasks in interactive environments. We present AgentBench, a multi-dimensional benchmark that consists of 8 distinct environments to assess LLM-as-Agent's reasoning and decision-making abilities. Our extensive test over API-based and open-sourced (OSS) LLMs shows that, while top commercial LLMs present a strong ability of acting as agents in complex environments, there is a significant disparity in performance between them and many OSS competitors that are no larger than 70B. We identify the typical reasons of failures in environments and LLMs, showing that poor long-term reasoning, decision-making, and instruction following abilities are the main obstacles for developing usable LLM agents. Improving instruction following and training on high quality multi-round alignment data could improve agent performance. And different from existing assumptions, training on code present ambivalent impacts on different agent tasks. Datasets, environments, and an integrated evaluation package for AgentBench are released at github.com/THUDM/AgentBench.

## Subjects

Artificial Intelligence (cs.AI); Computation and Language (cs.CL); Machine Learning (cs.LG)

## 이 출처가 "작업 난이도 추정"과 관련된 이유

AgentBench는 8개의 서로 다른 인터랙티브 환경에서 LLM 에이전트의 추론·결정 능력을 평가한다. 난이도가 다른 작업을 다축으로 묶어 에이전트 난이도 분류의 표준으로 쓰이며, 작업 난이도가 모델에 따라 어떻게 갈리는지를 분석하는 출발점이다.
