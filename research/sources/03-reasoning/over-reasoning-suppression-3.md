---
url: https://arxiv.org/abs/2401.05618
title: The Benefits of a Concise Chain of Thought on Problem-Solving in Large Language Models
fetched_at: 2026-08-31
source_type: arxiv
relevance: over-reasoning-suppression
authors: Matthew Renze, Erhan Guven
year: 2024
venue: FLLM 2024 (IEEE)
---

# The Benefits of a Concise Chain of Thought on Problem-Solving in Large Language Models

[arXiv:2401.05618](https://arxiv.org/abs/2401.05618) (cs.CL)

Submitted on 11 Jan 2024 (v1), last revised 19 Oct 2024 (v3). Published in FLLM 2024 (pp. 476-483). DOI: 10.1109/FLLM63129.2024.10852493. Code: https://github.com/matthewrenze/jhu-concise-cot

## Abstract

In this paper, we introduce Concise Chain-of-Thought (CCoT) prompting. We compared standard CoT and CCoT prompts to see how conciseness impacts response length and correct-answer accuracy. We evaluated this using GPT-3.5 and GPT-4 with a multiple-choice question-and-answer (MCQA) benchmark. CCoT reduced average response length by 48.70% for both GPT-3.5 and GPT-4 while having a negligible impact on problem-solving performance. However, on math problems, GPT-3.5 with CCoT incurs a performance penalty of 27.69%. Overall, CCoT leads to an average per-token cost reduction of 22.67%.

## 이 출처가 "과추론·반복 억제"과 관련된 이유
"Be concise"를 CoT에 한 줄 추가해 응답 길이를 48.7% 줄이면서도 MCQA 정확도는 거의 유지한 CCoT 실험은, 프롬프트 한 줄로 과추론을 줄일 수 있음을 정량화한 사례다. 다만 수학 문제에서는 GPT-3.5 정확도가 27.69% 떨어져 작업 종류별 차이가 큼을 동시에 보여 03.04의 작업 의존성 논의를 뒷받침한다.
