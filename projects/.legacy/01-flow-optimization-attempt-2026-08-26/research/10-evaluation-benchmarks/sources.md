# 10 — evaluation-benchmarks · sources

> 축 10: 에이전트와 컨텍스트 품질 평가 방법론. 2024-2026 자료 위주.

## [1] SWE-bench (Princeton NLP)
- URL: https://github.com/SWE-bench/SWE-bench
- source_type: oss-repo
- recency: 2024 (ICLR 2024 Oral), 2025 (SWE-bench Multimodal ICLR 2025, SWE-bench Verified with OpenAI)
- license: MIT
- axis: 10
- one_line: GitHub 이슈 + 코드베이스 → 패치 생성 능력 평가 벤치마크; 500개 검증된 task(SWE-bench Verified)는 인간이 풀 수 있음을 확인; Docker 격리 컨테이너당 패치 평가.
- raw: ./raw/2026-08-25_swebench.md
- quote_for_axis: "SWE-bench is a benchmark for evaluating large language models on real world software issues collected from GitHub. Given a *codebase* and an *issue*, a language model is tasked with generating a *patch* that resolves the described problem."

## [2] AgentBench (THUDM)
- URL: https://github.com/THUDM/AgentBench
- source_type: oss-repo
- recency: 2023 (ICLR 2024, arXiv:2308.03688); 2025-10-10 FC containerized version
- license: Apache-2.0
- axis: 10
- one_line: LLM-as-Agent 종합 벤치마크; 8개 환경(OS/DB/KG/DCG/LTP + ALFWorld/WebShop/Mind2Web); 다중 턴 상호작용이 평가 단위.
- raw: ./raw/2026-08-25_agentbench.md
- quote_for_axis: "AgentBench is the first benchmark designed to evaluate LLM-as-Agent across a diverse spectrum of different environments."

## [3] LongBench v1 / v2 (THUDM)
- URL: https://github.com/THUDM/LongBench
- source_type: oss-repo
- recency: 2024 (LongBench ACL 2024, v2 arXiv:2412.15204, ACL 2025)
- license: MIT
- axis: 10
- one_line: 8k–2M 단어 다중태스크 long-context MCQ; 503 문제로 컨텍스트 활용 능력 직접 측정; `--no_context`/`--rag`/`--cot` 모드로 컨텍스트 효과 분리.
- raw: ./raw/2026-08-25_longbench.md
- quote_for_axis: "All in a multiple-choice question format for reliable evaluation." + "the best-performing model, when directly answers the questions, achieves only 50.1% accuracy."

## [4] Needle-in-a-Haystack (NIAH v2)
- URL: https://github.com/gkamradt/needle-in-a-haystack
- source_type: oss-repo
- recency: 2023 (original) - 2026 (v2 with recipe-based JSONL schema)
- license: MIT (with attribution)
- axis: 10
- one_line: (context_length × depth) 셀 sweep으로 long-context retrieval 정밀 평가; `single`/`multi`/`uuid`/`uuid_chain` 4개 task; v2는 recipe 저장으로 byte-identical context 재생성 지원.
- raw: ./raw/2026-08-25_niah.md
- quote_for_axis: "Pressure-test LLM long-context retrieval. Now in v2." + "niah reconstruct walks the recipe and produces a byte-identical string of what the model actually saw"

## [5] RULER (NVIDIA, Hsieh et al., COLM 2024)
- URL: https://arxiv.org/abs/2404.06654
- source_type: paper
- recency: 2024-04 v1 / 2024-08 v3 (COLM 2024)
- license: CC BY 4.0
- axis: 10
- one_line: NIAH의 한계를 지적하고 13개 작업·17개 모델 평가; multi-hop tracing·aggregation·variable binding로 long-context 평가의 깊이를 확장.
- raw: ./raw/2026-08-25_ruler.md
- quote_for_axis: "this simple retrieval-based test is indicative of only a superficial form of long-context understanding" + "almost all models exhibit large performance drops as the context length increases"

