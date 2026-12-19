# 07 메모리 하위 리스트

> 1차 카테고리 07 메모리의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.
> 본 파일에 인용된 모든 출처는 `research/sources/07-memory/` 아래 개별 마크다운 파일로 백업되어 있습니다.

---

## 07.01 기억할 정보의 선택

- **MemGPT의 계층형 메모리 선택 정책**: 컨텍스트 윈도우를 RAM처럼, 외부 저장소를 디스크처럼 다루며 어떤 정보를 "빠른 메모리(core/context)"에 남기고 어떤 정보를 "느린 메모리(archival)"로 내보낼지를 시스템이 명시적으로 결정. 후속 모든 메모리 선택 정책의 원형. [s1]
- **A-MEM의 Zettelkasteninspired agentic memory 선택**: 새 노트를 추가할 때 (1) 컨텍스트 설명·키워드·태그를 자동 생성하고 (2) 기존 노트와의 연관성을 분석해 동적으로 링크를 만들고 (3) 기존 메모리의 속성을 함께 업데이트하는 "에이전트가 기억할 정보를 직접 결정"하는 패턴. NeurIPS 2025 채택. [s2]
- **Letta Memory Blocks의 "block 단위 컨텍스트 점유"**: human/persona/knowledge 같은 라벨 + size limit + editable/read-only 제약을 가진 block 단위로 컨텍스트 윈도우에 남길 정보를 선언. 에이전트가 도구 호출로 자기 block을 수정 가능. multi-agent 환경에서 공유·재할당 가능. [s3]
- **Mem0의 write-time fact extraction**: 검색 대상을 raw message blob이 아니라 atomic fact 단위로 저장. write 시점에 서버에서 사실만 추출해 retrieval 시점의 노이즈를 줄이는 선택 정책. [s8]

### 인용
- [s1] MemGPT: Towards LLMs as Operating Systems — https://arxiv.org/abs/2310.08560
- [s2] A-MEM: Agentic Memory for LLM Agents — https://arxiv.org/abs/2502.12110
- [s3] Memory Blocks: The Key to Agentic Context Management — https://www.letta.com/blog/memory-blocks
- [s8] Memory Retrieval Strategies for AI Agents (Mem0) — https://mem0.ai/blog/memory-retrieval-strategies-for-ai-agents

---

## 07.02 필요한 기억의 검색

- **LongMemEval의 indexing→retrieval→reading 3단계 분해**: 정보 추출·다중 세션 추론·시간 추론·지식 갱신·abstention 5개 능력을 500개 질문으로 평가. session decomposition, fact-augmented key, time-aware query expansion 3종 최적화 동시 제안. ICLR 2025. [s4]
- **MemBench의 factual vs reflective 메모리 다축 평가**: 단순 정확도가 아니라 factual/reflective memory × participation/observation 시나리오 × effectiveness/efficiency/capacity 3축으로 retrieval 품질을 측정. ACL 2025 Findings. [s5]
- **MemoryAgentBench의 4대 핵심 역량 벤치마크**: accurate retrieval, test-time learning, long-range understanding, selective forgetting. multi-turn incremental format으로 retrieval 실패가 cascading failure로 이어지는 패턴 측정. [s6]
- **HippoRAG의 hippocampal indexing 기반 1단계 multi-hop retrieval**: LLM + knowledge graph + Personalized PageRank로 multi-hop QA에서 SOTA 대비 +20%, IRCoT 대비 10–30배 저렴·6–13배 빠른 비용. NeurIPS 2024. [s7]
- **Mem0의 5가지 검색 전략(recency/semantic/keyword/hybrid/graph) + 4 tradeoff + 5 failure mode**: vendor blog지만 retrieval 단계 의사결정 트리를 명시. Zep의 LoCoMo 50회 sweep은 budget 변경에 따른 비용·정확도 tradeoff의 표준 reference. [s8]

