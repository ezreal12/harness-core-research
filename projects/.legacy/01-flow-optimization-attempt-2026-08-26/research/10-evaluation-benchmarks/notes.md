# 10 — evaluation-benchmarks · notes

## 3 core findings

### F1. 벤치마크 측정 단위는 4단계 위계로 정리된다 (task → instance → trajectory → step/token)

조사한 19개 소스에서 평가 단위는 다섯 가지로 환원된다. (1) **task/instance** 단위: SWE-bench은 (instance_id, codebase, issue) → patch, HumanEval은 function completion, LiveCodeBench는 release-date-tagged coding problem. (2) **multi-turn trajectory** 단위: MT-bench(80 다중 턴), AgentBench(8 환경 × 평균 4k–13k step), ToolBench의 tool action sequence, O1-Journey의 exploration trace. (3) **per-cell grid** 단위: NIAH v2의 (context_length × depth_percent × seed) cell; LongBench v2의 (length_bucket × task_category). (4) **trajectory-level preference** 단위: AlpacaEval 2.0의 pairwise comparison with length-control, ToolEval의 pass rate + win rate. (5) **vendor-internal rubric** 단위: LangSmith evaluator의 (run × thread × feedback), Anthropic의 8-category rubric(context utilization, latency, price 등 별도 dimension으로 분리).

이 위계는 측정 가능성과 재현성의 트레이드오프를 보여준다. deterministic test 기반(SWE-bench, HumanEval+)은 정확하지만 task diversity가 좁고, multi-turn preference(MT-bench, AlpacaEval)는 다양하지만 LLM judge 편향이 개입한다. **본 프로젝트(FlowProbe)는 "trajectory × step" 단위에서 context composition의 변화가 downstream metric에 미치는 영향을 측정하므로, NIAH v2의 cell-grid + AgentBench의 multi-turn containerized eval + LangSmith의 thread 추적이 가장 가까운 단위 위계**라고 판단된다.

### F2. 자동 평가(LLM-as-judge)가 2024-2026의 de facto 표준이지만, 인간 합의 ceiling이 65-70%라는 한계가 정량 보고된다

Zheng et al.(NeurIPS 2023 D&B, [10])이 LLM-as-judge가 GPT-4 기준 80%+ human agreement를 보인다고 주장했지만, AlpacaEval [9]의 cross-annotation 데이터가 더 정직한 ceiling을 보여준다 — **인간 annotate 4명 사이의 leave-one-out 합의는 단 65.7%, GPT-4 judge의 합의는 66.9%**다. 즉 GPT-4 judge는 인간 1명 수준이지 그 이상은 아니다. ToolBench [6]는 human-auto agreement를 pass rate 87.1%, win rate 80.3%로 보고하지만, sample size는 300 instruction × 4 method에 불과하다. AlpacaEval은 더 정직하게 **Prob(prefer longer) = 0.68(GPT-4), 1.00(longest heuristic)**이라는 length bias를 수치로 노출한다.

Zheng et al.이 식별한 3가지 bias(position / verbosity / self-enhancement)는 모든 후속 judge 작업의 checklist가 되었다 — Anthropic [19]도 "use a different model to evaluate than the model used to generate"로 self-enhancement mitigation을 권고. **본 프로젝트는 (a) judge를 메인 모델과 다른 family로 강제, (b) position randomization, (c) length-controlled scoring, (d) bias reporting(Prob. prefer longer)을 default로 채택해야 한다.**

### F3. "컨텍스트 품질"은 표준 벤치마크가 거의 직접 측정하지 않으며, NIAH/LongBench/RULER/Anthropic의 빈틈으로 우회적으로만 측정된다

2026-08 시점에서 19개 소스를 뒤졌지만 **"주어진 컨텍스트가 모델 출력에 기여한 정도"를 직접 점수화하는 표준 벤치마크는 존재하지 않는다.** 가장 근접한 시도들은 우회적이다:

- **NIAH v2 [4]**: planted fact을 회수하는 능력만 측정 — 컨텍스트가 모델에 흡수되는 메커니즘은 불투명
- **LongBench v2 [3]**: `--no_context`(순수 parametric), `--rag N`(retrieval 보강), `--cot`(reasoning) 세 모드를 비교 — 컨텍스트의 한계 기여를 분리하려는 가장 정직한 시도
- **RULER [5]**: NIAH의 "표면적 이해"를 지적하고 multi-hop tracing·variable binding·aggregation을 추가 — 깊이는 깊어지지만 여전히 retrieved fact 기반
- **Anthropic [19]**: 평가 카테고리 중 "**Context utilization**"을 별도 항목으로 정의("How effectively does the model use provided context?")하지만 정량 측정법은 미제시
- **LongLLMLingua [14]**: 압축 후 동일한 downstream metric(예: NaturalQuestions +21.4%)을 비교 — **압축 전후 동일 작업 정확도의 차이가 곧 컨텍스트 품질의 proxy**

