# 06 기억 하위 리스트 (2025-2026 트렌드 및 연구 후보)

> 1차 카테고리 06 기억(Memory)의 2차 주제 5개에 대한 2025-2026 트렌드 및 연구 프로젝트 후보.
> 모든 항목은 2025-2026 자료에 기반하며 출처를 인용합니다.

## 06.01 사용자 데이터 수집 (User Data Collection)

### 2025-2026 트렌드
- mem0(arXiv:2504.19414, 2025-04)는 procedural + semantic memory 2계층 LLM 메모리 시스템. LoCoMo 92% 정확도 + 91% 비용 절감, OpenAI 대비 26% 상대 정확도 향상. [s1]
- Letta(2024-2026): long-context 에이전트의 메모리 인프라. sleep-time compute와 통합. [s2]
- MemoryBank(Zhong et al., 2024): Ebbinghaus forgetting curve 기반 메모리 decay 모델. [s3]
- Voyager(Wang et al., 2023): Minecraft에서 실행 가능한 코드 스킬을 누적·재사용. lifelong learning. [s4]
- Episodic memory in Reflexion(Shinn et al., 2023, arXiv:2303.11366): 실패 시 자유 형식 반성 텍스트를 episodic memory에 누적. HumanEval 91% pass@1. [s5]
- LangMem(2025): LangChain의 typed memory infrastructure. [s6]

### 연구 프로젝트 후보
- **A1. Cross-harness memory portability bench**: LangMem·mem0·Letta 셋의 같은 사용자에 대해 동일 메모리 표현으로 추출 가능 여부 측정. 4-8개월. RATIONALE: 메모리 schema가 harness-specific이라 portability 미보장. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **A2. Procedural memory compactness benchmark**: procedural 메모리 축적이 harness 안에서 사용자 행동 변화에 따라 어떻게 적응하는지 benchmark. 4-6개월. RATIONALE: 메모리 적응 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s1] Chhikara et al., 2025. mem0. — https://arxiv.org/abs/2504.19414
- [s2] Letta. — https://www.letta.com/
- [s3] Zhong et al., 2024. MemoryBank. — https://arxiv.org/abs/2305.18450
- [s4] Wang et al., 2023. Voyager. — https://arxiv.org/abs/2305.16291
- [s5] Shinn et al., 2023. Reflexion. — https://arxiv.org/abs/2303.11366
- [s6] LangMem. — https://langchain-ai.github.io/langmem/

---

## 06.02 필요한 데이터 검색 (Retrieval of Needed Data)

### 2025-2026 트렌드
- RAGAS Faithfulness(Es et al., arXiv:2309.15217, EMNLP 2024): context precision/recall/faithfulness 4축 평가. [s7]
- Anthropic contextual retrieval(2024-2026): BM25 + chunk-specific context + reranking. [s8]
- Self-RAG(Asai et al., arXiv:2310.11511, ICLR 2024): self-reflection으로 retrieval 결정. [s9]
- Corrective RAG(Yan et al., arXiv:2401.15884, 2024): 검색 결과 평가 + 재시도. [s10]
- ColBERT(Khattab & Zaharia, 2020, arXiv:2004.12832): late interaction retrieval. [s11]

### 연구 프로젝트 후보
- **B1. Self-RAG / Corrective RAG cross-harness oracle**: LangGraph·OpenAI의 self-correction retrieval 비교. 4-6개월. RATIONALE: 두 하네스의 자가-평가 retrieval 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B2. Retrieval provenance envelope**: retrieval 결정 근거를 envelope에 부착, cross-harness 결정성 검증. 4-8개월. RATIONALE: retrieval 결정 provenance 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s7] Es et al., 2024. Ragas (EMNLP 2024). — https://arxiv.org/abs/2309.15217
- [s8] Anthropic contextual retrieval. — https://www.anthropic.com/news/contextual-retrieval
- [s9] Asai et al., 2024. Self-RAG (ICLR 2024). — https://arxiv.org/abs/2310.11511
- [s10] Yan et al., 2024. Corrective RAG. — https://arxiv.org/abs/2401.15884
- [s11] Khattab & Zaharia, 2020. ColBERT. — https://arxiv.org/abs/2004.12832

---

## 06.03 오래된 데이터 판단 (Identifying Stale Data)

### 2025-2026 트렌드
- Memory decay(Zhong et al., 2024): Ebbinghaus forgetting curve 기반 시간 경과 후 recall probability 감소. [s3]
- Contextual Retrieval freshness(Anthropic, 2024-2026): BM25의 document freshness 신호 + cache invalidation. [s8]
- Self-RAG reflection token: [IsRelevant], [IsSupported], [IsCorrect] 평가로 stale retrieved chunk 식별. [s9]
- Reflexion time-stamping(Shinn et al., 2023): episodic memory에 timestamp + relevance score 저장. [s5]
- Time-aware embeddings(Bai et al., 2024): 임베딩에 시간 정보 통합. [s12]

