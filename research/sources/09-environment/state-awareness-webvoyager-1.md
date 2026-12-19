---
url: https://arxiv.org/abs/2401.13919
title: WebVoyager: Building an End-to-End Web Agent with Large Multimodal Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: state-awareness
authors: Hongliang He, Wenlin Yao, Kaixin Ma, Wenhao Yu, Yong Dai, Hongming Zhang, Zhenzhong Lan, Dong Yu
year: 2024
venue: ACL 2024 (main)
---

# WebVoyager: Building an End-to-End Web Agent with Large Multimodal Models

## Abstract

The rapid advancement of large language models (LLMs) has led to a new era marked by the development of autonomous applications in real-world scenarios, which drives innovation in creating advanced web agents. Existing web agents typically only handle one input modality and are evaluated only in simplified web simulators or static web snapshots, greatly limiting their applicability in real-world scenarios. To bridge this gap, we introduce WebVoyager, an innovative Large Multimodal Model (LMM) powered web agent that can complete user instructions end-to-end by interacting with real-world websites. Moreover, we establish a new benchmark by compiling real-world tasks from 15 popular websites and introduce an automatic evaluation protocol leveraging multimodal understanding abilities of GPT-4V to evaluate open-ended web agents. We show that WebVoyager achieves a 59.1% task success rate on our benchmark, significantly surpassing the performance of both GPT-4 (All Tools) and the WebVoyager (text-only) setups, underscoring the exceptional capability of WebVoyager. The proposed automatic evaluation metric achieves 85.3% agreement with human judgment, indicating its effectiveness in providing reliable and accurate assessments of web agents.

## Submission

- arXiv ID: 2401.13919
- Submitted: 25 Jan 2024 (v1), last revised 6 Jun 2024 (v4)
- Subjects: Computation and Language (cs.CL); Artificial Intelligence (cs.AI)
- ACL 2024 main
- 코드/데이터 공개

## 이 출처가 "실제 상태 인식"과 관련된 이유

WebVoyager는 15개 실제 웹사이트에서 매 step마다 새로운 screenshot을 캡처해 웹페이지의 실제 상태(레이아웃·동적 콘텐츠·로그인 후 변경)를 인식하고 다음 행동을 결정한다. "실제 환경의 현재 상태를 어떻게 읽느냐"는 카테고리 09.01의 핵심 질문이며, 59.1%라는 task success rate와 text-only 대비 multimodal의 큰 격차는 LMM이 실제 화면 상태를 읽는 능력이 환경 자동화의 병목임을 직접 보여준다. 또한 GPT-4V 기반 자동 평가(인간 판단과 85.3% 일치)는 "환경 인식 정확도"를 평가할 수 있는 측정 프로토콜 자체의 reference가 된다.