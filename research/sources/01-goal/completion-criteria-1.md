---
url: https://arxiv.org/abs/2603.03116
title: Beyond Task Completion: Revealing Corrupt Success in LLM Agents through Procedure-Aware Evaluation
fetched_at: 2026-08-31
source_type: arxiv
relevance: completion-criteria
authors: Hongliu Cao, Ilias Driouich, Eoin Thomas
year: 2026
venue: arXiv:2603.03116 (cs.AI)
---

# Beyond Task Completion: Revealing Corrupt Success in LLM Agents through Procedure-Aware Evaluation

## Source page content (arXiv abstract page)

**arXiv ID:** 2603.03116 (v1)
**Submitted:** 3 Mar 2026
**Subjects:** Artificial Intelligence (cs.AI)
**DOI:** https://doi.org/10.48550/arXiv.2603.03116

## Abstract (verbatim)

"Large Language Model (LLM)-based agents are increasingly adopted in high-stakes settings, but current benchmarks evaluate mainly whether a task was completed, not how. We introduce Procedure-Aware Evaluation (PAE), a framework that formalizes agent procedures as structured observations and exposes consistency relationships between what agents observe, communicate, and execute. PAE evaluates agents along complementary axes (Utility, Efficiency, Interaction Quality, Procedural Integrity) and applies multi-dimensional gating that categorically disqualifies corrupt outcomes. Evaluating state-of-the-art LLM agents on tau-bench yields findings at the axis, compliance, and benchmark levels. At the axis level, the dimensions capture non-redundant failure modes: utility masks reliability gaps, speed does not imply precision, and conciseness does not predict intent adherence. At the procedural compliance level, 27-78% of benchmark reported successes are corrupt successes concealing violations across interaction and integrity. Furthermore, gating substantially collapses Pass^4 rate and affects model rankings. The analysis of corrupt success cases reveals distinctive per-model failure signatures: GPT-5 spreads errors across policy, execution, and intent dimensions; Kimi-K2-Thinking concentrates 78% of violations in policy faithfulness and compliance; and Mistral-Large-3 is dominated by faithfulness failures. At the benchmark level, our analysis exposes structural flaws in the benchmark design, including task scope gaps, contradictory reward signals, and simulator artifacts that produce accidental successes."

## BibTeX / Citation

```bibtex
@misc{cao2026beyond,
      title={Beyond Task Completion: Revealing Corrupt Success in LLM Agents through Procedure-Aware Evaluation},
      author={Hongliu Cao and Ilias Driouich and Eoin Thomas},
      year={2026},
      eprint={2603.03116},
      archivePrefix={arXiv},
      primaryClass={cs.AI},
      url={https://arxiv.org/abs/2603.03116},
}
```

## 이 출처가 "작업 완료 조건 정의"와 관련된 이유

PAE는 "작업 완료"라는 이분법적 지표를 넘어 4축(Utility, Efficiency, Interaction Quality, Procedural Integrity)으로 절차를 평가하고, **다차원 게이팅**으로 부패한 성공(corrupt success)을 범주적으로 실격 처리한다. tau-bench 평가에서 벤치마크가 보고한 성공의 **27~78%가 실제로는 절차/상호작용 무결성을 어기는 부패한 성공**이었음을 보인다. 모델별 실패 서명도 GPT-5(정책/실행/의도 분산), Kimi-K2-Thinking(정책 충실도 78% 집중), Mistral-Large-3(충실도 우세)로 구분된다. 작업이 언제 진짜로 "완료"되었다고 할 수 있는지를 절차 기반으로 정의하는 핵심 사례이며, **기존 작업 완료 기준의 한계**를 직접 지적한다.