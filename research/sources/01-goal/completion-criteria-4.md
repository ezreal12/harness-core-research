---
url: https://arxiv.org/abs/2608.21126
title: TraceGrant: A Contract-Governed Security Framework for the Task-Effect Lifecycle of Networked LLM Agents
fetched_at: 2026-08-31
source_type: arxiv
relevance: completion-criteria, requirement-constraint-tracking
authors: Bohao Liao, Jingchao Wang, Qipeng Song, Jin Cao, Jieling Wang, Boyu Deng
year: 2026
venue: arXiv:2608.21126 (cs.CR)
---

# TraceGrant: A Contract-Governed Security Framework for the Task-Effect Lifecycle of Networked LLM Agents

## Source page content (arXiv abstract page)

**arXiv ID:** 2608.21126 (v1)
**Submitted:** 21 Aug 2026
**Subjects:** Cryptography and Security (cs.CR)
**DOI:** https://doi.org/10.48550/arXiv.2608.21126

## Abstract (verbatim)

"Networked large language model (LLM) agents retrieve information from email, cloud storage, calendars, transaction platforms, and Web services to complete multistep tasks that produce persistent external effects. The same content needed for legitimate execution may also contain indirect prompt injections that redirect tool use, alter sensitive arguments, or disrupt task completion. Existing defenses mainly constrain untrusted content or individual tool calls, leaving user intent, runtime evidence, realized effects, and task completion insufficiently connected. We present TraceGrant, a security framework that governs the task-effect lifecycle of networked LLM agents through an explicit Contract. Before execution, TraceGrant establishes a task-effect boundary from the trusted user request. During execution, admitted evidence can instantiate only authority already established by the Contract. After execution, task completion is verified against actual tool results. Across 949 AgentDojo and 400 Agent Security Bench attack 사례에서 고정 벤치마크 설정 하에 TraceGrant는 공격 성공 0건, 공격률 77.32%와 83.00%에서 utility를 유지했다. 우리는 백박스 방어 인지 공격, Contract 품질 분석, 단계별 ablation, 표적 스트레스 테스트, 런타임 오버헤드 측정으로 TraceGrant를 추가로 평가한다. 결과는 TraceGrant가 신뢰할 수 있는 사용자 의도, 런타임 증거, 구체적 도구 실행, 검증된 작업 완료를 연결하는 통합 거버넌스 계층을 제공함을 보인다."

(원문 영문은 위 abstract와 동일)

## BibTeX / Citation

```bibtex
@misc{liao2026tracegrant,
      title={TraceGrant: A Contract-Governed Security Framework for the Task-Effect Lifecycle of Networked LLM Agents},
      author={Bohao Liao and Jingchao Wang and Qipeng Song and Jin Cao and Jieling Wang and Boyu Deng},
      year={2026},
      eprint={2608.21126},
      archivePrefix={arXiv},
      primaryClass={cs.CR},
      url={https://arxiv.org/abs/2608.21126},
}
```

## 이 출처가 "작업 완료 조건 정의"와 관련된 이유

TraceGrant는 **task-effect lifecycle**(실행 전-중-후)을 명시적 Contract로 거버넌스한다. 핵심 세 단계:
1. **Before execution**: 신뢰된 사용자 요청에서 task-effect boundary 도출 (요구사항 추적).
2. **During execution**: 입증된 증거는 Contract가 설정한 권한만 인스턴스화 가능.
3. **After execution**: **작업 완료를 실제 도구 결과로 검증**(verified task completion against actual tool results).

AgentDojo 949건, Agent Security Bench 400건 공격에서 고정 설정 하에 **공격 성공 0건**을 기록하면서 77.32%, 83.00% 공격률에서 utility를 유지했다. 작업 완료 판정을 **최종 답변 일치가 아니라 실제 외부 효과·도구 결과와 매칭**시키는 핵심 프레임워크다.