---
url: https://arxiv.org/abs/2401.16158
title: Mobile-Agent: Autonomous Multi-Modal Mobile Device Agent with Visual Perception
fetched_at: 2026-08-31
source_type: arxiv
relevance: tool-call-optimization
authors: Junyang Wang, Haiyang Xu, Jiabo Ye, Ming Yan, Weizhou Shen, Ji Zhang, Fei Huang, Jitao Sang
year: 2024
venue: ICLR 2024 Workshop on LLM Agents
---

# Mobile-Agent: Autonomous Multi-Modal Mobile Device Agent with Visual Perception

Mobile device agent based on Multimodal Large Language Models (MLLM) is becoming a popular application. In this paper, we introduce Mobile-Agent, an autonomous multi-modal mobile device agent. Mobile-Agent first leverages **visual perception tools to accurately identify and locate both the visual and textual elements within the app's front-end interface**. Based on the perceived vision context, it then **autonomously plans and decomposes the complex operation task**, and navigates the mobile Apps through operations step by step.

Different from previous solutions that rely on XML files of Apps or mobile system metadata, Mobile-Agent allows for greater adaptability across diverse mobile operating environments in a vision-centric way, thereby eliminating the necessity for system-specific customizations.

To assess the performance of Mobile-Agent, we introduced **Mobile-Eval**, a benchmark for evaluating mobile device operations. Based on Mobile-Eval, we conducted a comprehensive evaluation of Mobile-Agent. The experimental results indicate that Mobile-Agent achieved remarkable accuracy and completion rates. Even with challenging instructions, such as multi-app operations, Mobile-Agent can still complete the requirements.

Subjects: Computation and Language (cs.CL); Computer Vision and Pattern Recognition (cs.CV)

Submitted 29 Jan 2024 (v1), last revised 18 Apr 2024 (v2). arXiv:2401.16158. DOI: 10.48550/arXiv.2401.16158

## 이 출처가 "도구 호출 횟수 최적화"와 관련된 이유

Mobile-Agent는 **"visual perception tool로 화면을 한 번 인지 → 작업 분해 → 단계별 navigation"** 패턴으로 모바일 UI 환경에서의 도구 호출 최적화를 다룬다. 매 액션마다 LLM에 전체 화면을 새로 보내는 대신 visual perception 단계에서 좌표·텍스트를 추출해 호출 횟수를 줄이고, Mobile-Eval 벤치마크로 step 수 대비 성공률을 정량 평가한다. 이는 **"반복적 액션의 비용이 큰 환경(mobile UI, 브라우저)"에서 호출 횟수와 시각 토큰을 동시에 최적화하는 사례**로, 단순 QA 환경의 ReAct 효율성 연구와 다른 실용적 도메인에서 호출 횟수 최적화가 얼마나 중요한지 보여준다.
