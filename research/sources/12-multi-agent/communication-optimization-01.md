---
url: https://arxiv.org/abs/2406.14928
title: Autonomous Agents for Collaborative Task under Information Asymmetry
fetched_at: 2026-08-31
source_type: arxiv
relevance: communication-optimization
authors: Wei Liu, Chenxi Wang, Yifei Wang, Zihao Xie, Rennai Qiu, Yufan Dang, Zhuoyun Du, Weize Chen, Cheng Yang, Chen Qian
year: 2024
venue: NeurIPS 2024
---

# Autonomous Agents for Collaborative Task under Information Asymmetry

Large Language Model Multi-Agent Systems (LLM-MAS) have achieved great progress in solving complex tasks. It performs communication among agents within the system to collaboratively solve tasks, under the premise of shared information. However, when agents' collaborations are leveraged to perform multi-person tasks, a new challenge arises due to information asymmetry, since each agent can only access the information of its human user. Previous MAS struggle to complete tasks under this condition. To address this, we propose a new MAS paradigm termed iAgents, which denotes Informative Multi-Agent Systems. In iAgents, the human social network is mirrored in the agent network, where agents proactively exchange human information necessary for task resolution, thereby overcoming information asymmetry. iAgents employs a novel agent reasoning mechanism, InfoNav, to navigate agents' communication toward effective information exchange. Together with InfoNav, iAgents organizes human information in a mixed memory to provide agents with accurate and comprehensive information for exchange. Additionally, we introduce InformativeBench, the first benchmark tailored for evaluating LLM agents' task-solving ability under information asymmetry. Experimental results show that iAgents can collaborate within a social network of 140 individuals and 588 relationships, autonomously communicate over 30 turns, and retrieve information from nearly 70,000 messages to complete tasks within 3 minutes.

## 이 출처가 "통신량 최적화"와 관련된 이유
iAgents는 모든 에이전트가 모든 메시지를 broadcast하는 기존 MAS의 비효율을 해결하기 위해, InfoNav라는 추론 메커니즘이 "지금 작업 해결에 실제로 필요한 정보만" 교환하도록 통신 경로를 선별한다. 또한 140명·588관계·70,000 메시지 규모에서도 3분 안에 작업을 끝내는 것을 보여 통신량(메시지 수)을 통제된 수준으로 유지하는 사례를 제공한다. 12.03 통신량 최적화에서 "정보 비대칭 환경에서 필요한 정보만 선별적으로 교환"하는 reference 구현이다.