## [6] ToolBench / ToolLLM (OpenBMB, ICLR 2024 spotlight)
- URL: https://github.com/OpenBMB/ToolBench
- source_type: oss-repo
- recency: 2023-08 paper / 2024-03 StableToolBench; ICLR'24 spotlight
- license: Apache-2.0
- axis: 10
- one_line: 16,464개 real-world API; ToolEval의 Pass Rate + Win Rate이 LLM-as-judge; human-auto agreement 87.1% pass / 80.3% win 명시적 보고.
- raw: ./raw/2026-08-25_toolbench.md
- quote_for_axis: "Our ChatGPT evaluator demonstrates a high agreement of 87.1% in pass rate and 80.3% in win rate with human annotators."

## [7] HumanEval (OpenAI)
- URL: https://github.com/openai/human-eval
- source_type: oss-repo
- recency: 2021 (paper arXiv:2107.03374), repo stable; foundation for many agent code evals
- license: MIT
- axis: 10
- one_line: 164 hand-written 코딩 문제; pass@k 평가; 이후 HumanEval+, LiveCodeBench, SWE-bench 등 모든 코드 벤치마크의 표준 pipeline.
- raw: ./raw/2026-08-25_humaneval.md
- quote_for_axis: "This program exists to run untrusted model-generated code. Users are strongly encouraged not to do so outside of a robust security sandbox."

## [8] MT-Bench / FastChat (LMSYS, NeurIPS 2023 D&B)
- URL: https://github.com/lm-sys/FastChat
- source_type: oss-repo
- recency: 2023-06 MT-bench launch; 2024-03 Chatbot Arena technical report
- license: Apache-2.0
- axis: 10
- one_line: 80-question multi-turn eval; GPT-4 judge; Chatbot Arena는 1.5M+ 인간 투표로 LLM Elo 산출.
- raw: ./raw/2026-08-25_mtbench.md
- quote_for_axis: "Chatbot Arena has collected over 1.5M human votes from side-by-side LLM battles" + "MT-bench, a set of challenging multi-turn open-ended questions to evaluate models"

## [9] AlpacaEval 2.0 (tatsu-lab, LC AlpacaEval 2024)
- URL: https://github.com/tatsu-lab/alpaca_eval
- source_type: oss-repo
- recency: 2024 (LC AlpacaEval arXiv:2404.04475)
- license: Apache-2.0 (code); CC BY-NC 4.0 (data)
- axis: 10
- one_line: Length-controlled win rate; Chatbot Arena와 Spearman 0.98 상관; <$10 / <3min로 leaderboard 갱신; 8개 annotator 비교 표 제공.
- raw: ./raw/2026-08-25_alpacaeval.md
- quote_for_axis: "AlpacaEval 2.0 with length-controlled win-rates has a spearman correlation of 0.98 with ChatBot Arena while costing less than $10"

## [10] Agent-as-Judge (Zheng et al., NeurIPS 2023 D&B)
- URL: https://arxiv.org/abs/2306.05685
- source_type: paper
- recency: 2023 (v1) / 2023-12 v4
- license: nonexclusive-distrib (arXiv)
- axis: 10
- one_line: LLM-as-judge 방법론 + 3가지 bias(position/verbosity/self-enhancement) + 80%+ human agreement; 이후 모든 LLM judge 작업의 토대.
- raw: ./raw/2026-08-25_llm_as_judge.md
- quote_for_axis: "We examine the usage and limitations of LLM-as-a-judge, including position, verbosity, and self-enhancement biases" + "achieving over 80% agreement, the same level of agreement between humans"

## [11] LangSmith Evaluation (LangChain)
- URL: https://docs.smith.langchain.com/evaluation
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown
- axis: 10
- one_line: Offline(데이터셋·reference) vs Online(production runs·threads) 2축 평가; human/code/LLM-as-judge/pairwise 4가지 evaluator 카테고리.
- raw: ./raw/2026-08-25_langsmith.md
- quote_for_axis: "Evaluations (evals) are a way to breakdown what 'good' looks like and measure it. LangSmith Evaluation provides a framework for measuring quality throughout the application lifecycle, from pre-deployment testing to production monitoring."

## [12] Anthropic — Prompt engineering overview
- URL: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown
- axis: 10
- one_line: Anthropic 공식 prompt engineering 가이드의 entry; "Define success criteria and build evaluations"가 평가의 출발점으로 명시됨.
- raw: ./raw/2026-08-25_anthropic_pe_overview.md
- quote_for_axis: "If not, spend time establishing that first. Check out Define success criteria and build evaluations for tips and guidance."

