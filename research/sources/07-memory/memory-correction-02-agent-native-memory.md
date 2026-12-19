---
url: https://arxiv.org/abs/2606.24775
title: "Are We Ready For An Agent-Native Memory System?"
fetched_at: 2026-08-31
source_type: arxiv
relevance: memory-correction
authors: ["Wei Zhou", "Xuanhe Zhou", "Shaokun Han", "Hongming Xu", "Guoliang Li", "Zhiyu Li", "Feiyu Xiong", "Fan Wu"]
year: 2026
venue: arXiv preprint (2026-06-23)
---

# Are We Ready For An Agent-Native Memory System? — Update Robustness 관점

**arXiv:2606.24775**

## Abstract 핵심 (Update Robustness 발췌)
"popular fact-extraction plugins and append-only stores struggle with targeted overwrites. Systems lacking lifecycle management return stale facts, leading to 'hallucinations of the past.'"

## "잘못된 기억"이 발생하는 4가지 패턴
1. **Append-only overwriting 실패**: 새 fact가 기존 fact를 덮어쓰지 못하고 누적되어 옛 정보가 계속 노출됨.
2. **Lifecycle 부재**: 갱신/만료/삭제 정책이 없는 시스템은 stale fact를 답으로 반환.
3. **Compression-induced loss**: "Each layer of abstraction (e.g., compression, summarization, and fact extraction) progressively discards information." Fine-grained LLM-based extraction은 multi-hop reasoning을 크게 저하시킴.
4. **Temporal cue 손실**: standard semantic consolidation often destroys crucial chronological cues.

## Maintenance 모듈 권장 정책
- **Localized update scope**: global 재구성보다 비용 효율적.
- **Conservative consolidation**: best default maintenance.
- **Late filtering**: write 시점에 공격적 필터링을 적용하지 말고 보존 후 retrieval 단계에서 필터링.

## 실증 결과
- 12 memory 시스템 + 2 baseline × 5 workload × 11 dataset.
- Graph 기반 시스템이 knowledge update에서 가장 강건.
- 정교하게 구조화된 메모리는 색인/검색 시간이 한 차수 더 큰데 비례하는 정확도 향상이 없음.

## 코드
https://github.com/OpenDataBox/MemoryData

## 이 출처가 "잘못된 기억의 정정"과 관련된 이유
memory correction 정책을 시스템 차원에서 어떻게 평가할지를 직접 제공한다. "Update Robustness"가 별도 평가 차원으로 분리되어 있고, 잘못된/오래된 기억의 원인을 "append-only 구조 + lifecycle 부재 + compression 손실"의 3가지로 분해한다. "hallucinations of the past"는 correction이 실패한 결과의 표준 명칭이며, 본 논문이 이를 정량적 평가 체계로 만든 최초 논문 중 하나다.
