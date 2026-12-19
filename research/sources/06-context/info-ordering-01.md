---
url: https://arxiv.org/abs/2307.03172
title: Lost in the Middle: How Language Models Use Long Contexts
fetched_at: 2026-08-31
source_type: arxiv
relevance: info-ordering
authors: Nelson F. Liu, Kevin Lin, John Hewitt, Ashwin Paranjape, Michele Bevilacqua, Fabio Petroni, Percy Liang
year: 2023
venue: TACL 2023
---

# Lost in the Middle: How Language Models Use Long Contexts

While recent language models have the ability to take long contexts as input, relatively little is known about how well they use longer context. We analyze the performance of language models on two tasks that require identifying relevant information in their input contexts: multi-document question answering and key-value retrieval. We find that performance can degrade significantly when changing the position of relevant information, indicating that current language models do not robustly make use of information in long input contexts. In particular, we observe that performance is often highest when relevant information occurs at the beginning or end of the input context, and significantly degrades when models must access relevant information in the middle of long contexts, even for explicitly long-context models. Our analysis provides a better understanding of how language models use their input context and provides new evaluation protocols for future long-context language models.

Comments: 18 pages, 16 figures. Accepted for publication in TACL 2023.

## 이 출처가 "정보 배치 순서"와 관련된 이유
"Lost in the Middle"은 long-context LM이 관련 정보를 입력의 시작 또는 끝에 둘 때 성능이 가장 높고 중간에 둘 때 크게 떨어진다는 U자형 위치 편향을 실증한 고전 논문이다. "정보 배치 순서"가 정확도에 미치는 영향을 정량화한 가장 대표적인 연구.
