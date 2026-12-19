---
url: https://gorilla.cs.berkeley.edu/blogs/6_api_zoo.html
title: The API Zoo: A Keystone for Building API-connected LLMs
fetched_at: 2026-08-31
source_type: blog
relevance: tool-result-interpretation
authors: Raman Varma (UC Berkeley Gorilla Project)
year: 2024
venue: Gorilla Project Blog (2024-02-16)
---

# The API Zoo: A Keystone for Building API-connected LLMs

The rapid pace at which API documentation evolves presents a significant challenge for the development of LLMs that use tools via API calls. Keeping up with the latest changes, deprecations, and new releases is difficult, which necessitates a dynamic repository that can keep pace with these constant updates. The API Zoo — a community-maintained repository of up-to-date API documentation — aims to address this challenge. This blog explores some of the benefits of the API Zoo, such as its role in API discovery, adapting to evolving API documentation, serving as a great data source for model training, and facilitating Retrieval Aware Training (RAT) and retrieval mode inference.

## A Rich Data Source for Model Training

The API Zoo offers a great source of structured data for those interested in training their own LLMs to use tools via API calls. Each API documentation added to the API Zoo follows a strict format, which contains fields for **arguments, versioning, example usage, and more**. The detailed API data contained in the API Zoo can be used to teach LLMs about the **syntax and semantics of APIs** across a wide range of domains.

The inclusion of **meta-data, such as performance metrics for models exposed via ML APIs, and functional descriptions** enables LLMs trained on the API Zoo to make informed decisions about which API to call under different circumstances.

## Facilitating Retrieval Mode Inference

The API Zoo powers **Retrieval Aware Training (RAT)** and retrieval-mode inference:
- Retrieval Aware Training teaches the LLM to use a "Use this API documentation for reference: <retrieved_API_doc_JSON>" preamble.
- At inference time, a retriever fetches the most up-to-date API doc and prefixes it to the prompt.

## Keeping Up with the Evolving Nature of API Documentation

AWS APIs alone underwent **30+ modifications in one day**. The dynamic nature of API documentation creates significant challenges — retraining schedules of LLMs cannot keep up. The API Zoo solves this by acting as a constantly-updated external memory: LLM queries the latest API doc, parses **arguments, error semantics, response schema** from it, and produces calls consistent with the most recent contract.

## 이 출처가 "도구 결과 해석"과 관련된 이유

API Zoo blog는 "도구 호출 결과를 해석하기 위해서는 **그 결과를 만든 API의 최신 시맨틱(인수, 응답 스키마, 에러 케이스, 메타데이터)**을 항상 알고 있어야 한다"는 사실을 강조한다. AWS API가 하루에 30번 이상 바뀌는 사례는 **API 응답의 스키마와 시맨틱이 시간에 따라 변할 수 있고, 결과 파싱도 함께 업데이트되어야 함**을 보여준다. 또한 RAT(Retrieval Aware Training) 프레임워크는 "문서를 보고 호출을 생성"하는 메커니즘을 명시적으로 학습시킴으로써, **결과 해석 자체가 API 문서 검색 + 해석 + 호출 생성의 파이프라인**임을 정의한다. 이 패턴은 08.04 도구 결과 해석의 핵심 과제(스키마 변화 대응, 메타데이터 통합, 에러 응답 분기)에 직접적인 답을 제공한다.
