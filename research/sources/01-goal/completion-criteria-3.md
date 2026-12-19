---
url: https://arxiv.org/abs/2608.26036
title: Trace Integrity for LLM Data Agents: A Vision for Auditable Structured Reasoning in Real-World Systems
fetched_at: 2026-08-31
source_type: arxiv
relevance: completion-criteria
authors: Srimonti Dutta, Akshata Kishore Moharir
year: 2026
venue: arXiv:2608.26036 (cs.AI; cs.CL)
---

# Trace Integrity for LLM Data Agents: A Vision for Auditable Structured Reasoning in Real-World Systems

## Source page content (arXiv abstract page)

**arXiv ID:** 2608.26036 (v1)
**Submitted:** 26 Aug 2026
**Subjects:** Artificial Intelligence (cs.AI); Computation and Language (cs.CL)
**DOI:** https://doi.org/10.48550/arXiv.2608.26036

## Abstract (verbatim)

"Answer accuracy is an insufficient reliability signal for LLM data agents. In structured-data tasks, a benchmark-correct answer can be produced by an invalid trace. This paper introduces Trace Integrity, a deployment reliability criterion for evaluating whether the computation recorded behind an answer is explicit, executable, schema-valid, operator-faithful, replayable, answer-consistent, and auditable. We identify the Structure Gap as the deployment failure mode that makes Trace Integrity necessary: natural-language reasoning and free-form rationales do not reliably specify the operator-level programs required by real-world systems. We operationalize Trace Integrity with execution contracts, structured artifacts that bind user intent to schema elements, operator plans, assumptions, executable queries, verification status, and final-answer linkage. We also introduce CAIT (Correct Answer / Invalid Trace) Rate, which measures how often answer-only evaluation counts computationally unsupported outputs as successes. In an empirical demonstration on BIRD Mini-Dev, Direct SQL, Operation Summary + SQL, and Contract-First SQL achieve answer accuracies of 20%, 22%, and 24%, while their Trace Integrity Pass Rates are 39%, 43%, and 40% and their CAIT Rates remain high at 55%, 59.1%, and 45.8%, showing that answer accuracy, trace validity, and silent-failure risk are distinct evaluation signals. Real-world LLM data agents should, therefore, be evaluated not only by whether their outputs match a reference answer, but by whether those outputs are backed by auditable computation."

## BibTeX / Citation

```bibtex
@misc{dutta2026trace,
      title={Trace Integrity for LLM Data Agents: A Vision for Auditable Structured Reasoning in Real-World Systems},
      author={Srimonti Dutta and Akshata Kishore Moharir},
      year={2026},
      eprint={2608.26036},
      archivePrefix={arXiv},
      primaryClass={cs.AI},
      url={https://arxiv.org/abs/2608.26036},
}
```

## 이 출처가 "작업 완료 조건 정의"와 관련된 이유

**답변 정확도는 LLM 데이터 에이전트의 신뢰성 신호로 충분치 않다**는 주장에서 출발해, **Trace Integrity**라는 배포 신뢰성 기준을 제시한다. 트레이스가 (a) 명시적, (b) 실행 가능, (c) 스키마 유효, (d) 연산자 충실, (e) 재현 가능, (f) 답변 일관, (g) 감사 가능해야 한다는 7가지 속성을 정의한다. **CAIT Rate**(정답/무효 트레이스 비율)라는 새 지표로 정답만 보고되는 무효 트레이스의 비율을 측정한다. BIRD Mini-Dev 실증에서 Direct/Operation+SQL/Contract-First SQL의 답변 정확도가 20/22/24%인 동안 CAIT Rate는 55/59.1/45.8%로 매우 높았다. **작업이 "성공적으로 끝났다"는 정의를 트레이스의 감사 가능성까지 확장**하는 핵심 기준이다.