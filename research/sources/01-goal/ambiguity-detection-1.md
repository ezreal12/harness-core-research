---
url: https://arxiv.org/abs/2605.17324
title: ASPI: Seeking Ambiguity Clarification Amplifies Prompt Injection Vulnerability in LLM Agents
fetched_at: 2026-08-31
source_type: arxiv
relevance: ambiguity-detection
authors: Udari Madhushani Sehwag, Zhengyang Shan, Heming Liu, Dileepa Lakshan, Joseph Brandifino, Max Fenkell
year: 2026
venue: arXiv:2605.17324 (cs.CR; cs.AI)
---

# ASPI: Seeking Ambiguity Clarification Amplifies Prompt Injection Vulnerability in LLM Agents

## Source page content (arXiv abstract page)

**arXiv ID:** 2605.17324 (v1)
**Submitted:** 17 May 2026
**Subjects:** Cryptography and Security (cs.CR); Artificial Intelligence (cs.AI)
**DOI:** https://doi.org/10.48550/arXiv.2605.17324
**Code:** https://github.com/scaleapi/aspi

## Abstract (verbatim)

"Clarification-seeking behavior is widely regarded as a desirable property of LLM agents, enabling them to resolve ambiguity before acting on underspecified tasks. However, the security implications of this interaction pattern remain unexplored. We investigate whether the transition from standard execution to a clarification-seeking state increases an agent's susceptibility to prompt injection attacks. We introduce ASPI (Ambiguous-State Prompt Injection), a benchmark of 728 task-attack scenarios that isolates clarification as a distinct agent state and measures how this state transition affects vulnerability under controlled conditions. Each benchmark instance is evaluated under matched execution and clarification settings: in the execution setting, the agent acts on a fully specified instruction and encounters adversarial content only through tool-returned data; in the clarification setting, the agent must first request and incorporate additional user input before acting. We evaluate ten frontier LLMs and find that clarification-seeking consistently and substantially amplifies vulnerability. For instance, attack success rises from 1.8% to 34.0% for o3 and from 2.2% to 35.7% for Gemini-3-Flash. A decomposition analysis reveals that this gap reflects both a state-dependent shift in how models process incoming content and a channel-specific effect arising from the agent-solicited clarification interface. These findings demonstrate that standard execution-time security evaluation systematically underestimates the attack surface of interactive agents, and that robustness under fully specified tasks does not translate to robustness under ambiguity. For reproducibility, our data and source code are available at https://github.com/scaleapi/aspi."

## BibTeX / Citation

```bibtex
@misc{sehwag2026aspi,
      title={ASPI: Seeking Ambiguity Clarification Amplifies Prompt Injection Vulnerability in LLM Agents},
      author={Udari Madhushani Sehwag and Zhengyang Shan and Heming Liu and Dileepa Lakshan and Joseph Brandifino and Max Fenkell},
      year={2026},
      eprint={2605.17324},
      archivePrefix={arXiv},
      primaryClass={cs.CR},
      url={https://arxiv.org/abs/2605.17324},
}
```

## 이 출처가 "모호성 탐지와 질문 판단"과 관련된 이유

명료화 요청(clarification-seeking)을 별도의 에이전트 상태로 분리하고, 728개 task-attack 시나리오에서 그 상태 전이가 프롬프트 인젝션 취약성을 어떻게 키우는지를 측정한다. 10개 frontier LLM 모두에서 **공격 성공률이 비약적으로 상승**(o3: 1.8% → 34.0%, Gemini-3-Flash: 2.2% → 35.7%). 분해 분석은 (1) 상태 의존적 입력 처리 변화, (2) 에이전트가 요청한 명료화 인터페이스라는 채널 특이 효과의 결합임을 보인다. "언제 물을 것인가(ask or act)"라는 트레이드오프가 효율성만이 아니라 **보안 공격 표면**까지 좌우함을 보인 핵심 연구다.