---
url: https://arxiv.org/abs/2503.17936
title: An Empirical Study of the Role of Incompleteness and Ambiguity in Interactions with Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: ambiguity-detection
authors: Riya Naik, Ashwin Srinivasan, Estrid He, Swati Agarwal
year: 2025
venue: arXiv:2503.17936 (cs.CL; cs.AI)
---

# An Empirical Study of the Role of Incompleteness and Ambiguity in Interactions with Large Language Models

## Source page content (arXiv abstract page)

**arXiv ID:** 2503.17936 (v1)
**Submitted:** 23 Mar 2025
**Subjects:** Computation and Language (cs.CL); Artificial Intelligence (cs.AI)
**DOI:** https://doi.org/10.48550/arXiv.2503.17936

## Abstract (verbatim)

"Natural language as a medium for human-computer interaction has long been anticipated, has been undergoing a sea-change with the advent of Large Language Models (LLMs) with startling capacities for processing and generating language. Many of us now treat LLMs as modern-day oracles, asking it almost any kind of question. Unlike its Delphic predecessor, consulting an LLM does not have to be a single-turn activity (ask a question, receive an answer, leave); and -- also unlike the Pythia — it is widely acknowledged that answers from LLMs can be improved with additional context. In this paper, we aim to study when we need multi-turn interactions with LLMs to successfully get a question answered; or conclude that a question is unanswerable. We present a neural symbolic framework that models the interactions between human and LLM agents. Through the proposed framework, we define incompleteness and ambiguity in the questions as properties deducible from the messages exchanged in the interaction, and provide results from benchmark problems, in which the answer-correctness is shown to depend on whether or not questions demonstrate the presence of incompleteness or ambiguity (according to the properties we identify). Our results show multi-turn interactions are usually required for datasets which have a high proportion of incompleteness or ambiguous questions; and that that increasing interaction length has the effect of reducing incompleteness or ambiguity. The results also suggest that our measures of incompleteness and ambiguity can be useful tools for characterising interactions with an LLM on question-answering problems."

## BibTeX / Citation

```bibtex
@misc{naik2025empirical,
      title={An Empirical Study of the Role of Incompleteness and Ambiguity in Interactions with Large Language Models},
      author={Riya Naik and Ashwin Srinivasan and Estrid He and Swati Agarwal},
      year={2025},
      eprint={2503.17936},
      archivePrefix={arXiv},
      primaryClass={cs.CL},
      url={https://arxiv.org/abs/2503.17936},
}
```

## 이 출처가 "모호성 탐지와 질문 판단"과 관련된 이유

인간-LLM 상호작용을 신경-기호 프레임워크로 모델링하고, 교환된 메시지에서 **incompleteness**와 **ambiguity**를 도출 가능한 속성으로 정의한다. 벤치마크 분석에서 (1) **불완전/모호 질문 비율이 높은 데이터셋은 다중 턴이 필요**하고, (2) **대화 길이를 늘리면 불완전성·모호성이 줄어든다**고 보인다. 또한 정답률 자체가 질문이 이 속성들을 보이는가에 의존함을 보인다. LLM과의 QA에서 모호성을 정량화·탐지하고, **언제 추가 턴이 필요한지**를 판단하는 근거를 제공하는 핵심 연구다.