## [13] OpenAI Evals
- URL: https://github.com/openai/evals
- source_type: oss-repo
- recency: 2023-2026 (691 commits)
- license: MIT
- axis: 10
- one_line: YAML 기반 eval 레지스트리·프레임워크; OpenAI Dashboard 통합; completion-function protocol로 도구 사용 에이전트 평가 지원.
- raw: ./raw/2026-08-25_openai_evals.md
- quote_for_axis: "We offer an existing registry of evals to test different dimensions of OpenAI models and the ability to write your own custom evals for use cases you care about."

## [14] LongLLMLingua (Microsoft, ACL 2024) — bonus
- URL: https://arxiv.org/abs/2310.06839
- source_type: paper
- recency: 2023-10 v1 / 2024-08 v2
- license: nonexclusive-distrib (arXiv)
- axis: 10 (cross-axis to 04 — compaction)
- one_line: Prompt 압축이 3가지 long-context 과제(cost/perf/position bias) 동시 해결; NaturalQuestions +21.4% (4x 압축), LooGLE 94% cost 절감.
- raw: ./raw/2026-08-25_longllmlingua.md
- quote_for_axis: "In long context scenarios, large language models (LLMs) face three main challenges: higher computational cost, performance reduction, and position bias."

## [15] O1 Replication Journey (GAIR-NLP / SJTU) — bonus
- URL: https://arxiv.org/abs/2410.18982
- source_type: paper
- recency: 2024-10
- license: CC BY 4.0
- axis: 10 (cross-axis to 04 — compaction via summarization, 09 — cost/latency)
- one_line: Journey learning 패러다임 — 327 samples + 8% MATH 향상; trajectory-level 평가 필요성을 드러냄.
- raw: ./raw/2026-08-25_o1_journey.md
- quote_for_axis: "journey learning outperformed conventional supervised learning by over 8% on the MATH dataset"

## [16] EvalPlus — bonus
- URL: https://github.com/evalplus/evalplus
- source_type: oss-repo
- recency: 2023 (NeurIPS), 2024 (COLM EvalPerf)
- license: Apache-2.0
- axis: 10
- one_line: HumanEval+ (80x tests) / MBPP+ (35x tests) / EvalPerf (efficiency); HumanEval pass rate의 overestimate을 정량화.
- raw: ./raw/2026-08-25_evalplus.md
- quote_for_axis: "We also find that models that perform well on HumanEval might be overfitting on the benchmark."

## [17] LiveCodeBench — bonus
- URL: https://livecodebench.github.io/
- source_type: project-page
- recency: 2024 (paper arXiv:2403.07974)
- license: unknown
- axis: 10
- one_line: Release-date 기반 contamination-free 코드 벤치마크; code generation / self-repair / test-output-prediction / code execution 4개 시나리오.
- raw: ./raw/2026-08-25_livecodebench.md
- quote_for_axis: "LiveCodeBench annotates problems with release dates, and thus allows evaluating models on problems released during a specific time period."

## [18] Aider — GPT code editing benchmarks — bonus
- URL: https://www.aider.chat/docs/benchmarks.html
- source_type: vendor-docs
- recency: 2023-2024 (continuous updates)
- license: unknown (Apache-2.0 for aider code)
- axis: 10
- one_line: 133 Exercism Python exercises; 4 edit-format 비교; 출력 포맷이 측정 capability에 영향; non-determinism이 temperature=0에서도 존재함을 실증.
- raw: ./raw/2026-08-25_aider_benchmark.md
- quote_for_axis: "It's beneficial to minimize the 'cognitive overhead' of formatting the response, allowing GPT to concentrate on the coding task at hand."

## [19] Anthropic — Define success criteria and build evaluations — bonus
- URL: https://platform.claude.com/docs/en/test-and-evaluate/develop-tests
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown
- axis: 10
- one_line: SMART criteria + 8개 평가 카테고리(task fidelity / consistency / relevance / tone / privacy / **context utilization** / latency / price); "automate when possible", "volume over quality" 원칙 제시.
- raw: ./raw/2026-08-25_anthropic_define_evals.md
- quote_for_axis: "**Context utilization**: How effectively does the model use provided context? How well does it reference and build upon information given in its history?" + "use a different model to evaluate than the model used to generate the evaluated output"
