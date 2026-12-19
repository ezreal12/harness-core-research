---
url: https://arxiv.org/abs/2309.11436
title: You Only Look at Screens: Multimodal Chain-of-Action Agents
fetched_at: 2026-08-31
source_type: arxiv
relevance: state-synchronization
authors: Zhuosheng Zhang, Aston Zhang
year: 2023
venue: Findings of ACL 2024
---

# You Only Look at Screens: Multimodal Chain-of-Action Agents

## Abstract

Autonomous graphical user interface (GUI) agents aim to facilitate task automation by interacting with the user interface without manual intervention. Recent studies have investigated eliciting the capabilities of large language models (LLMs) for effective engagement in diverse environments. To align with the input-output requirement of LLMs, most existing approaches are developed under a sandbox setting where they rely on external tools and application-specific APIs to parse the environment into textual elements and interpret the predicted actions. Consequently, those approaches often grapple with inference inefficiency and error propagation risks. To mitigate the challenges, we introduce Auto-GUI, a multimodal solution that directly interacts with the interface, bypassing the need for environment parsing or reliance on application-dependent APIs. Moreover, we propose a chain-of-action technique -- leveraging a series of intermediate previous action histories and future action plans -- to help the agent decide what action to execute. We evaluate our approach on a new device-control benchmark AITW with 30K unique instructions, spanning multi-step tasks such as application operation, web searching, and web shopping. Experimental results show that Auto-GUI achieves state-of-the-art performance with an action type prediction accuracy of 90% and an overall action success rate of 74%.

## Submission

- arXiv ID: 2309.11436
- Submitted: 20 Sep 2023 (v1), last revised 7 Jun 2024 (v4)
- Subjects: Computation and Language (cs.CL); Artificial Intelligence (cs.AI); Human-Computer Interaction (cs.HC)
- Findings of ACL 2024

## 이 출처가 "모델 인식과 실제 상태 동기화"와 관련된 이유

Auto-GUI는 "chain-of-action" — 이전 action history + 미래 action plan을 함께 컨텍스트에 넣어 매 step에서 어떤 action을 취할지 결정 — 을 제안한다. 이 구조는 "모델 내부 상태(이전 step에서 무엇을 했고, 앞으로 무엇을 해야 한다고 생각했는가)"와 "현재 화면 상태"를 매번 정렬하는 동기화 메커니즘이다. AITW 벤치마크 30K 지시에서 action type 정확도 90%, 전체 성공률 74%를 달성하며, 동기화 실패(환경 파싱 의존, 오류 전파)를 직접 회피하는 multimodal-only 접근이 환경 인식 정확도와 어떻게 연결되는지를 보여준다. 카테고리 09.03의 "action-level synchronization" reference로 적합하다.