이 공백은 본 프로젝트의 핵심 opportunity다. **본 프로젝트는 NIAH v2의 recipe-replay 가능성 + LongBench의 `--no_context` ablation + LongLLMLingua의 압축-전-후 비교 + Anthropic의 "context utilization" 카테고리를 결합해, "harness의 컨텍스트 구성 변화 → 동일 task 정확도 변화 → 그 차이가 곧 context-lineage의 품질"로 정의하는 측정 프레임**을 제안한다.

---

## Verifiable vs unverified claims

### Verifiable (URL 직접 확인 + 동일 페이지에서 발췌한 문장)
- SWE-bench Verified: 500 instances, OpenAI Preparedness + Princeton, Aug 13 2024 [1]
- NIAH v2 recipe schema with `niah reconstruct` returning byte-identical context [4]
- LongBench v2: 503 MCQ, 8k–2M words, human 53.7% / best direct-answer 50.1% / o1-preview 57.7% [3]
- RULER: "almost all models exhibit large performance drops as the context length increases" + "only half of them can maintain satisfactory performance at the length of 32K" [5]
- ToolEval human-auto agreement: 87.1% pass / 80.3% win (n=300 instructions × 4 methods) [6]
- AlpacaEval 2.0 LC: Spearman 0.98 with Chatbot Arena, <$10 / <3min [9]
- AlpacaEval annotator table (8 annotators; humans 65.7% / GPT-4 66.9% / Llama-3-70B 67.5%) [9]
- Anthropic — context utilization explicitly listed as one of 8 eval categories [19]
- Chatbot Arena: "over 1.5M human votes from side-by-side LLM battles" [8]
- LiveCodeBench: release-date filtering reveals DeepSeek contamination drop on Sept 2023+ problems [17]

### Unverified / 추정 / 약화 필요
- AgentBench "LLMs to generate around 4k and 13k times respectively in dev/test" — 통계치이지 task당 step 수의 정확한 정의는 미확인 [2]
- HumanEval 164 hand-written problems — 정확한 카운트는 paper 확인 필요 (현재 snapshot은 repo README로 164 확인)
- LiveCodeBench "over 300 high-quality coding problems" — 정확한 수치 미확인 [17]
- Aider benchmark "133 practice exercises" — 정확한 수치 미확인 [18]
- FastChat 39.5k stars / LongBench 1.2k stars / NIAH 2.4k stars 등 star counts는 fetch 시점 기준 — 최신 값은 변동 가능
- LongLLMLingua +21.4% / 94% cost reduction — abstract에서 발췌했으나, 어떤 baseline 대비인지 정확히 추적 필요 [14]
- ToolBench "Multi-tool" / "single-tool" 범주의 정의가 RapidAPI 계정에 따라 달라짐 — 평가 단위의 closed-world 가정 가능 [6]
- "1.5M human votes" [8] — fetch 시점 기준, 2026-08에는 더 증가했을 가능성

---

## Candidate measurement targets for our project (FlowProbe)

본 프로젝트는 "에이전트의 컨텍스트 구성 변화가 downstream 품질에 미치는 영향"을 측정하는 것이 목표다. 위의 19개 소스에서 차용할 수 있는 구체적 측정 target 후보는 다음과 같다.

### T1. **Cell-based counterfactual accuracy**
NIAH v2 [4]의 `(context_length × depth × seed)` cell sweep 아이디어를 일반화. 우리 task에서는 `(composition_strategy × compaction_trigger × tool_routing × subagent_split)` 4차원 cell을 sweep해 동일 task에 대한 정확도 차이를 측정. 단위: pass-rate (SWE-bench 스타일), 또는 LLM-as-judge score (AlpacaEval 스타일).

### T2. **Trajectory-level preference comparison**
AlpacaEval 2.0의 length-controlled win rate를 본 프로젝트에 적용. 두 harness 구성의 동일 task 결과(action sequence + final answer)를 GPT-4 judge가 비교. 출력 위치 randomization, length-control, family-mismatch judge(우리 harness의 주 모델 ≠ judge 모델)를 기본으로 채택 [9, 10, 19].

### T3. **Recipe-based replay diff**
NIAH v2의 recipe 저장 패턴 [4]을 lineage-tracking에 활용. 각 평가 run의 (a) system prompt 텍스트, (b) tool specs JSON, (c) message history token-index map, (d) subagent splits, (e) cache hit/miss를 JSONL recipe로 저장. `flowprobe replay --recipe X`로 byte-identical context 재현. 이 방식은 이미 NIAH v2에서 검증됨.

### T4. **"--no_context" / "--context_full" ablation**
LongBench v2 [3]의 `--no_context` vs `--rag N` vs `--cot` 3-mode 비교를 우리 project에 적용. 동일 task에 대해 (a) 빈 컨텍스트, (b) 압축 컨텍스트, (c) 전체 컨텍스트로 정확도 차이를 측정 → 그 차이가 곧 컨텍스트의 한계 기여(marginal contribution).

