---
url: https://arxiv.org/abs/2606.04017
title: Neither Layer Alone: Epistemic Integrity Requires Hierarchical Joint Design for Long-Running AI Agents
fetched_at: 2026-08-31
source_type: arxiv
relevance: requirement-constraint-tracking, completion-criteria
authors: Zhihong Shen
year: 2026
venue: arXiv:2606.04017 (cs.SE)
---

# Neither Layer Alone: Epistemic Integrity Requires Hierarchical Joint Design for Long-Running AI Agents

## Source page content (arXiv abstract page)

**arXiv ID:** 2606.04017 (v1)
**Submitted:** 1 Jun 2026
**Subjects:** Software Engineering (cs.SE)
**DOI:** https://doi.org/10.48550/arXiv.2606.04017

## Abstract (verbatim)

"Long-running AI agents fail not only when inference fails or tools are underspecified, but when independently evolving model and harness layers change the semantics of belief, capability, and goal commitments across their boundary - a failure class this paper terms Interface Volatility. This paper argues that Agent Epistemic Integrity (AEI) must be treated as a first-class architectural constraint, achievable only through joint model-harness design organized around an explicit interface contract. The central claim is that the model-harness interface contract is the precondition for joint design; its operational form is a four-level hierarchy - goal validity, action-archetype sequencing, tool-instance selection, and invocation-level failure discrimination - that specifies what the boundary must preserve and what structured outputs the model must return for the contract to hold across levels. This reframes long-running agent design away from flat action loops and toward contract-preserving control over persistent state. Evaluation and training should therefore derive from the contract itself, testing whether belief, tool, and goal commitments hold across session boundaries and independent layer upgrades."

## BibTeX / Citation

```bibtex
@misc{shen2026neither,
      title={Neither Layer Alone: Epistemic Integrity Requires Hierarchical Joint Design for Long-Running AI Agents},
      author={Zhihong Shen},
      year={2026},
      eprint={2606.04017},
      archivePrefix={arXiv},
      primaryClass={cs.SE},
      url={https://arxiv.org/abs/2606.04017},
}
```

## 이 출처가 "요구사항·제약 추적"과 관련된 이유

모델/하네스 계층이 독립적으로 진화할 때 **목표·신념·도구 약속의 의미**가 바뀌는 실패를 "Interface Volatility"라 명명한다. **Agent Epistemic Integrity(AEI)** 라는 1급 아키텍처 제약을 제안하고, 그 운영 형식으로 (a) **goal validity**, (b) action-archetype sequencing, (c) tool-instance selection, (d) invocation-level failure discrimination의 4단계 계층 구조를 정의한다. 이는 장기 실행 에이전트가 사용자 요구·제약(목표)을 어떻게 하네스 경계에서 일관되게 보존·추적해야 하는지를 다룬 핵심 position paper다.