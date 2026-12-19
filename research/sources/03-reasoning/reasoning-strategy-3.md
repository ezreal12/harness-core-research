---
url: https://arxiv.org/abs/2205.11916
title: Large Language Models are Zero-Shot Reasoners
fetched_at: 2026-08-31
source_type: arxiv
relevance: reasoning-strategy
authors: Takeshi Kojima, Shixiang Shane Gu, Machel Reid, Yutaka Matsuo, Yusuke Iwasawa
year: 2022
venue: NeurIPS 2022
---

# Large Language Models are Zero-Shot Reasoners

[arXiv:2205.11916](https://arxiv.org/abs/2205.11916) (cs.CL)

Submitted on 24 May 2022 (v1), last revised 29 Jan 2023 (v4). Accepted to NeurIPS 2022. Code: https://github.com/kojima-takeshi188/zero_shot_cot

## Abstract

Pretrained large language models (LLMs) are widely used in many sub-fields of natural language processing (NLP) and generally known as excellent few-shot learners with task-specific exemplars. Notably, chain of thought (CoT) prompting, a recent technique for eliciting complex multi-step reasoning through step-by-step answer examples, achieved the state-of-the-art performances in arithmetics and symbolic reasoning, difficult system-2 tasks that do not follow the standard scaling laws for LLMs. While these successes are often attributed to LLMs' ability for few-shot learning, we show that LLMs are decent zero-shot reasoners by simply adding "Let's think step by step" before each answer. Experimental results demonstrate that our Zero-shot-CoT, using the same single prompt template, significantly outperforms zero-shot LLM performances on diverse benchmark reasoning tasks including arithmetics (MultiArith, GSM8K, AQUA-RAT, SVAMP), symbolic reasoning (Last Letter, Coin Flip), and other logical reasoning tasks (Date Understanding, Tracking Shuffled Objects), without any hand-crafted few-shot examples, e.g. increasing the accuracy on MultiArith from 17.7% to 78.7% and GSM8K from 10.4% to 40.7% with large InstructGPT model (text-davinci-002), as well as similar magnitudes of improvements with another off-the-shelf large model, 540B parameter PaLM. The versatility of this single prompt across very diverse reasoning tasks hints at untapped and understudied fundamental zero-shot capabilities of LLMs, suggesting high-level, multi-task broad cognitive capabilities may be extracted by simple prompting.

## 이 출처가 "추론 방식 선택"과 관련된 이유
"Let's think step by step" 한 줄 프롬프트로 별도 예시 없이도 CoT가 작동함을 보인 Zero-Shot-CoT는, 추론 방식 선택에서 "few-shot CoT vs zero-shot CoT vs 즉답(direct answer)"의 단순/복잡 트레이드오프를 대표하는 출발점이다. 후속 작업(예: 추론이 정말 필요한지 자동 판단, difficulty estimation)의 비교 기준으로 자주 인용된다.
