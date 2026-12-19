---
url: https://arxiv.org/abs/2608.23501
title: An Interactive Agent for Requirement-Driven Candidate Sourcing
fetched_at: 2026-08-31
source_type: arxiv
relevance: requirement-constraint-tracking
authors: Yuanpeng He, Fangjing Li, Xiangyu Ru, Kexin Sun, Kun Yang, Lijian Li, Chi-Man Pun, Qingsong Wen, Wenpin Jiao, Mingkai Guo, Yirong Feng, Daiheng Gao, Zhi Jin
year: 2026
venue: arXiv:2608.23501 (cs.SE)
---

# An Interactive Agent for Requirement-Driven Candidate Sourcing

## Source page content (arXiv abstract page)

**arXiv ID:** 2608.23501 (v1)
**Submitted:** 24 Aug 2026
**Subjects:** Software Engineering (cs.SE)
**DOI:** https://doi.org/10.48550/arXiv.2608.23501
**Comments:** 12 pages

## Abstract (verbatim)

"Finding people from a natural-language description (``ML engineers transitioning to research roles in biotech'') is increasingly delegated to LLM agents and framed as information retrieval. We argue that it is fundamentally a requirements engineering task: such a request is an under-determined requirement with implicit constraints, many valid answers, and no acceptance criterion, so useful answers require eliciting, validating, and verifying the requirement before search can matter. We present \\sys{}, to our knowledge the first interactive, requirements-driven candidate-sourcing agent (it elicits, validates, retrieves, and verifies a vague people-request into a justified slate through bounded elicitation, workflow templates, a two-stage commit protocol, and bidirectional termination guards) and \\bench{}, a benchmark that runs the requirements lifecycle (criteria-anchored validation, multi-model evidence-grounded oracle construction, and cost-aware verification). Across $21$ systems and all $691$ requirements, \\sys{} dominates breadth ($100%$ coverage at $2.5\times$ the yield) and is \emph{near-orthogonal} to the field, with $90%$ of the people it returns are surfaced by \emph{none} of $20$ strong LLM-plus-web baselines combined. Beyond breadth, an evidence-grounded judging of every system shows \\sys{} \emph{recalls} the most relevant real people: $0.241$ of the union pool, $1.9\times$ the next system, with a bootstrap $95%$ interval disjoint from every baseline. \\sys{} is thus the strongest \emph{sourcing} engine (the deepest real, reachable candidate pool), while precision-ranking LLMs serve as~complementary verifiers."

## BibTeX / Citation

```bibtex
@misc{he2026interactive,
      title={An Interactive Agent for Requirement-Driven Candidate Sourcing},
      author={Yuanpeng He and Fangjing Li and Xiangyu Ru and Kexin Sun and Kun Yang and Lijian Li and Chi-Man Pun and Qingsong Wen and Wenpin Jiao and Mingkai Guo and Yirong Feng and Daiheng Gao and Zhi Jin},
      year={2026},
      eprint={2608.23501},
      archivePrefix={arXiv},
      primaryClass={cs.SE},
      url={https://arxiv.org/abs/2608.23501},
}
```

## 이 출처가 "요구사항·제약 추적"과 관련된 이유

자연어 사람 찾기 요청("ML engineers transitioning to research roles in biotech")을 정보 검색이 아니라 **요구사항 공학(requirements engineering) 작업**으로 재정의한다. 핵심 주장: (1) 그 요청은 암묵적 제약을 가진 과소결정 요구(under-determined requirement)이며, (2) 정답이 다수이고 승인 기준이 없으므로 검색 전에 요구를 elicit, validate, verify 해야 한다. 시스템은 **bounded elicitation, workflow templates, two-stage commit protocol, bidirectional termination guards**로 요구사항 lifecycle을 수행하고, 691개 요구사항에서 100% 커버리지를 보인다. 요구사항이 어떻게 검색 전 단계의 추적/검증 대상이 되는지를 명시한 사례다.