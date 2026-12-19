# 08 — retrieval-and-reranking / notes

> 축 08의 분석·종합. "검색·리랭킹이 컨텍스트 합성에 끼치는 영향"을 다섯 가지 관점으로 정리한다.
>
> 출처 번호는 `sources.md`의 [N]을 가리킨다. 모든 quote는 raw 스냅샷에서 직접 발췌했음을 전제로 한다.

---

## 핵심 발견 (3개)

### 발견 1 — Top-k 후보는 기본적으로 "score desc"로 들어가지만, "그래서 끝"이 아니다. 리랭킹·재정렬·그래디언트 게이팅이 컨텍스트 합성의 정상 경로다.

여러 벤더가 공통적으로 "score desc"를 1차 정렬로 채택하지만 ([14] Pinecone `query returns matches ranked by score`, [11] Qdrant "RRF uses only each document's slot in each list"), 그 위에 세 개의 변환 레이어가 거의 항상 더해진다:

1. **Late-interaction / cross-encoder 리랭커**. Cross-encoder reranker는 "separate query / document encoding"을 한꺼번에 joint encoding으로 바꾸기 때문에 first-stage로 쓸 수 없고 reranking 슬롯에만 들어간다 ([13] Qdrant). Cohere Rerank v4.0은 한 호출당 최대 10,000 docs, 자동으로 32,764-token 청크로 자르고 max-pool ([7]); Voyage rerank-2.5는 1,000 docs 한도, 32K 컨텍스트, query에 instruction prepend 가능 ([8]); Cohere와 Voyage 모두 모델 버전 간 score 비교 불가 ([7][8]).
2. **Lost-in-the-middle 재정렬**. Liu et al.의 U-shape 성능 저하를 인용해서, LlamaIndex는 `LongContextReorder`라는 postprocessor를 별도로 둔다 ([21]). 즉 리랭킹이 끝난 후에도 "양 끝으로 모으는" 재정렬이 한 번 더 들어간다.
3. **Reflection / grader-기반 컨디셔널 게이팅**. Self-RAG의 reflection tokens (`Retrieve`, `ISREL`, `ISSUP`, `ISUSE`)은 retrieval을 on-demand로 만들고 ([2]); CRAG는 retrieval evaluator로 Accept / Web-fallback / Refine 세 액션을 선택한다 ([3]); FLARE는 sentence-level 저신뢰 토큰에서만 재검색·재생성한다 ([4]). LangGraph의 self-reflective RAG 그래프는 grader → conditional rewrite → re-retrieve를 하나의 노드 흐름으로 구현한다 ([18][20]).

Anthropic의 최종 권고는 150 → rerank → 20 토큰 청크라는 두 단계 cap이며 ([17] 4-step pipeline), 컨텍스트에 들어가는 top-K는 첫 retrieval의 K가 아니라 rerank 후의 K다. 즉 **"top-k"라는 단어가 가리키는 K는 두 개 이상**이고, 우리 프로젝트의 카운터팩추얼 replay에서 둘을 구분해야 한다.

### 발견 2 — 검색·리랭킹 결과는 컨텍스트에 "구조화된 형태"로 들어가지 않는다. 대부분은 평문 문자열이다.

어떤 메타데이터가 컨텍스트에 실리는지, 어떻게 직렬화되는지가 벤더·라이브러리마다 다르다. 명시적 패턴 다섯 종류를 관찰했다:

- **Pre-formatted prose with citation metadata**: Self-RAG는 생성된 각 claim에 citation을 부착하는 모델을 학습한다 ([2]). citation 자체가 모델 출력의 일부.
- **YAML-string serialization**: Cohere Rerank v4.0은 structured data를 YAML 문자열 리스트로 받는다. 키 순서가 truncation 때문에 의미 있다 — `yaml.dump(d, sort_keys=False)` ([7]).
- **Plain `\n\n`-joined `page_content`**: LangChain LangGraph agentic RAG에서 retrieve_blog_posts tool의 반환은 단순히 `"\n\n".join([doc.page_content for doc in retrieved_docs])`다 — chunk id, score, source URL이 모두 **드롭된다** ([20]).
- **Per-property rerank query**: Weaviate는 `Rerank(prop=..., query=...)` 시그니처로 retrieval query와 rerank query를 분리한다 — retrieval은 topic X로, rerank은 sub-question Y로 ([10]).
- **Score + distance, both surfaced**: Weaviate는 vector distance와 rerank score를 `_additional` 안에 같이 노출한다 ([10]); Pinecone은 `_score`를 시스템 필드로 reserved하고 (`score`라는 사용자 metadata 필드와 충돌 회피) ([14][16]); Qdrant은 점수 자체를 노출하지 않고 rank만 노출하므로 tied-score 문제가 생긴다 ([12]).

이것은 우리 카운터팩추얼 replay의 lineage tracking에 직접 영향을 준다. 같은 chunk가 어떤 reranker를 거쳤는지, 어떤 schema로 직렬화되었는지는 **모델 입력에서 복원할 수 없는 정보**가 많다. **검색·리랭킹 슬롯의 lineage는 harness-side instrumentation 없이는 거의 보이지 않는다** — axis 03 observability의 입력 요구사항이 여기서 또 한 번 강조된다.

### 발견 3 — RAG는 더 이상 "prepend-and-generate"가 아니다. Retrieval 그 자체가 agent의 tool이고, agent는 retrieval mode를 선택한다.

2025-2026의 가장 큰 의미 변화는 LLM이 **retrieval mode 자체를 도구로 고른다**는 점이다. ([19] LangChain 공식: "an LLM-powered agent decides when and how to retrieve during reasoning"). 구체적으로:

- **Auto-routing the retrieval mode**: LlamaParse Index는 4개의 retrieval mode (chunk / files_via_metadata / files_via_content / auto_routed)를 노출하고, LLM이 query 형태에 따라 고른다 ([22]).
- **Composite retrieval across indexes**: 같은 인덱스가 아니라 여러 인덱스에서 가져올 때도 LLM이 어느 sub-index를 호출할지 결정한다 (`CompositeRetrievalMode.ROUTED`). 최종 `rerank_top_n=5`만 컨텍스트로 들어간다 ([22]).
- **Tool = retrieval**: LangChain / LangGraph에서 retrieval은 더 이상 시스템 단계가 아니라 `@tool`로 장식된 함수다 ([20][19]). tool description이 곧 "agent가 무엇을 검색할 수 있는지"의 인터페이스.
- **Tool choice between grep, BM25, semantic**: Sen et al. (arXiv:2605.15184, 인용만 확인됨)와 LlamaIndex blog는 agent가 grep vs semantic vs hybrid를 query 단위로 선택해야 한다고 주장한다 ([23]). hybrid가 우세한 영역(대규모·비정형·자연어 쿼리) vs grep이 우세한 영역(소규모·정형 코드/마크다운) — 둘 다 같은 도구 박스 안에 있어야 한다.
- **Active retrieval during generation**: FLARE의 forward-looking 쿼리는 retrieval query가 user prompt가 아니라 LM의 예측 다음 문장이라는 점이다 ([4]). agent가 생성하면서 검색한다 — 즉 "검색은 답변 전에 한 번"이라는 정적 가정은 이미 깨졌다.

이 발견은 우리 프로젝트의 "context lineage" 정의를 다시 쓰게 한다: 검색이 도구이면, 도구 호출의 입력은 user prompt가 아니라 agent의 중간 state (예: `last_assistant_message`, `grader_decision`, `forward_looking_sentence`)가 된다. lineage는 user turn 단위가 아니라 **agent cycle 단위**로 모델링해야 의미가 있다.

---

## Verifiable vs Unverified 클레임

### 검증된 클레임 (raw 스냅샷에 직접 등장)

