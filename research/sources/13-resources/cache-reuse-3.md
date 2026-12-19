---
url: https://redis.io/blog/what-is-semantic-caching/
title: What is semantic caching? Guide to faster, smarter LLM apps
fetched_at: 2026-08-31
source_type: blog
relevance: cache-reuse
authors: Jim Allen Wallace (Redis)
year: 2026
venue: Redis Blog (updated 2026-06-01)
---

# What is semantic caching? Guide to faster, smarter LLM apps

## 핵심 문제

LLM API 비용은 사용자가 같은 질문을 다른 표현으로 반복할 때 폭증한다. 전통적인 exact-string 매칭 캐시는 이런 변형 쿼리에 무력하다. "What's your return policy?", "How do I return something?", "Can I send this back?"은 같은 의도/답이지만 매번 새로운 LLM 호출이 발생.

## Semantic caching 정의

쿼리의 **의미(semantic meaning)**를 해석·저장하는 캐시. 문자열이 아니라 의미 기반으로 검색한다.

### 작동 방식
1. **Embedding**: 사용자 쿼리를 768~1,536 차원 벡터로 변환
2. **Similarity search**: 새 벡터를 저장된 벡터들과 cosine similarity 비교
3. **Cache hit**: similarity threshold(보통 0.85~0.95)를 넘으면 캐시 응답 즉시 반환
4. **Cache miss**: 임계값 미달 시 LLM 호출 + 결과 캐시 저장

## 성능 영향

- **Cache hit 시 응답이 2-4× 빠르며 최적 경우 50-100× 빠름**
- Cache miss는 vector search overhead(5-20ms) + 일반 LLM latency
- "How do I reset my password?"와 "I want to reset my password"는 동일 캐시 답변 반환
- **봇 chatbot 사례: IRS filing 문서 QA에서 15× 더 빠른 응답**
- LLM 비용을 일반적으로 **50% 이상 절감** (반복되는 쿼리 패턴에 따라 더 큰 절감도 가능)

## 전통 캐싱 vs Semantic 캐싱

| | 전통 캐싱 | Semantic 캐싱 |
|---|---|---|
| 매칭 방식 | Exact string | Vector similarity (의미 기반) |
| 히트 조건 | 쿼리가 정확히 동일 | 의미적으로 유사 |
| 재구문 쿼리 처리 | No | Yes |
| 인프라 | Key-value store | Vector DB + embedding + cache |

## Best Practices

- **Similarity threshold**: 0.90-0.95에서 시작, false positive 3-5% 미만 유지
- **TTL**: 데이터 변경 주기에 따라 5-15분 / 1-4시간 / 24시간
- **Content-triggered invalidation**: source data 변경 시 관련 cache 즉시 flush
- **Streaming 응답**: stream-then-cache + early-exit caching 조합
- **Domain-specific embedding**: 일반 임베딩보다 false positive 감소

## Use cases

- Customer support chatbots
- Internal knowledge bases (HR/IT/정책)
- E-commerce product search
- Language translation apps
- Content recommendation engines

## 이 출처가 "캐시와 결과 재사용"과 관련된 이유

Redis의 LangCache로 대표되는 **상용 semantic caching** 사례를 정리한 2026년 가이드. 임계값, TTL, false positive 관리 등 운영 노하우와 함께 15× 응답 속도, 50%+ 비용 절감의 정량 벤치를 제시한다. 캐시와 결과 재사용 항목에서 GPTCache 오픈소스 사례와 complement를 이루는 운영·상용 사례.