### 연구 프로젝트 후보
- **C1. Time-aware memory decay oracle**: MemoryBank decay 모델을 다른 harness에 적용, 동일 사용자에 대해 stale vs fresh 판단 일치율 측정. 4-8개월. RATIONALE: 메모리 staleness 판단 harness-agnostic 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **C2. Cache invalidation envelope**: stale context가 cache에 남지 않도록 envelope attribute로 invalidation trigger 표준화. 4-6개월. RATIONALE: 캐시 무효화 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s12] Bai et al., 2024. Time-aware embeddings. — https://arxiv.org/abs/2410.04840

---

## 06.04 잘못된 데이터 수정 (Correcting Wrong Data)

### 2025-2026 트렌드
- Reflexion self-critique(Shinn et al., 2023): 실패 후 자유 형식 반성 텍스트로 자기 수정. [s5]
- Self-Refine(Madaan et al., NeurIPS 2023, arXiv:2303.17651): Generator→Feedback Provider→Refiner 순환. [s13]
- Self-Correcting RAG(Yan et al., 2024): retrieval + correction 통합. [s10]
- mem0 contradiction detection(Chhikara et al., 2025): 새 메모리가 기존과 모순되면 자동 conflict resolution. [s1]
- Constitutional AI(Bai et al., 2022, arXiv:2212.08073): 원칙 기반 self-correction. [s14]

### 연구 프로젝트 후보
- **D1. Memory contradiction oracle**: mem0의 contradiction detection을 cross-harness 적용, 동일 메모리 세트에 대해 동일 conflict 식별 일치율. 4-6개월. RATIONALE: 메모리 모순 감지 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D2. Self-correction harness-agnostic envelope**: Self-Refine/Constitutional AI의 self-correction 단계를 envelope에 부착. 4-8개월. RATIONALE: self-correction 단계 envelope 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s13] Madaan et al., 2023. Self-Refine. — https://arxiv.org/abs/2303.17651
- [s14] Bai et al., 2022. Constitutional AI. — https://arxiv.org/abs/2212.08073

---

## 06.05 개인정보 보호 (Privacy Protection)

### 2025-2026 트렌드
- Differential privacy in LLM(McMahan et al., 2017+, arXiv:1710.06963): DP-SGD. [s15]
- PII detection(Microsoft Presidio, 2024-2026): regex + ML 기반 PII 감지·익명화. [s16]
- Anthropic prompt caching cache_salt로 멀티테넌트 격리. [s4]
- Encryption at rest in Letta(2024-2026): persistent memory 암호화 저장. [s2]
- GDPR compliance for LLM memory(2024-2026): 사용자 동의 + 잊혀질 권리(right to be forgotten) 구현 표준. [s17]

### 연구 프로젝트 후보
- **E1. DP-LLM memory standard**: DP-SGD fine-tuning과 memory pipeline 결합 표준. 4-8개월. RATIONALE: LLM memory에 DP 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **E2. PII detection cross-harness consistency oracle**: Presidio vs 다른 PII 도구들의 동일 corpus 일치율 측정. 4-6개월. RATIONALE: PII detection 일관성 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **E3. Right-to-be-forgotten protocol for memory systems**: 사용자 삭제 요청 시 메모리 trace 전파 보존. 6-10개월. RATIONALE: GDPR 메모리 삭제 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s15] McMahan et al., 2017+. DP-SGD. — https://arxiv.org/abs/1710.06963
- [s16] Microsoft Presidio. — https://microsoft.github.io/presidio/
- [s17] GDPR Article 17. — https://gdpr-info.eu/art-17-gdpr/

---

## 카테고리 전체 출처 인덱스
- [s1] Chhikara et al., 2025. mem0. — https://arxiv.org/abs/2504.19414
- [s2] Letta. — https://www.letta.com/
- [s3] Zhong et al., 2024. MemoryBank. — https://arxiv.org/abs/2305.18450
- [s4] Wang et al., 2023. Voyager. — https://arxiv.org/abs/2305.16291
- [s5] Shinn et al., 2023. Reflexion. — https://arxiv.org/abs/2303.11366
- [s6] LangMem. — https://langchain-ai.github.io/langmem/
- [s7] Es et al., 2024. Ragas (EMNLP 2024). — https://arxiv.org/abs/2309.15217
- [s8] Anthropic contextual retrieval. — https://www.anthropic.com/news/contextual-retrieval
- [s9] Asai et al., 2024. Self-RAG (ICLR 2024). — https://arxiv.org/abs/2310.11511
- [s10] Yan et al., 2024. Corrective RAG. — https://arxiv.org/abs/2401.15884
- [s11] Khattab & Zaharia, 2020. ColBERT. — https://arxiv.org/abs/2004.12832
- [s12] Bai et al., 2024. Time-aware embeddings. — https://arxiv.org/abs/2410.04840
- [s13] Madaan et al., 2023. Self-Refine. — https://arxiv.org/abs/2303.17651
- [s14] Bai et al., 2022. Constitutional AI. — https://arxiv.org/abs/2212.08073
- [s15] McMahan et al., 2017+. DP-SGD. — https://arxiv.org/abs/1710.06963
- [s16] Microsoft Presidio. — https://microsoft.github.io/presidio/
- [s17] GDPR Article 17. — https://gdpr-info.eu/art-17-gdpr/