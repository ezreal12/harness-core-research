---
url: https://aclanthology.org/2025.findings-acl.989/
title: "MemBench: Towards More Comprehensive Evaluation on the Memory of LLM-based Agents"
fetched_at: 2026-08-31
source_type: conference
relevance: memory-retrieval
authors: ["Haoran Tan", "Zeyu Zhang", "Chen Ma", "Xu Chen", "Quanyu Dai", "Zhenhua Dong"]
year: 2025
venue: Findings of ACL 2025, pages 19336–19352, Vienna, Austria
---

# MemBench: Towards More Comprehensive Evaluation on the Memory of LLM-based Agents

**ACL Anthology 2025.findings-acl.989**

## Abstract (verbatim)
"Recent works have highlighted the significance of memory mechanisms in LLM-based agents, which enable them to store observed information and adapt to dynamic environments. However, evaluating their memory capabilities still remains challenges. Previous evaluations are commonly limited by the diversity of memory levels and interactive scenarios. They also lack comprehensive metrics to reflect the memory capabilities from multiple aspects. To address these problems, in this paper, we construct a more comprehensive dataset and benchmark to evaluate the memory capability of LLM-based agents. Our dataset incorporates factual memory and reflective memory as different levels, and proposes participation and observation as various interactive scenarios. Based on our dataset, we present a benchmark, named MemBench, to evaluate the memory capability of LLM-based agents from multiple aspects, including their effectiveness, efficiency, and capacity. To benefit the research community, we release our dataset and project at https://github.com/import-myself/Membench."

## 3축 평가 구조
- **메모리 레벨**: factual memory / reflective memory (단순 사실 vs 메타인지).
- **인터랙션 시나리오**: participation / observation (에이전트가 직접 행동을 취하는가 vs 관찰만 하는가).
- **측정 축**: effectiveness, efficiency, capacity (정확도·응답 효율·용량).

## 코드 공개
https://github.com/import-myself/Membench

## 인용 (ACL)
Haoran Tan, Zeyu Zhang, Chen Ma, Xu Chen, Quanyu Dai, Zhenhua Dong. 2025. MemBench: Towards More Comprehensive Evaluation on the Memory of LLM-based Agents. In *Findings of ACL 2025*, pages 19336–19352, Vienna, Austria. Association for Computational Linguistics.

## 이 출처가 "필요한 기억의 검색"과 관련된 이유
MemBench는 retrieval을 effectiveness 한 축만으로 보지 않고, factual vs reflective(메타인지 회상), participation vs observation, 그리고 효율·용량까지 함께 본다. 검색 단계에서 단순히 top-K가 아니라 "에이전트가 그 기억을 떠올렸을 때 무엇을 추가로 추론할 수 있는가"를 같이 측정하기 때문에, retrieval→reasoning 파이프라인이 제대로 작동하는지를 평가한다.
