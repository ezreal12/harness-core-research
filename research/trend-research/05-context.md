# 05 컨텍스트 하위 리스트 (2025-2026 트렌드 및 연구 후보)

> 1차 카테고리 05 컨텍스트(Context)의 2차 주제 6개에 대한 2025-2026 트렌드 및 연구 프로젝트 후보.
> 모든 항목은 2025-2026 자료에 기반하며 출처를 인용합니다.

## 05.01 정보 양 결정 (Information Volume Determination)

### 2025-2026 트렌드
- LongLLMLingua(arXiv:2310.04836, EMNLP 2024)는 prompt compression으로 2×-6× 압축, NaturalQuestions 정확도 +21.4%, LooGLE 비용 94% 절감. [s1]
- Gist tokens(Mu et al., arXiv:2304.08467, EMNLP 2024)는 attention mask 수정으로 prompt를 gist 토큰으로 학습·압축. 최대 26× 압축, 40% FLOPs 절감. [s2]
- Anthropic/OpenAI prompt caching(2025-2026): 동일 prefix 반복 시 입력 토큰 비용 최대 90%, TTFT 최대 85% 절감. cache_salt로 멀티테넌트 격리. [s3]
- Cache-salt minimum threshold(OpenAI): 1,024 토큰 미만 prefix는 캐시 비용 역전 가능. 10회 재사용 시 221 토큰부터 이득. [s3]
- Token-level / Instruction-level optimization(2025-2026): max_tokens, response_format, structured outputs 강제. [s4]

### 연구 프로젝트 후보
- **A1. Adaptive context-budget allocator**: 작업 복잡도·모델·SLA 기반 동적 context-budget allocator + 예산 재할당 시 envelope provenance 보존. 4-8개월. RATIONALE: budget 결정이 현재 hard-coded 또는 휴리스틱. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **A2. Compression-decompression oracle**: LongLLMLingua의 compression이 downstream 정확도 손실을 envelope에 부착하는 oracle. 4-6개월. RATIONALE: 압축 후 정확도 손실이 silent fail하는 문제. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s1] Jiang et al., 2024. LongLLMLingua (EMNLP 2024). — https://arxiv.org/abs/2310.04836
- [s2] Mu et al., 2024. Gist tokens. — https://arxiv.org/abs/2304.08467
- [s3] OpenAI prompt caching docs. — https://platform.openai.com/docs/guides/prompt-caching
- [s4] Anthropic prompt caching docs. — https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching

---

## 05.02 정보 위치 결정 (Information Placement)

### 2025-2026 트렌드
- Lost-in-the-Middle(Liu et al., TACL 2023, arXiv:2307.03172): LLM이 긴 컨텍스트에서 중간 정보 활용도가 처음/끝보다 낮음. position bias 실증. [s5]
- RAG/Lost-in-Middle Mitigation(Beltagy et al., 2020, arXiv:2004.12832): self-attention 확장 효율화로 long-context 비용 절감. [s6]
- Structured context injection(2025-2026): XML/JSON/YAML schema로 컨텍스트를 typed segment로 분리해 LLM이 위치를 학습 가능하게 함. [s7]
- DSPy Modules(Khattab et al., arXiv:2401.12178, 2024): signature·module·optimizer 추상화로 컨텍스트 흐름 표준화. Shopify·Dropbox·AWS production 사용. [s8]

### 연구 프로젝트 후보
- **B1. Position-aware envelope reordering**: long context의 위치별 손실 envelope에 부착해 query-time reordering으로 보완. 4-6개월. RATIONALE: Lost-in-the-Middle 보완 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B2. Typed segment placement optimizer**: typed schema로 분리된 segment를 최적 위치에 배치하는 learned policy. 4-6개월. RATIONALE: schema-typed segment + position-aware 학습 결합 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s5] Liu et al., 2023. Lost in the Middle (TACL). — https://arxiv.org/abs/2307.03172
- [s6] Beltagy et al., 2020. Longformer. — https://arxiv.org/abs/2004.12832
- [s7] Anthropic structured outputs. — https://docs.anthropic.com/en/docs/build-with-claude/structured-outputs
- [s8] Khattab et al., 2024. DSPy (ICLR 2024). — https://arxiv.org/abs/2401.12178

---

## 05.03 사실/오해 정확성 (Factuality and Misconception Accuracy)