- **RAG 두 formulation**: `RAG-Sequence` (한 passage를 전체 시퀀스에) vs `RAG-Token` (토큰마다 다른 passage) — Lewis et al. abstract 직접 인용 ([1]).
- **Cohere Rerank v4.0 chunk 단위 = 32,764 token** — Cohere 공식 best-practices 페이지에 명시 ([7]).
- **Voyage rerank-2.5 = 32K 컨텍스트, 1,000 docs max, query는 8,000 token까지** — Voyage 공식 docs ([8]).
- **Anthropic Contextual Retrieval: 49% (Contextual Embeddings+BM25) / 67% (+ Cohere rerank) retrieval failure 감소** — Anthropic blog ([17]).
- **Qdrant default RRF k=2, weight=equal; 권장 sweep 1,2,5,20,61** — Qdrant 공식 article ([12]).
- **Weaviate hybrid의 `alpha=1`은 pure vector, `alpha=0`은 pure keyword** — Weaviate 공식 ([9]).
- **Pinecone alpha = 0.75/0.5/0.25 starting points (dense-leaning / balanced / sparse-leaning)** — Pinecone 공식 ([14]).
- **Cohere v4.0 scores are NOT comparable with v3.5** — Cohere 공식 + Pinecone 공식 양쪽 ([7][15]).
- **PLAID = 7× GPU / 45× CPU late-interaction speedup vs vanilla ColBERTv2** — paper abstract 직접 인용 ([6]).
- **LangGraph self-reflective RAG = grader 노드 + conditional rewrite 노드 + re-retrieve 노드** — LangChain 공식 튜토리얼 ([18][20]).
- **LlamaIndex `LongContextReorder`는 Liu et al. 2307.03172를 인용해 U-shape 성능 문제에 대응** — LlamaIndex 공식 ([21]).

### Unverified / single-source / 메타데이터 누락 클레임

- **CRAG 논문 저자 소속 / 라이선스**: arXiv 페이지는 `Yan, Gu, Zhu, Ling`만 표시하고 라이선스는 `nonexclusive-distrib` ([3]). USTC 소속은 일반적이지만 raw에 명시 안 됨 → `unknown`.
- **Self-RAG의 reflection tokens 의미는 LangChain blog에서만 확인됨** — 본 논문 PDF body는 fetch 하지 않음 ([2]).
- **Pinecone `cohere-rerank-3.5` deprecation timeline (2026-07-01 deprecate, 2026-08-01 auto-reroute)** — Pinecone 공식 docs 단일 출처 ([15]).
- **FLARE의 confidence threshold 값 / 사용된 모델 사이즈** — raw abstract만 발췌, paper body는 미확보 ([4]).
- **PLAID의 centroid pruning의 정확한 알고리즘** — abstract만 발췌, paper body는 미확보 ([6]).
- **Sen et al. arXiv:2605.15184 (grep-is-all-you-need)** — LlamaIndex blog가 단일 인용 ([23]). arXiv ID는 정확한지 미확인 (2605는 2026-05 호).
- **ColBERT repo의 최신 star 수 (3.9k)** / latest commit 날짜 — GitHub 페이지에서 캡처했으나 시점 명시 안 됨 ([5]).
- **LlamaIndex / LangChain retrievers의 default `similarity_top_k`** — LlamaIndex docs에 명시적 default 값이 없음 ([21]). `2`는 예시 코드의 값일 뿐.
- **Milvus hybrid search** — webfetch가 timeout 되어 raw 확보 못함. 출처 자체를 sources.md에 넣지 않았음.
- **agentic RAG의 실제 latency 분포** ([19] docs는 "variable"이라고만 명시, 구체 수치 없음).
- **Cross-encoder rerank이 정말로 vector-only first-stage를 항상 이긴다는 일반 명제** — Qdrant 측 자체 데이터에서도 3/5 데이터셋은 held-out 검증 실패 ([13]). 일반 명제로는 거짓에 가까움.

---

## 후보 측정 대상 (measurement targets for our project)

우리 프로젝트가 counterfactual replay로 검증 가능한 "검색·리랭킹 슬롯" 측정 항목. 우선순위 순.

### Tier 1 — 모든 harness에서 즉시 측정 가능

