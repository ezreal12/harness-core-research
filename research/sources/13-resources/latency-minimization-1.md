---
url: https://blog.vllm.ai/2023/06/20/vllm.html
title: vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention
fetched_at: 2026-08-31
source_type: blog
relevance: latency-minimization
authors: Woosuk Kwon, Zhuohan Li, Siyuan Zhuang, Ying Sheng, Lianmin Zheng, Cody Yu, Joey Gonzalez, Hao Zhang, Ion Stoica
year: 2023
venue: vLLM Blog (UC Berkeley)
---

# vLLM: Easy, Fast, and Cheap LLM Serving with PagedAttention

## 핵심 주장

LLM 서빙에서 성능 병목은 메모리이며, autoregressive decoding 과정에서 KV cache가

- **Large:** LLaMA-13B 단일 시퀀스 기준 1.7GB 점유
- **Dynamic:** 시퀀스 길이에 따라 크기가 변동

기존 시스템은 단편화(fragmentation)와 과잉 예약(over-reservation)으로 메모리의 **60%–80%를 낭비**한다.

## PagedAttention

운영체제의 virtual memory와 paging에서 영감을 받은 attention 알고리즘. 연속된 키/값을 비연속 메모리에 저장할 수 있다.

- KV cache를 블록 단위로 분할(각 블록은 고정된 수의 토큰 키/값 보유)
- 마지막 블록에서만 메모리 낭비가 발생 → 실제 낭비 **4% 미만**
- PageTable처럼 block table로 logical → physical 매핑
- Copy-on-Write로 안전한 메모리 공유

## 성능 결과

- HuggingFace Transformers 대비 **최대 24×** 처리량 (단일 출력)
- TGI 대비 **최대 3.5×** 처리량
- 3개 병렬 출력 시 HF 대비 **8.5×–15×**, TGI 대비 **3.3×–3.5×**
- LMSYS 내부 마이크로벤치마크: HF 초기 백엔드 대비 **최대 30×**
- LMSYS는 vLLM 채택 후 serving GPU 수를 **50% 절감**, 일 평균 30K 요청·피크 60K 요청 처리

## 메모리 공유 효과

parallel sampling / beam search 등에서 메모리 사용량 **최대 55% 절감**, 처리량 **최대 2.2×** 향상.

## 이 출처가 "응답 지연 최소화"와 관련된 이유

PagedAttention은 KV cache 단편화를 제거해 동시 처리 가능한 시퀀스 수를 늘리고, 그 결과 throughput과 TTFT(inter-token latency)를 모두 낮춘다. 응답 지연 최소화 항목에서 **vLLM/PagedAttention** 기법을 인용할 때 표준 사례로 사용된다. LMSYS가 GPU 수를 50% 줄인 운영 사례도 인용 가치 있다.
