---
url: https://arxiv.org/abs/2402.11550
title: "LongAgent: Scaling Language Models to 128k Context through Multi-Agent Collaboration"
fetched_at: 2026-08-31
source_type: arxiv
relevance: long-horizon-consistency
authors: Jun Zhao, Can Zu, Hao Xu, Yi Lu, Wei He, Yiwen Ding, Tao Gui, Qi Zhang, Xuanjing Huang
year: 2024
venue: arXiv
---

# LongAgent: Scaling Language Models to 128k Context through Multi-Agent Collaboration

\[Submitted on 18 Feb 2024, last revised 13 Mar 2024 (v2)\]

**arXiv:2402.11550** (cs.CL)

**Authors:** Jun Zhao, Can Zu, Hao Xu, Yi Lu, Wei He, Yiwen Ding, Tao Gui, Qi Zhang, Xuanjing Huang

## Abstract

Large language models (LLMs) have demonstrated impressive performance in understanding language and executing complex reasoning tasks. However, LLMs with long context windows have been notorious for their expensive training costs and high inference latency. Even the most advanced models such as GPT-4 and Claude2 often make mistakes when processing inputs of over 100k tokens, a phenomenon also known as lost in the middle. In this paper, we propose LongAgent, a method based on multi-agent collaboration, which scales LLMs (e.g., LLaMA) to a context of 128K and demonstrates potential superiority in long-text processing compared to GPT-4. In LongAgent, a leader is responsible for understanding user intent and directing team members to acquire information from documents. Due to members' hallucinations, it is non-trivial for a leader to obtain accurate information from the responses of dozens to hundreds of members. To address this, we develop an inter-member communication mechanism to resolve response conflicts caused by hallucinations through information sharing. Our experimental results indicate that LongAgent offers a promising alternative for long-text processing. The agent team instantiated with LLaMA-7B achieves significant improvements in tasks such as 128k-long text retrieval, multi-hop question answering, compared to GPT-4.

## Subjects

Computation and Language (cs.CL); Artificial Intelligence (cs.AI)

## 이 출처가 "장기 작업의 일관성 유지"와 관련된 이유

LongAgent는 128K 토큰짜리 초장문 컨텍스트를 다수의 팀원이 분할 처리하고, 리더가 의도를 파악해 통합하는 다중 에이전트 구조다. "lost in the middle" 현상을 우회하고 초장기 일관성을 확보하기 위해 멤버 간 통신 메커니즘을 도입한다. LLaMA-7B 기반 팀이 GPT-4를 능가하는 128k 검색·다중 홉 QA 성능을 보였다.