1. **Top-K 명세 두 개 분리**
   - `first_stage_top_k` — retriever가 반환하는 후보 수 (e.g., 100, 150, 200).
   - `final_context_k` — reranker / postprocessor 이후 모델 입력에 합쳐지는 chunk 수 (Anthropic 20, LlamaIndex composite 5, Cohere docs의 일반적 5-10).
   - 측정: 매 request의 trace에서 두 K를 별도 필드로 캡처. 둘이 같은 K면 lineage가 ambiguous.

2. **Rerank stage 위치와 모델명**
   - 어느 슬롯(retriever in-vector / postprocessor / tool call)에서 일어나는지.
   - 모델명 (bge-reranker-v2-m3 / cohere-rerank-4-fast / voyage-rerank-2.5 / jina-reranker-v2 / sentence-transformer cross-encoder / LLM rerank).
   - 측정: rerank call의 span attribute. 호출 횟수와 `top_n` 파라미터.

3. **Retrieval mode 선택**
   - dense / sparse / hybrid / agentic (auto_routed) / tool (= LangChain `@tool`).
   - 측정: retriever 호출의 mode 필드. agentic일 때는 mode 결정의 LLM call도 별도 span으로 캡처 ([22][19]).

4. **Score / ranking metadata 보존 여부**
   - 입력 컨텍스트에 score, doc_id, source URL이 보존되는지 vs `page_content`만 drop되는지 ([20]의 LangGraph tool return은 drop, [10] Weaviate는 보존).
   - 측정: 모델 입력의 stringified chunk를 파싱하여 id·URL 포함 여부 검사.

### Tier 2 — instrumentation이 있어야 측정 가능

5. **Active retrieval 빈도**
   - FLARE 패턴 ([4])이 일어나는지 — 즉 user turn 사이에 추가 retrieval call이 있는지.
   - 측정: agent trace에서 retriever call 수 / turn. CRAG ([3])/Self-RAG ([2]) 도 동일 패턴.

6. **Hybrid fusion method**
   - RRF / DBSF / alpha-weighted dotproduct / filter-then-rank / ScoreFusion / Reciprocal Rerank Fusion ([9][11][12][14][16]).
   - 측정: retriever 내부 trace 또는 query log에서 method 식별.

7. **Contextual retrieval 적용 여부**
   - chunk에 50–100 token의 context prepend가 되어 있는지 ([17]).
   - 측정: embedding 단계의 입력 토큰 수 vs 원본 chunk 토큰 수의 차. (delta > 0이면 contextualization 적용.)

8. **Chunking & overlap policy**
   - chunk size, overlap, boundary function (sentence / paragraph / recursive / structural).
   - 측정: ingester config 또는 ingestion trace.

### Tier 3 — counterfactual replay 시 비교 대상

9. **Top-K 변화에 대한 답변 품질 곡선** — Anthropic은 5/10/20 비교, 20이 optimal ([17]). 우리도 K=5, 10, 20, 50 비교 가능.
10. **Rerank off vs on, with vs without** — [13] Qdrant 데이터처럼 held-out query에 rerank가 이기는지 확인.
11. **Top-K ordering intervention** — 의도적으로 chunk 순서를 역순으로 shuffle했을 때 답변이 어떻게 변하는지 → axis 02 (Lost-in-the-middle)와 직접 연결.
12. **Tool description 변형 실험** — LangGraph tool description을 바꿨을 때 agent가 retrieval mode를 어떻게 고르는지 ([22] auto_routed의 핵심은 description).

---

## cross_axis_links

> 축 02, 03, 07이 이 축과 강하게 교차한다. SEARCH_KEYWORDS.md가 명시한 링크.

### axis 02 — context-engineering

- **Lost-in-the-middle** ([21])가 rerank 이후의 재정렬을 강제한다. 우리 카운터팩추얼 replay의 "Top-K shuffle" 실험은 축 02의 Liu et al. (2307.03172)와 직접 연결.
- **Contextual Retrieval** ([17])은 축 02의 "어떤 정보를 컨텍스트에 포함할 것인가"의 핵심 사례. ingest-time cost vs query-time relevance trade-off는 axis 09 cost-latency의 일부.
- **Anthropic effective-context-engineering blog** ([17]은 부분 인용)와 [17]의 "context is a finite resource" 정서는 동일 선상.

