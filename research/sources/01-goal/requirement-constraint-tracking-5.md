---
url: https://arxiv.org/abs/2607.26220
title: Model-Driven Requirements Configuration with Three-Valued Uncertainty Scoring
fetched_at: 2026-08-31
source_type: arxiv
relevance: requirement-constraint-tracking
authors: Ahmed Ibrahim
year: 2026
venue: arXiv:2607.26220 (cs.SE)
---

# Model-Driven Requirements Configuration with Three-Valued Uncertainty Scoring

## Source page content (arXiv abstract page)

**arXiv ID:** 2607.26220 (v1)
**Submitted:** 28 Jul 2026
**Subjects:** Software Engineering (cs.SE); Artificial Intelligence (cs.AI)
**DOI:** https://doi.org/10.48550/arXiv.2607.26220

## Abstract (verbatim)

"Context: Large Language Models (LLMs) offer natural-language flexibility for automated requirements elicitation but frequently generate structurally invalid requirements and logical inconsistencies, lacking formal correctness guarantees.
Objectives: This study aims to eliminate logical inconsistencies and enforce structural conformance in LLM-generated requirements while quantifying the LLM's pre-validation decision uncertainty within a formal domain model.
Methods: We present a neuro-symbolic multi-agent architecture that operationalizes the Object-Oriented Method for Requirements Authoring and Management (OOMRAM) lattice. The LLM acts as a non-deterministic heuristic for lattice traversal, while a deterministic symbolic validator enforces all structural constraints. We introduce a three-valued (T, I, F) -- Truth, Indeterminacy, Falsity -- framework to classify and score the LLM's requirement decisions before and after validation.
Results: Evaluated across 37 natural-language project visions in eleven application families, the system completely eliminated structural inconsistencies in 35 out of 37 cases (94.6%), with the remaining two containing only 6 unresolved structural errors (0.39% of decisions) due to iteration limits. Three-valued analysis revealed that 24.7% of all decisions are indeterminate -- structurally valid but discretionary choices not explicitly mandated by the stakeholder.
Conclusion: Offloading structural integrity to a deterministic symbolic layer successfully guarantees structural conformance, while the three-valued classification provides a formal way to measure neural uncertainty, facilitating safe LLM deployment in formal requirements engineering."

## BibTeX / Citation

```bibtex
@misc{ibrahim2026threevalued,
      title={Model-Driven Requirements Configuration with Three-Valued Uncertainty Scoring},
      author={Ahmed Ibrahim},
      year={2026},
      eprint={2607.26220},
      archivePrefix={arXiv},
      primaryClass={cs.SE},
      url={https://arxiv.org/abs/2607.26220},
}
```

## 이 출처가 "요구사항·제약 추적"과 관련된 이유

LLM이 생성한 요구사항의 **구조적 무효성과 논리적 불일치** 문제를 다루며, 결정적 기호 검증기로 OOMRAM 격자의 모든 구조적 제약을 강제한다. 추가 기여로 **3값(T/I/F: 진실/불확정/거짓) 불확실성 점수**를 도입해 검증 전/후 LLM의 요구사항 결정을 분류한다. 37개 자연어 프로젝트 비전 평가에서 35/37(94.6%)에서 구조적 불일치를 완전히 제거했고, 24.7%의 결정이 "이해관계자가 명시적으로 요구하지는 않았지만 구조적으로 유효한 재량적 선택(indeterminate)"임도 발견했다. 제약 추적뿐 아니라 LLM 요구사항 의사결정의 불확실성을 정량화하는 핵심 방법론이다.