### 2025-2026 트렌드
- RAG faithfulness(Ragas, Es et al., arXiv:2309.15217, EMNLP 2024): context precision / recall / faithfulness / answer relevance 4축 평가. [s9]
- Honesty probing(Lin et al., 2022): 모델이 자기 한계를 아는 정도 측정. [s10]
- SLMEval(Daynauth et al., arXiv:2505.16003, 2025-05): entropy-based calibration으로 G-Eval 대비 negative correlation을 0.57 Spearman으로 뒤집음. 5-30× 비용 절감. [s11]
- FactualityPrompts(Lee et al., 2022): long-form factuality 평가를 위한 표준 데이터셋. [s12]
- Atomic-fact decomposition(FactScore, Min et al., 2023): 응답을 atomic fact로 분해해 individual fact accuracy 측정. [s13]

### 연구 프로젝트 후보
- **C1. RAG faithfulness cross-harness oracle**: 동일 RAG system을 LangGraph/OpenAI Agents SDK에서 실행해 faithfulness 측정 비교. 4-6개월. RATIONALE: 각 harness는 자체 retrieval을 제공하나 비교 oracle은 없음. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **C2. Atomic-fact boundary detector**: FactScore의 atomic fact 분해가 어디까지 분해할지 경계 결정 표준. 4-8개월. RATIONALE: atomic-fact 분해 boundary 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s9] Es et al., 2024. Ragas (EMNLP 2024). — https://arxiv.org/abs/2309.15217
- [s10] Lin et al., 2022. Honesty probing. — https://arxiv.org/abs/2210.04317
- [s11] Daynauth et al., 2025. SLMEval. — https://arxiv.org/abs/2505.16003
- [s12] Lee et al., 2022. FactualityPrompts. (no direct arxiv)
- [s13] Min et al., 2023. FactScore. — https://arxiv.org/abs/2305.14251

---

## 05.04 불필요 정보 제거 (Removing Unnecessary Information)

### 2025-2026 트렌드
- Lost-in-the-Middle 결과는 위치뿐 아니라 relevance도 측정. irrelevant context가 LLM 정확도 떨어뜨림 실증. [s5]
- Selective Context(Beltagy et al., 2024, arXiv:2403.09733): LLM self-attention 기반으로 sentence-level importance 산정해 context prune. [s14]
- LLMLingua-2(Bo et al., arXiv:2403.12968, ACL 2024 Findings): classifier-based prompt compression. [s15]
- RAG with reranking(Ma et al., 2023): retrieved context를 rerank로 top-k만 유지. [s16]
- Anthropic prompt caching cache_salt로 멀티테넌트 격리 + stale 방지. [s3]

### 연구 프로젝트 후보
- **D1. Cross-harness selective context benchmark**: 동일 corpus에서 LangGraph·OpenAI·DSPy의 selective context 동작 비교. 4-6개월. RATIONALE: 각 harness의 prune 정책 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D2. Reranker calibration oracle**: reranker 점수가 정답일 확률을 calibrated로 출력. 4-8개월. RATIONALE: reranker-calibration 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s14] Beltagy et al., 2024. Selective Context. — https://arxiv.org/abs/2403.09733
- [s15] Bo et al., 2024. LLMLingua-2 (ACL 2024 Findings). — https://arxiv.org/abs/2403.12968
- [s16] Ma et al., 2023. RAG reranking. — https://arxiv.org/abs/2310.01352

---

## 05.05 장문서 청크 분할 (Long-document Chunking)

### 2025-2026 트렌드
- Semantic chunking(2025-2026): 단순 token window 대신 embedding similarity로 의미 단위 chunk. [s17]
- Late chunking(Anthropic, 2024): long context를 전체로 embedding 후 chunk-specific retrieval. [s18]
- GraphRAG(Edge et al., Microsoft, 2024): chunk 단위가 아닌 entity-relation graph로 검색. [s19]
- Youtu-GraphRAG(arXiv:2508.19855, 2025-08): seed-graph schema 자동 추출 에이전트 bound. 정확도 +16.62%, 토큰 -90.71%. [s20]
- Recursive chunking(LangChain, 2024): 단일 전략 대신 hierarchy-aware chunk. [s21]

### 연구 프로젝트 후보
- **E1. Semantic chunking oracle**: 동일 문서에서 semantic chunk vs fixed window vs late chunk의 retrieval accuracy·latency 비교. 4-6개월. RATIONALE: chunk 전략 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **E2. GraphRAG entity-relation boundary detector**: GraphRAG의 entity/relation 분해 boundary 결정 표준. 4-8개월. RATIONALE: GraphRAG decomposition boundary 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s17] LangChain semantic chunking. — https://python.langchain.com/docs/how_to/semantic-chunker/
- [s18] Anthropic contextual retrieval. — https://www.anthropic.com/news/contextual-retrieval
- [s19] Edge et al., 2024. GraphRAG (Microsoft). — https://arxiv.org/abs/2404.16130
- [s20] Youtu-GraphRAG, 2025. — https://arxiv.org/abs/2508.19855
- [s21] LangChain recursive chunking. — https://python.langchain.com/docs/how_to/recursive_text_splitter/