### 인용
- [s4] LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory — https://arxiv.org/abs/2410.10813
- [s5] MemBench: Towards More Comprehensive Evaluation on the Memory of LLM-based Agents — https://aclanthology.org/2025.findings-acl.989/
- [s6] Evaluating Memory in LLM Agents via Incremental Multi-Turn Interactions — https://arxiv.org/abs/2507.05257
- [s7] HippoRAG: Neurobiologically Inspired Long-Term Memory for Large Language Models — https://arxiv.org/abs/2405.14831
- [s8] Memory Retrieval Strategies for AI Agents (Mem0) — https://mem0.ai/blog/memory-retrieval-strategies-for-ai-agents

---

## 07.03 오래된 기억의 판별

- **Graphiti의 fact 단위 "validity window" 모델링**: 각 fact가 "언제부터 진실이었고 언제 superseded 되었는가"의 시간 윈도우를 가지며, 새 정보로 자동으로 invalidate. "현재 active한 사실"과 "역사적으로 진실이었던 사실"을 별도 쿼리로 분리 가능. Zep OSS. [s9][s10]
- **Zep의 Graphiti 기반 시간 인지 knowledge graph**: enterprise 사용 사례의 cross-session information synthesis에서 baseline 대비 정확도 최대 +18.5%, latency -90%. DMR 벤치마크 94.8% (MemGPT 93.4%). [s9]
- **Agent-Native Memory System의 "hallucinations of the past" 정량 평가**: 12 메모리 시스템 비교에서 append-only store가 stale fact를 그대로 답으로 내놓는 패턴을 "hallucinations of the past"라는 용어로 정식 명명. "lifecycle management 없는 시스템"의 실패로 분류. [s11]
- **Memory in the Age of AI Agents 서베이의 Dynamics 렌즈**: memory의 형성·진화·검색을 시간축으로 다루며, factual vs experiential vs working memory의 staleness 정책이 달라야 함을 지적. 47명 공저. [s12]

### 인용
- [s9] Zep: A Temporal Knowledge Graph Architecture for Agent Memory — https://arxiv.org/abs/2501.13956
- [s10] Graphiti GitHub repository — https://github.com/getzep/graphiti
- [s11] Are We Ready For An Agent-Native Memory System? — https://arxiv.org/abs/2606.24775
- [s12] Memory in the Age of AI Agents — https://arxiv.org/abs/2512.13564

---

## 07.04 잘못된 기억의 정정

- **Anthropic Memory Tool의 6가지 file 명령 (view/create/str_replace/insert/delete/rename)**: 공식 문서가 "잘못된 기억" 정정·삭제·대체·구조 재편을 위한 tool surface를 표준화. "Periodically delete memory files that haven't been accessed in a long time"는 staleness + correction을 결합한 만료 정책. [s13]
- **Agent-Native Memory의 Update Robustness 평가 차원**: "hallucinations of the past"의 원인을 (1) append-only 구조 + (2) lifecycle 부재 + (3) compression 손실로 분해. localized update scope, conservative consolidation, late filtering 권장. [s14]
- **Letta Stateful Agents의 memory tool + API dual edit 경로**: 에이전트 자신의 tool call(rethink_memory 등)과 개발자 측 `block_id` 직접 update/ delete API가 분리되어 있음. 모든 변경이 DB에 영속화되어 lineage 보존. multi-agent 환경에서 공유 메모리 정정이 즉시 전파. [s15]
- **Letta Memory Blocks의 read-only / read-write 권한 분리**: 어떤 block은 개발자만 수정 가능(read-only), 어떤 block은 에이전트 도구로만 수정 가능(read-write). 잘못된 기억 정정 권한을 주체별로 명시적으로 분리하는 표준 패턴. [s3]

### 인용
- [s3] Memory Blocks: The Key to Agentic Context Management — https://www.letta.com/blog/memory-blocks
- [s13] Memory tool — Claude API docs — https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool
- [s14] Are We Ready For An Agent-Native Memory System? — https://arxiv.org/abs/2606.24775
- [s15] Introduction to Stateful Agents — Letta Docs — https://docs.letta.com/v1-sdk/concepts/stateful-agents/

---

## 07.05 경험의 재사용

