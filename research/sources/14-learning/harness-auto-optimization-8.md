---
url: https://dspy.ai/
title: DSPy — Program, don't prompt, your LLMs
fetched_at: 2026-08-31
source_type: docs
relevance: harness-auto-optimization
authors: Stanford NLP & contributors (DSPy team)
year: 2026
venue: Stanford NLP (project documentation)
---

# DSPy — Program, don't prompt, your LLMs

DSPy started at Stanford NLP and grew into a research community. New optimizers and module types land here first — then show up in production systems at companies you've heard of.

Core idea: Express tasks as structured **signatures**, not prompts, to produce maintainable, modular, and optimizable programs.

- Signatures: typed inputs/outputs (e.g., `class Triage(dspy.Signature): ticket: str = dspy.InputField(); urgency: Literal["low", "high"] = dspy.OutputField(); team: str = dspy.OutputField()`)
- Modules: same interface, different strategy (Predict, ChainOfThought, ReAct, CodeAct, ProgramOfThought, Refine, BestOfN, MultiChainComparison, etc.)
- Optimizers: compile your program against a metric (BootstrapFewShot, MIPROv2, GEPA, COPRO, SIMBA, BetterTogether, InferRules, etc.)
- Tools: ColBERTv2, PythonInterpreter, etc.
- Adapters: how signatures become prompts

Built-in optimizers at a glance:

- GEPA: Genetic-Pareto reflective prompt evolution (ICLR 2026 oral, https://arxiv.org/abs/2507.19457)
- MIPROv2: instructions + demonstrations optimization (EMNLP 2024, https://arxiv.org/abs/2406.11695)
- BetterTogether: fine-tuning + prompt optimization (Jul 2024, https://arxiv.org/abs/2407.10930)
- STORM: writing Wikipedia-like articles (Feb 2024, https://arxiv.org/abs/2402.14207)
- DSPy itself: compiling declarative LM calls (Oct 2023, https://arxiv.org/abs/2310.03714)
- Demonstrate-Search-Predict (Dec 2022, https://arxiv.org/abs/2212.14024)

Notable in-production users documented on the site: Shopify (~550× cost reduction), Dropbox, AWS, JetBlue, Replit (code repair), Databricks, Nous Research (Hermes agent self-evolution).

Stats: 6.6M+ monthly downloads, 452+ contributors, 38k GitHub stars. Latest release 3.3.1 with PythonInterpreter improvements, faster GEPA, and MCP v2 compatibility.

## 이 출처가 "하네스 구성 자동 최적화"과 관련된 이유

DSPy는 **LM 호출을 모듈러 signature+optimizer 구조로 추상화**해 사람이 직접 프롬프트를 손으로 튜닝하지 않아도 컴파일러가 메트릭 기준으로 자동 최적화하도록 만든 프레임워크다. MIPROv2, GEPA, BootstrapFewShot 등 자동 optimizer들을 표준 옵션으로 제공하며, Shopify/Dropbox/AWS 같은 production 사례에서 비용을 수십~수백 배 절감한 사례가 명시되어 있다. 하네스 차원에서 "프롬프트·데모·모듈 구성을 자동으로 재구성"하는 범용 도구의 de-facto reference다.
