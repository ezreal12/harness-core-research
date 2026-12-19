---
url: https://arxiv.org/abs/2605.01562
title: Neuro-Symbolic Agents for Hallucination-Free Requirements Reuse
fetched_at: 2026-08-31
source_type: arxiv
relevance: requirement-constraint-tracking
authors: Ahmed F. Ibrahim
year: 2026
venue: arXiv:2605.01562 (cs.SE), updated 2026-05-05 (v2)
---

# Neuro-Symbolic Agents for Hallucination-Free Requirements Reuse

## Source page content (arXiv abstract page)

**arXiv ID:** 2605.01562 (v2)
**Submitted:** 2 May 2026 (v1), 5 May 2026 (v2)
**Subjects:** Software Engineering (cs.SE); Artificial Intelligence (cs.AI)
**DOI:** https://doi.org/10.48550/arXiv.2605.01562

## Abstract (verbatim)

"The Object-Oriented Method for Requirements Authoring and Management (OOMRAM) is a requirements reuse framework that relies on exact identifier matching and rigid templates, limiting its ability to adapt specifications across diverse contexts. While Large Language Models (LLMs) offer the flexibility to overcome this bottleneck, they introduce the risk of generating structurally invalid or inconsistent requirement combinations. To address this tension, we present a neuro-symbolic multi-agent system that re-conceptualizes requirements reuse as a Model-Driven Elicitation process. In this paradigm, an LLM serves as a non-deterministic heuristic for traversing a deterministic domain model represented by a formal OOMRAM requirement lattice. A deterministic, symbolic validator enforces all structural constraints within the agent loop, effectively eliminating hallucinated requirement combinations by construction. Evaluated on an autonomous benchmark across two application families, our system achieves 100% requirement coverage and a constraint-violation rate of only 0.2%. Although the F1-score against a single gold standard is moderate (0.47-0.51), every generated specification is structurally valid and satisfies all mandatory domain requirements. The model-agnostic implementation scales to larger lattices via subgraph navigation and provides transparent audit trails for regulatory compliance."

## BibTeX / Citation

```bibtex
@misc{ibrahim2026neuro,
      title={Neuro-Symbolic Agents for Hallucination-Free Requirements Reuse},
      автор={Ahmed F. Ibrahim},
      year={2026},
      eprint={2605.01562},
      archivePrefix={arXiv},
      primaryClass={cs.SE},
      url={https://arxiv.org/abs/2605.01562},
}
```

## 이 출처가 "요구사항·제약 추적"과 관련된 이유

OOMRAM(OOM Requirements Authoring and Management) 격자 위에서 LLM은 **비결정적 휴리스틱**으로만 행동하고, **결정적 기호 검증기**가 모든 구조적 제약을 강제한다. 결과적으로 LLM이 구조적으로 무효하거나 일관성 없는 요구사항 조합을 생성하는 것을 **구성적으로 제거**한다. 자율 벤치마크에서 100% 요구사항 커버리지, 0.2%의 제약 위반률을 달성하며, 모든 산출물이 구조적으로 유효하다. LLM 기반 요구사항 시스템에서 **제약 추적과 검증**을 어떻게 보장하는지의 핵심 사례다.