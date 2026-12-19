---
url: https://arxiv.org/abs/2401.10935
title: SeeClick: Harnessing GUI Grounding for Advanced Visual GUI Agents
fetched_at: 2026-08-31
source_type: arxiv
relevance: state-awareness
authors: Kanzhi Cheng, Qiushi Sun, Yougang Chu, Fangzhi Xu, Yantao Li, Jianbing Zhang, Zhiyong Wu
year: 2024
venue: arXiv (cs.HC)
---

# SeeClick: Harnessing GUI Grounding for Advanced Visual GUI Agents

## Abstract

Graphical User Interface (GUI) agents are designed to automate complex tasks on digital devices, such as smartphones and desktops. Most existing GUI agents interact with the environment through extracted structured data, which can be notably lengthy (e.g., HTML) and occasionally inaccessible (e.g., on desktops). To alleviate this issue, we propose a novel visual GUI agent -- SeeClick, which only relies on screenshots for task automation. In our preliminary study, we have discovered a key challenge in developing visual GUI agents: GUI grounding -- the capacity to accurately locate screen elements based on instructions. To tackle this challenge, we propose to enhance SeeClick with GUI grounding pre-training and devise a method to automate the curation of GUI grounding data. Along with the efforts above, we have also created ScreenSpot, the first realistic GUI grounding benchmark that encompasses mobile, desktop, and web environments. After pre-training, SeeClick demonstrates significant improvement in ScreenSpot over various baselines. Moreover, comprehensive evaluations on three widely used benchmarks consistently support our finding that advancements in GUI grounding directly correlate with enhanced performance in downstream GUI agent tasks. The model, data and code are available at this https URL.

## Submission

- arXiv ID: 2401.10935
- Submitted: 17 Jan 2024 (v1), last revised 23 Feb 2024 (v2)
- Subjects: Human-Computer Interaction (cs.HC); Artificial Intelligence (cs.AI)

## 이 출처가 "실제 상태 인식"과 관련된 이유

SeeClick는 "GUI grounding" 즉, 명령을 받아 화면 screenshot 안에서 어느 요소를 클릭해야 하는지를 정확히 짚는 능력을 정량화한다. ScreenSpot 벤치마크는 모바일·데스크톱·웹의 실제 GUI 환경에서 element 위치를 인식하는 정확도를 측정하며, GUI grounding 개선이 downstream 에이전트 작업 성공률과 직접 상관관계가 있음을 보인다. "화면의 어떤 버튼이 어떤 상태인지, 어디 있는지"를 정확히 읽는 것은 카테고리 09.01의 가장 좁은 정의에서 환경 인식의 기본 단위이며, SeeClick는 이를 학습 데이터·평가·사전학습까지 갖춘 reference 패키지로 제공한다.