- **ExpeL의 trajectory → insight 변환 + KNN 재사용**: training task에서 trajectory 수집 → 자연어로 insight 추출 → 새 task가 주어지면 KNN으로 insight 검색·재사용. 파라미터 업데이트 없이 experience만으로 성능 향상. AAAI-24. [s16]
- **Memory Survey의 "experiential memory" 정식 분류**: factual vs experiential vs working memory로 분해. experiential memory는 단순 사실이 아니라 (1) 어떤 context에서 (2) 어떤 행동을 했고 (3) 그 결과가 무엇이었는가의 트리플릿을 포함. 47명 공저. [s17]
- **Cognee의 memify 단계 (self-improving memory)**: 사용량 신호로 (1) stale node 제거, (2) 자주 access되는 edge 재가중, (3) derived fact 추가. "저장된 기억"을 재사용 과정에서 더 효율적인 형태로 자동 진화시키는 패턴. [s18]
- **Letta Sleep-time Compute의 background agent → primary agent 메모리 업데이트**: 백그라운드 에이전트가 primary 에이전트의 공유 메모리 블록을 비동기로 정제·갱신. 사용자의 명시적 호출 없이 experience가 자동 축적·재사용되는 패턴의 reference. [s3]

### 인용
- [s3] Memory Blocks: The Key to Agentic Context Management — https://www.letta.com/blog/memory-blocks
- [s16] ExpeL: LLM Agents Are Experiential Learners — https://arxiv.org/abs/2308.10144
- [s17] Memory in the Age of AI Agents — https://arxiv.org/abs/2512.13564
- [s18] Top Open-Source Memory Frameworks for LLM Agents in 2026 (Cognee memify) — https://www.cognee.ai/blog/guides/open-source-memory-frameworks-llm-agents

---

## 카테고리 전체 출처 인덱스

- [s1] MemGPT: Towards LLMs as Operating Systems — https://arxiv.org/abs/2310.08560
- [s2] A-MEM: Agentic Memory for LLM Agents — https://arxiv.org/abs/2502.12110
- [s3] Memory Blocks: The Key to Agentic Context Management (Letta Blog) — https://www.letta.com/blog/memory-blocks
- [s4] LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory — https://arxiv.org/abs/2410.10813
- [s5] MemBench: Towards More Comprehensive Evaluation on the Memory of LLM-based Agents — https://aclanthology.org/2025.findings-acl.989/
- [s6] Evaluating Memory in LLM Agents via Incremental Multi-Turn Interactions (MemoryAgentBench) — https://arxiv.org/abs/2507.05257
- [s7] HippoRAG: Neurobiologically Inspired Long-Term Memory for Large Language Models — https://arxiv.org/abs/2405.14831
- [s8] Memory Retrieval Strategies for AI Agents (Mem0) — https://mem0.ai/blog/memory-retrieval-strategies-for-ai-agents
- [s9] Zep: A Temporal Knowledge Graph Architecture for Agent Memory — https://arxiv.org/abs/2501.13956
- [s10] Graphiti GitHub repository — https://github.com/getzep/graphiti
- [s11] Are We Ready For An Agent-Native Memory System? — https://arxiv.org/abs/2606.24775
- [s12] Memory in the Age of AI Agents — https://arxiv.org/abs/2512.13564
- [s13] Memory tool — Claude API docs — https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool
- [s14] Are We Ready For An Agent-Native Memory System? (memory-correction 관점) — https://arxiv.org/abs/2606.24775
- [s15] Introduction to Stateful Agents — Letta Docs — https://docs.letta.com/v1-sdk/concepts/stateful-agents/
- [s16] ExpeL: LLM Agents Are Experiential Learners — https://arxiv.org/abs/2308.10144
- [s17] Memory in the Age of AI Agents (experiential memory 관점) — https://arxiv.org/abs/2512.13564
- [s18] Top Open-Source Memory Frameworks for LLM Agents in 2026 (Cognee memify) — https://www.cognee.ai/blog/guides/open-source-memory-frameworks-llm-agents