### axis 03 — observability

- 검색·리랭킹 슬롯은 **유스페이스 표준이 없다**. Cohere score [0,1] ([7]), Weaviate score+distance ([10]), Pinecone `_score` ([14]), Qdrant rank only ([12]) — 모두 다른 형태로 노출. axis 03의 LLM span attribute가 어떻게 retrieval score / id / source를 캡해야 표준 lineage가 되는지가 08의 핵심 질문.
- LangGraph의 self-reflective RAG ([18][20])는 LangSmith trace에서 모든 노드 호출이 보인다 — 모델 입력에는 `page_content`만 있지만 trace에는 grader· rewrite· retrieval 호출이 모두 남는다. 이 duality (input-string ≠ trace-event)는 observability 도구의 가장 중요한 설계 포인트.

### axis 07 — memory-architectures

- Self-RAG / CRAG / FLARE는 retrieval이 메모리의 일부로 작동한다. Self-RAG의 `Retrieve` 토큰은 "지금 retrieve?"라는 메모리-결정이다 ([2]).
- LangChain의 "any KB can become a tool" ([19])은 memory와 retrieval의 경계를 흐리게 한다. Zep / Mem0 / Letta 같은 메모리 시스템이 retrieval 시스템 위에 어떻게 앉는지가 07+08의 교차점.
- LlamaIndex의 composite retriever는 여러 인덱스를 한 retrieval 인터페이스로 묶는다 ([22]). 이는 07의 "여러 메모리 스토어를 단일 retrieval surface로"와 정확히 같은 패턴.

---

## 한계 / 추가로 알아야 할 것

- **Milvus의 hybrid search** — webfetch가 timeout. 추후 별도 sub-agent가 필요.
- **agentic RAG의 latency 실측치** — 모든 vendor docs가 "variable"이라만 표기. 우리 프로젝트 자체적으로 측정해야 함.
- **Cohere와 Voyage의 instruction-following rerank이 정말로 cross-encoder와 다른지** — Voyage docs는 "rerankers are cross-encoders"라고 명시 ([8]), 그런데 동시에 "instructions can be appended to query"라고 함. 논문 수준의 모순이 있는 듯한데 paper body 미확보.
- **self-RAG의 9B 모델이 production-grade agent에서 쓰이는 사례** — Self-RAG 원논문은 7B/13B로 ChatGPT 추월을 주장 ([2])하지만 2024-2026 production 사례는 발견 못함.
- **RAGatouille, sentence-transformers, FlashRank** 등 오픈소스 cross-encoder — sources.md에 들어가지 않았음. 별도 sub-agent로.

---

## 메모: 우리 프로젝트가 직접 답할 수 있는 질문 후보

1. "Top-K=10으로 retrieve하고 rerank 없이 모델에 넣을 때 vs Top-K=150 retrieve → rerank → top-20 일 때, 답변 품질·토큰 비용·latency는 어떻게 trade-off되는가?" — [13][17] 모두 같은 결론을 다른 데이터로 보여줬는데, 우리 도구로 직접 측정 가능.
2. "검색 결과를 `page_content`만 합쳐서 모델에 넣는 패턴 (LangGraph @tool, [20]) vs citation을 명시적으로 prepend하는 패턴 (Self-RAG, [2])은 동일 데이터에서 답변 정확도가 다른가?" — citations이 prompt에 없을 때 환각률이 axis 10 (evaluation-benchmarks)와 교차.
3. "agent가 retrieval mode (dense vs hybrid vs grep)를 매 query 선택하도록 하면 latency는 얼마나 변동하는가?" — [23] 주장 검증.
4. "rerank on/off가 같은 harness에서 답변에 미치는 영향은?" — [13]의 held-out 검증을 우리 harness의 SWE-bench equivalent 작업로로 옮.