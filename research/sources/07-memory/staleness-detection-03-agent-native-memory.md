---
url: https://arxiv.org/abs/2606.24775
title: "Are We Ready For An Agent-Native Memory System?"
fetched_at: 2026-08-31
source_type: arxiv
relevance: staleness-detection
authors: ["Wei Zhou", "Xuanhe Zhou", "Shaokun Han", "Hongming Xu", "Guoliang Li", "Zhiyu Li", "Feiyu Xiong", "Fan Wu"]
year: 2026
venue: arXiv preprint (submitted 2026-06-23)
---

# Are We Ready For An Agent-Native Memory System?

**arXiv:2606.24775 (cs.CL, cs.DB, cs.IR)**

## Abstract (verbatim)
"Memory for large language model (LLM) agents has rapidly evolved from simple retrieval-augmented mechanisms into a data management system that supports persistent information storage, retrieval, update, consolidation, and dynamic lifecycle governance throughout agent execution. Despite this evolution, existing evaluations still benchmark agent memory mainly through end-to-end task success metrics (e.g., F1, BLEU), while treating the underlying system as a monolithic black box. As a result, critical system-level concerns, including operational costs, architectural trade-offs across memory modules, and robustness under dynamic knowledge updates, remain insufficiently explored. In this paper, we present a systematic experimental study of agent memory from a data management perspective. We propose an analytical framework that decomposes agent memory into four core modules: **memory representation and storage, extraction, retrieval and routing, and maintenance**. Under this framework, we evaluate 12 representative memory systems and two reference baselines across five benchmark workloads spanning 11 datasets. Our extensive end-to-end evaluation shows that no single architecture dominates across all scenarios; instead, effectiveness depends heavily on how well the memory structure aligns with the workload bottleneck. Furthermore, through fine-grained ablation studies, we quantify their individual effects on representation fidelity, retrieval precision, update correctness, and long-horizon stability. Finally, we reveal cost-performance trade-offs under realistic workloads, showing localized maintenance is more cost-efficient than global reorganization. Based on these findings, we identify promising directions towards building truly agent-native memory systems. The code is publicly available at https://github.com/OpenDataBox/MemoryData."

## 4-모듈 분해 프레임워크
1. Representation and storage
2. Extraction
3. Retrieval and routing
4. Maintenance

## 12 memory 시스템 + 2 reference baselines × 5 benchmark workloads × 11 dataset.

## 핵심 발견 — "stale facts" 직접 인용
- **Update Robustness**: "popular fact-extraction plugins and append-only stores struggle with targeted overwrites. **Systems lacking lifecycle management return stale facts, leading to 'hallucinations of the past.'**"
- **Long-Horizon Stability**: append-only store는 시간 의존 쿼리에서 치명적 저하. "raw long-context retrieval still outperforms most memory-backed approaches, indicating that standard semantic consolidation often destroys crucial chronological cues."
- **Operational Cost**: "Highly structured systems incur orders-of-magnitude higher index construction time and query latency than lightweight stores, yet do not consistently deliver proportional accuracy gains." Localized maintenance > global reorganization.
- **Component-Level**: "Each layer of abstraction (e.g., compression, summarization, and fact extraction) progressively discards information." Fine-grained LLM-based extraction은 multi-hop reasoning을 크게 저하시킴.

## Design Principles
1. Workload-aligned memory structure
2. Evidence-centric organization
3. Conservative consolidation
4. Late filtering
5. Localized update scope

## 코드
https://github.com/OpenDataBox/MemoryData

## 이 출처가 "오래된 기억의 판별"과 관련된 이유
"hallucinations of the past"라는 표현을 만들어낸 직접 출처다. append-only store가 가장 흔한 staleness 패턴이라는 것을 12개 메모리 시스템 비교 실험으로 입증했고, "lifecycle management 없는 시스템은 stale fact를 그대로 답으로 내놓는다"는 결론은 staleness-detection 정책을 도입해야 하는 정량적 근거다. 또한 4-모듈 분해 중 "Maintenance"가 별도 모듈로 분리되어 있어, staleness detection/correction이 어디서 일어나야 하는지 그릴 수 있다.
