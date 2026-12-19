---
url: https://arxiv.org/abs/2401.06066
title: DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: compute-allocation
authors: Damai Dai, Chengqi Deng, Chenggang Zhao, R.X. Xu, Huazuo Gao, Deli Chen, Jiashi Li, Wangding Zeng, Xingkai Yu, Y. Wu, Zhenda Xie, Y.K. Li, Panpan Huang, Fuli Luo, Chong Ruan, Zhifang Sui, Wenfeng Liang
year: 2024
venue: DeepSeek-AI (arXiv:2401.06066, Jan 2024)
---

# DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models

## Abstract

In the era of large language models, Mixture-of-Experts (MoE) is a promising architecture for managing computational costs when scaling up model parameters. However, conventional MoE architectures like GShard, which activate the top-K out of N experts, face challenges in ensuring expert specialization, i.e. each expert acquires non-overlapping and focused knowledge.

In response, we propose the **DeepSeekMoE** architecture towards ultimate expert specialization. It involves two principal strategies:

1. **Finely segmenting the experts into mN ones and activating mK from them**, allowing for a more flexible combination of activated experts
2. **Isolating K_s experts as shared ones**, aiming at capturing common knowledge and mitigating redundancy in routed experts

## 핵심 결과

- **DeepSeekMoE 2B**가 GShard 2.9B (1.5× expert params/compute)와 **동등한 성능**
- DeepSeekMoE 2B는 동일 총 파라미터 dense 모델의 **upper bound**에 근접
- **DeepSeekMoE 16B**가 LLaMA2 7B와 동등 성능을 **컴퓨트의 약 40%만으로** 달성
- **DeepSeekMoE 145B** 초기 결과: GShard 대비 큰 이점, DeepSeek 67B와 동등 성능을 **컴퓨트의 28.5%(혹은 18.2%)만으로** 달성

## 의의

- Fine-grained expert segmentation
- Shared experts isolation으로 routed expert redundancy 제거
- 계산 자원 효율성을 극단으로 끌어올린 사례

## 이 출처가 "계산 자원의 동적 할당"과 관련된 이유

DeepSeekMoE는 top-K expert activation으로 **토큰별로 동적으로 다른 서브 네트워크를 활성화**한다. 16B가 7B dense 모델의 성능을 40% 컴퓨트로, 145B가 67B의 성능을 28.5% 컴퓨트로 달성한다는 정량 결과가 핵심. 계산 자원의 동적 할당 항목에서 MoE dynamic routing의 대표 사례.
