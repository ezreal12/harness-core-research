---
url: https://aclanthology.org/2024.acl-long.61/
title: Tell Me More! Towards Implicit User Intention Understanding of Language Model Driven Agents
fetched_at: 2026-08-31
source_type: conference
relevance: user-intent-understanding, ambiguity-detection
authors: Cheng Qian, Bingxiang He, Zhong Zhuang, Jia Deng, Yujia Qin, Xin Cong, Zhong Zhang, Jie Zhou, Yankai Lin, Zhiyuan Liu, Maosong Sun
year: 2024
venue: ACL 2024 (Bangkok, Thailand), pages 1088-1113
---

# Tell Me More! Towards Implicit User Intention Understanding of Language Model Driven Agents

## Source page content (ACL Anthology)

**Anthology ID:** 2024.acl-long.61
**Volume:** Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers)
**Month/Year:** August 2024
**Address:** Bangkok, Thailand
**Editors:** Lun-Wei Ku, Andre Martins, Vivek Srikumar
**Venue:** ACL (Annual Meeting of the Association for Computational Linguistics)
**Publisher:** Association for Computational Linguistics
**Pages:** 1088-1113
**DOI:** 10.18653/v1/2024.acl-long.61

## Abstract (verbatim)

"Current language model-driven agents often lack mechanisms for effective user participation, which is crucial given the vagueness commonly found in user instructions. Although adept at devising strategies and performing tasks, these agents struggle with seeking clarification and grasping precise user intentions. To bridge this gap, we introduce Intention-in-Interaction (IN3), a novel benchmark designed to inspect users' implicit intentions through explicit queries. Next, we propose the incorporation of model experts as the upstream in agent designs to enhance user-agent interaction. Employing IN3, we empirically train Mistral-Interact, a powerful model that proactively assesses task vagueness, inquires about user intentions, and refines them into actionable goals before starting downstream agent task execution. Integrating it into the XAgent framework, we comprehensively evaluate the enhanced agent system regarding user instruction understanding and execution, revealing that our approach notably excels at identifying vague user tasks, recovering and summarizing critical missing information, setting precise and necessary agent execution goals, and minimizing redundant tool usage, thus boosting overall efficiency."

## BibTeX

```bibtex
@inproceedings{qian-etal-2024-tell,
    title = "Tell Me More! Towards Implicit User Intention Understanding of Language Model Driven Agents",
    author = "Qian, Cheng  and
      He, Bingxiang  and
      Zhuang, Zhong  and
      Deng, Jia  and
      Qin, Yujia  and
      Cong, Xin  and
      Zhang, Zhong  and
      Zhou, Jie  and
      Lin, Yankai  and
      Liu, Zhiyuan  and
      Sun, Maosong",
    editor = "Ku, Lun-Wei  and
      Martins, Andre  and
      Srikumar, Vivek",
    booktitle = "Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers)",
    month = aug,
    year = "2024",
    address = "Bangkok, Thailand",
    publisher = "Association for Computational Linguistics",
    url = "https://aclanthology.org/2024.acl-long.61/",
    doi = "10.18653/v1/2024.acl-long.61",
    pages = "1088--1113",
    abstract = "Current language model-driven agents often lack mechanisms for effective user participation, which is crucial given the vagueness commonly found in user instructions. Although adept at devising strategies and performing tasks, these agents struggle with seeking clarification and grasping precise user intentions. To bridge this gap, we introduce Intention-in-Interaction (IN3), a novel benchmark designed to inspect users' implicit intentions through explicit queries. Next, we propose the incorporation of model experts as the upstream in agent designs to enhance user-agent interaction. Employing IN3, we empirically train Mistral-Interact, a powerful model that proactively assesses task vagueness, inquires about user intentions, and refines them into actionable goals before starting downstream agent task execution. Integrating it into the XAgent framework, we comprehensively evaluate the enhanced agent system regarding user instruction understanding and execution, revealing that our approach notably excels at identifying vague user tasks, recovering and summarizing critical missing information, setting precise and necessary agent execution goals, and minimizing redundant tool usage, thus boosting overall efficiency."
}
```

## 이 출처가 "사용자 의도 이해" 및 "모호성 탐지와 질문 판단"과 관련된 이유

이 논문은 LLM 에이전트가 사용자의 모호한(vague) 지시를 만나면 명확화 질문을 통해 암묵적 사용자 의도(implicit intention)를 명시화하는 패턴을 연구한다. IN3 벤치마크는 "explicit query를 통해 사용자의 implicit intention을 검사"하도록 설계되었고, Mistral-Interact은 task vagueness를 사전에 평가하여 사용자 의도를 능동적으로 묻고, 실행 가능한 목표로 정제(refine)한다. 사용자 의도 이해의 전형적인 평가/개선 사례이며, 동시에 모호성을 감지하고 언제 추가 정보를 묻는지(clarification-seeking)를 결정하는 트레이드오프의 핵심 사례다.