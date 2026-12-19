---
url: https://arxiv.org/abs/2404.06654
title: RULER: What's the Real Context Size of Your Long-Context Language Models?
fetched_at: 2026-08-31
source_type: arxiv
relevance: long-context-degradation
authors: Cheng-Ping Hsieh, Simeng Sun, Samuel Kriman, Shantanu Acharya, Dima Rekesh, Fei Jia, Yang Zhang, Boris Ginsburg
year: 2024
venue: COLM 2024
---

# RULER: What's the Real Context Size of Your Long-Context Language Models?

The needle-in-a-haystack (NIAH) test, which examines the ability to retrieve a piece of information (the "needle") from long distractor texts (the "haystack"), has been widely adopted to evaluate long-context language models (LMs). However, this simple retrieval-based test is indicative of only a superficial form of long-context understanding. To provide a more comprehensive evaluation of long-context LMs, we create a new synthetic benchmark RULER with flexible configurations for customized sequence length and task complexity. RULER expands upon the vanilla NIAH test to encompass variations with diverse types and quantities of needles. Moreover, RULER introduces new task categories multi-hop tracing and aggregation to test behaviors beyond searching from context. We evaluate 17 long-context LMs with 13 representative tasks in RULER. Despite achieving nearly perfect accuracy in the vanilla NIAH test, almost all models exhibit large performance drops as the context length increases. While these models all claim context sizes of 32K tokens or greater, only half of them can maintain satisfactory performance at the length of 32K. Our analysis of Yi-34B, which supports context length of 200K, reveals large room for improvement as we increase input length and task complexity. We open source RULER to spur comprehensive evaluation of long-context LMs.

Comments: COLM 2024; Code available at https://github.com/hsiehjackson/RULER

## 이 출처가 "장문맥 성능 저하 방지"와 관련된 이유
RULER는 NIAH의 한계를 지적하고 multi-hop tracing, aggregation 등 13개 task로 long-context LLM을 평가한다. 17개 모델 평가에서 vanilla NIAH는 만점이지만 실제 32K에서는 절반 모델만 만족스러운 성능을 보여, "장문맥 성능 저하"의 정량적 benchmark가 된다.
