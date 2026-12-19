---
url: https://github.com/zilliztech/GPTCache
title: GPTCache: A Library for Creating Semantic Cache for LLM Queries
fetched_at: 2026-08-31
source_type: github
relevance: cache-reuse
authors: zilliztech
year: 2026
venue: GitHub (8.2k stars, MIT license) — Zilliz open source project
---

# GPTCache: A Library for Creating Semantic Cache for LLM Queries

**슬로건:** Slash Your LLM API Costs by 10x 💰, Boost Speed by 100x ⚡

## 핵심 컨셉

LLM 서비스는 데이터 지역성(data locality)이 강하다 → 자주 묻는 질문과 비슷한 질문이 반복된다. 그러나 exact match 캐시는 LLM 쿼리의 변동성 때문에 히트율이 낮다.

**GPTCache는 semantic cache**를 채택해 임베딩 기반 유사도 검색으로 캐시 히트 확률을 높인다.

## 작동 방식

1. 쿼리를 임베딩 벡터로 변환 (OpenAI / ONNX / HuggingFace / Cohere / fastText / SentenceTransformers 등 지원)
2. Vector Store에서 K개 최근접 쿼리 검색 (Milvus, FAISS, Hnswlib, PGVector, Chroma, Qdrant, Weaviate 지원)
3. Similarity Evaluator가 매치 여부 판정 (거리 / ONNX albert-duplicate / exact / BM25 등)
4. 캐시 히트 시 LLM 호출 생략

## 주요 모듈

- **LLM Adapter**: OpenAI / langchain / minigpt4 / llamacpp / dolly / HF Hub / Bard / Anthropic
- **Multimodal Adapter**: OpenAI Image Create, Audio Transcribe, Replicate BLIP, Stability, HF Stable Diffusion
- **Cache Storage**: SQLite, DuckDB, PostgreSQL, MySQL, MariaDB, SQL Server, Oracle, DynamoDB, MongoDB, Redis, Minio, HBase, ElasticSearch
- **Cache Manager**: LRU/FIFO/LFU/RR eviction + Redis/memcached 기반 분산 캐싱
- **Similarity Evaluator**: 거리 기반 / 모델 기반 / exact / numpy linalg / BM25

## 성능 지표

- **Hit Ratio**: 캐시 성공 비율
- **Latency**: 캐시 응답 시간
- **Recall**: 실제로 캐시 가능했던 쿼리 중 캐시가 서빙한 비율

## 이 출처가 "캐시와 결과 재사용"과 관련된 이유

GPTCache는 LLM 결과를 exact match가 아닌 임베딩 유사도로 재사용하는 **semantic caching**의 사실상 표준 오픈소스 구현이다. LangChain/llama_index와 통합되어 있으며 비용 10× 절감·속도 100× 향상을 주장한다. 캐시와 결과 재사용 항목의 1차 사례.