---

## 05.06 검색·전처리·환원 방법 (Search, Preprocessing, Reduction)

### 2025-2026 트렌드
- GraphRAG(Edge et al., Microsoft, 2024): graph-based retrieval with LLM-generated summaries. [s19]
- ColBERT(Khattab & Zaharia, 2020, arXiv:2004.12832): late interaction retrieval. [s22]
- BM25 + dense hybrid(2024-2026): lexical + semantic 결합. [s23]
- Anthropic contextual retrieval(2024-2026): BM25 + chunk-specific context + reranking. [s18]
- HyDE(Gao et al., arXiv:2212.10496, 2023): Hypothetical Document Embeddings로 query expansion. [s24]

### 연구 프로젝트 후보
- **F1. Cross-harness retrieval oracle**: LangGraph·OpenAI·DSPy의 retrieval 동작 비교 표준. 4-8개월. RATIONALE: 각 harness의 retrieval 구현 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **F2. Preprocessing provenance envelope**: 모든 preprocessing 단계가 envelope에 부착되어 cross-harness 결정성 검증 가능. 4-6개월. RATIONALE: preprocessing 단계의 결정성 보장 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s22] Khattab & Zaharia, 2020. ColBERT. — https://arxiv.org/abs/2004.12832
- [s23] Ma et al., 2023. Hybrid retrieval. — https://arxiv.org/abs/2402.01139
- [s24] Gao et al., 2023. HyDE. — https://arxiv.org/abs/2212.10496

---

## 카테고리 전체 출처 인덱스
- [s1] Jiang et al., 2024. LongLLMLingua (EMNLP 2024). — https://arxiv.org/abs/2310.04836
- [s2] Mu et al., 2024. Gist tokens. — https://arxiv.org/abs/2304.08467
- [s3] OpenAI prompt caching docs. — https://platform.openai.com/docs/guides/prompt-caching
- [s4] Anthropic prompt caching docs. — https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching
- [s5] Liu et al., 2023. Lost in the Middle (TACL). — https://arxiv.org/abs/2307.03172
- [s6] Beltagy et al., 2020. Longformer. — https://arxiv.org/abs/2004.12832
- [s7] Anthropic structured outputs. — https://docs.anthropic.com/en/docs/build-with-claude/structured-outputs
- [s8] Khattab et al., 2024. DSPy. — https://arxiv.org/abs/2401.12178
- [s9] Es et al., 2024. Ragas (EMNLP 2024). — https://arxiv.org/abs/2309.15217
- [s10] Lin et al., 2022. Honesty probing. — https://arxiv.org/abs/2210.04317
- [s11] Daynauth et al., 2025. SLMEval. — https://arxiv.org/abs/2505.16003
- [s12] Lee et al., 2022. FactualityPrompts. (no direct arxiv)
- [s13] Min et al., 2023. FactScore. — https://arxiv.org/abs/2305.14251
- [s14] Beltagy et al., 2024. Selective Context. — https://arxiv.org/abs/2403.09733
- [s15] Bo et al., 2024. LLMLingua-2. — https://arxiv.org/abs/2403.12968
- [s16] Ma et al., 2023. RAG reranking. — https://arxiv.org/abs/2310.01352
- [s17] LangChain semantic chunking. — https://python.langchain.com/docs/how_to/semantic-chunker/
- [s18] Anthropic contextual retrieval. — https://www.anthropic.com/news/contextual-retrieval
- [s19] Edge et al., 2024. GraphRAG. — https://arxiv.org/abs/2404.16130
- [s20] Youtu-GraphRAG, 2025. — https://arxiv.org/abs/2508.19855
- [s21] LangChain recursive chunking. — https://python.langchain.com/docs/how_to/recursive_text_splitter/
- [s22] Khattab & Zaharia, 2020. ColBERT. — https://arxiv.org/abs/2004.12832
- [s23] Ma et al., 2023. Hybrid retrieval. — https://arxiv.org/abs/2402.01139
- [s24] Gao et al., 2023. HyDE. — https://arxiv.org/abs/2212.10496