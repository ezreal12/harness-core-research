---
url: https://aclanthology.org/2024.emnlp-main.210/
title: A User-Centric Multi-Intent Benchmark for Evaluating Large Language Models
fetched_at: 2026-08-31
source_type: conference
relevance: user-intent-understanding
authors: Jiayin Wang, Fengran Mo, Weizhi Ma, Peijie Sun, Min Zhang, Jian-Yun Nie
year: 2024
venue: EMNLP 2024 (Miami, Florida, USA), pages 3588-3612
---

# A User-Centric Multi-Intent Benchmark for Evaluating Large Language Models

## Source page content (ACL Anthology)

**Anthology ID:** 2024.emnlp-main.210
**Volume:** Proceedings of the 2024 Conference on Empirical Methods in Natural Language Processing
**Month/Year:** November 2024
**Address:** Miami, Florida, USA
**Editors:** Yaser Al-Onaizan, Mohit Bansal, Yun-Nung Chen
**Venue:** EMNLP (Conference on Empirical Methods in Natural Language Processing)
**Publisher:** Association for Computational Linguistics
**Pages:** 3588-3612
**DOI:** 10.18653/v1/2024.emnlp-main.210
**Award:** Resource Paper Award

## Abstract (verbatim)

"Large language models (LLMs) are essential tools that users employ across various scenarios, so evaluating their performance and guiding users in selecting the suitable service is important. Although many benchmarks exist, they mainly focus on specific predefined model abilities, such as world knowledge, reasoning, etc. Based on these ability scores, it is hard for users to determine which LLM best suits their particular needs. To address these issues, we propose to evaluate LLMs from a user-centric perspective and design this benchmark to measure their efficacy in satisfying user needs under distinct intents. Firstly, we collect 1,846 real-world use cases from a user study with 712 participants from 23 countries. This first-hand data helps us understand actual user intents and needs in LLM interactions, forming the User Reported Scenarios (URS) dataset, which is categorized with six types of user intents. Secondly, based on this authentic dataset, we benchmark 10 LLM services with GPT-4-as-Judge. Thirdly, we show that benchmark scores align well with human preference in both real-world experience and pair-wise annotations, achieving Pearson correlations of 0.95 and 0.94, respectively. This alignment confirms that the URS dataset and our evaluation method establish an effective user-centric benchmark. The dataset, code, and process data are publicly available at https://github.com/Alice1998/URS."

## BibTeX

```bibtex
@inproceedings{wang-etal-2024-user,
    title = "A User-Centric Multi-Intent Benchmark for Evaluating Large Language Models",
    author = "Wang, Jiayin  and
      Mo, Fengran  and
      Ma, Weizhi  and
      Sun, Peijie  and
      Zhang, Min  and
      Nie, Jian-Yun",
    editor = "Al-Onaizan, Yaser  and
      Bansal, Mohit  and
      Chen, Yun-Nung",
    booktitle = "Proceedings of the 2024 Conference on Empirical Methods in Natural Language Processing",
    month = nov,
    year = "2024",
    address = "Miami, Florida, USA",
    publisher = "Association for Computational Linguistics",
    url = "https://aclanthology.org/2024.emnlp-main.210/",
    doi = "10.18653/v1/2024.emnlp-main.210",
    pages = "3588--3612",
    abstract = "Large language models (LLMs) are essential tools that users employ across various scenarios, so evaluating their performance and guiding users in selecting the suitable service is important. Although many benchmarks exist, they mainly focus on specific predefined model abilities, such as world knowledge, reasoning, etc. Based on these ability scores, it is hard for users to determine which LLM best suits their particular needs. To address these issues, we propose to evaluate LLMs from a user-centric perspective and design this benchmark to measure their efficacy in satisfying user needs under distinct intents. Firstly, we collect 1,846 real-world use cases from a user study with 712 participants from 23 countries. This first-hand data helps us understand actual user intents and needs in LLM interactions, forming the User Reported Scenarios (URS) dataset, which is categorized with six types of user intents. Secondly, based on this authentic dataset, we benchmark 10 LLM services with GPT-4-as-Judge. Thirdly, we show that benchmark scores align well with human preference in both real-world experience and pair-wise annotations, achieving Pearson correlations of 0.95 and 0.94, respectively. This alignment confirms that the URS dataset and our evaluation method establish an effective user-centric benchmark."
}
```

## 이 출처가 "사용자 의도 이해"와 관련된 이유

URS(User Reported Scenarios) 데이터셋은 23개국 712명 참가자, 1,846개의 실제 사용 사례로부터 "6가지 사용자 의도 타입"을 추출하여 LLM이 각 의도를 얼마나 잘 충족하는지 평가한다. GPT-4-as-Judge 기반 평가가 사람 선호와 Pearson 0.95/0.94 상관을 보인다. 사용자 의도 분류 정확도와 사용자 중심 멀티 인텐트 평가 방법론의 핵심 기준선이다.