### T5. **Compression-fidelity proxy via downstream metric**
LongLLMLingua [14]의 3-challenge framing(cost / perf / position bias)을 빌려, 압축/요약/제거 전후의 (a) 토큰 수, (b) 정확도, (c) position-bias 잔존을 함께 보고. **컴텍스트 품질 = 동일 task 정확도를 유지하면서 줄인 토큰 수**로 정의.

### T6. **Pairwise evaluator with explicit bias reporting**
AlpacaEval [9]이 제시한 7개 annotator metric(human agreement / price / time / Spearman / Pearson / bias / variance / Prob. prefer longer)을 본 프로젝트의 평가 리포트에도 동일하게 채택. 특히 "Prob. prefer longer"가 0.7 이상이면 LLM judge 사용을 경고하도록 flag.

### T7. **Multi-turn trajectory tracking**
AgentBench FC [2]의 containerized multi-turn tracking + LangSmith [11]의 thread 개념을 통합. subagent call, tool result, user turn이 parent session에 어떤 role로 어떤 순서로 합쳐지는지 시점별로 기록 — 우리 프로젝트의 "lineage" 정의와 직접 매핑.

### T8. **Discipline tests**
Aider [18]의 "API는 temperature=0에서도 deterministic하지 않다" 발견을 명시적 reproducibility test로 채택. 동일 recipe × 동일 seed × 동일 task를 10회 반복 실행해 결과 분산을 모든 리포트의 첫 줄에 표시.

---

## Cross-axis links

### → 축 02 — context-engineering
- 본 축은 "컨텍스트 품질의 측정"에, 축 02는 "컨텍스트 구성의 원칙"에 초점. 두 축은 다음 지점에서 결합한다:
  - **Anthropic effective-context-engineering blog [축02 sources]** ↔ **Anthropic 8-category eval rubric [본 축 19]**: 컨텍스트를 "유한 자원"으로 보고 압축/note-taking/sub-agent로 다루는 전략과, 그 결과를 평가하는 8가지 차원(task fidelity, consistency, **context utilization**, ...)이 직접 짝을 이룸
  - **LongBench `--no_context` ablation [본 축 3]** ↔ **Lost in the Middle / NoLiMa / Context Rot [축02]**: "긴 컨텍스트가 정말 도움인가?"라는 질문을 양쪽에서 동시에 던짐
  - **Context Rot (Chroma) [축02]** ↔ **RULER [본 축 5]**: 입력 길이 증가에 따른 비균일 성능 저하 — 둘 다 같은 현상을 다른 benchmark로 측정

### → 축 04 — compaction
- 본 축에서 다룬 NIAH/RULER/LongBench가 compaction 알고리즘의 효과를 측정하는 데 그대로 사용됨:
  - **LongLLMLingua [본 축 14]** ↔ **LLMLingua series [축04]**: 압축 전후 정확도를 NaturalQuestions/LooGLE로 측정 → 같은 benchmark가 양 축의 evidence
  - **LongBench `--no_context` 모드 [본 축 3]** ↔ **compaction trigger 30-40k [축04, Anthropic cookbook]**: "압축 = 컨텍스트 일부 제거 → 정확도 변화"가 본 축의 ablation 실험과 정확히 같은 구조
  - **RECOMP / LLMLingua paper의 evaluation suite [축04]** ↔ **AgentBench의 containerized eval [본 축 2]**: 양쪽 모두 "압축된 컨텍스트가 agent를 깨뜨리지 않는가"를 측정하지만 평가 단위가 다름 (downstream QA vs agent success rate)

### → 축 08 — retrieval-and-reranking
- 본 축의 NIAH v2 [4]와 RULER [5]는 retrieval quality 평가의 표준 도구로 직접 사용됨:
  - **NIAH v2 [본 축 4]** ↔ **NIAH 변형 (RULER / NoLiMa) [축02]** ↔ **Hybrid search + reranking [축08]**: retrieval 시스템의 출력물을 모델에 넣었을 때의 정확도를 NIAH-style grid로 측정 — 축 08의 reranking 성능이 본 축의 metric으로 평가됨
  - **AlpacaEval [본 축 9]** ↔ **RAG system의 offline eval [LangSmith 11]**: retrieval pipeline의 (a) retrieval recall, (b) end-to-end answer accuracy 두 축을 모두 LLM-as-judge로 평가하는 패턴은 LangSmith evaluator와 동일
  - **Contextual Retrieval (Anthropic) [축02/04]** ↔ **ToolBench Win Rate [본 축 6]**: retrieval 결과에 prepend한 context explanation이 다운스트림 정확도를 얼마나 끌어올리는지 — ToolBench의 action-sequence judge로 측정 가능

### 기타 도움되는 cross-axis
- **→ 축 09 — cost-latency-optimization**: AlpacaEval의 "$/1k examples" + "seconds/1k" 표는 본 축이 직접 비용도 다룬다는 시그널. 우리 project도 동일하게 "정확도 + 토큰 비용 + 지연" 3축 보고가 필요.
- **→ 축 03 — observability**: LangSmith [11]의 run/thread/experiment 추적은 우리 project의 counterfactual replay 인프라와 직접 대응 — 동일 데이터를 다른 추상화로 본다.
