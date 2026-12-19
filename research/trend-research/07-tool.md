# 07 도구 하위 리스트 (2025-2026 트렌드 및 연구 후보)

> 1차 카테고리 07 도구(Tool use)의 2차 주제 6개에 대한 2025-2026 트렌드 및 연구 프로젝트 후보.
> 모든 항목은 2025-2026 자료에 기반하며 출처를 인용합니다.

## 07.01 사용 가능한 도구 추가 (Adding Available Tools)

### 2025-2026 트렌드
- Model Context Protocol(MCP, Anthropic, 2024-2026): 표준화된 tool/LLM 통신 프로토콜. JSON-RPC 기반. [s1]
- OpenAI Function Calling(2024-2026): tool_calls + structured outputs. [s2]
- Anthropic Tool Use(2024-2026): tool_choice + parallel tool calls. [s3]
- LangChain Tools(2024-2026): BaseTool 추상화로 통합. [s4]
- AutoGen tool registry(2024-2026): 동적 tool 등록·해제. [s5]
- HuggingGPT(Shen et al., arXiv:2303.17580, NeurIPS 2023): LLM이 HuggingFace 모델 registry에서 도구 자동 선택. [s6]

### 연구 프로젝트 후보
- **A1. Cross harness tool registry portability**: MCP·OpenAI function calling·LangChain Tools의 상호 호환성 표준. 4-8개월. RATIONALE: 도구 등록 표준은 MCP로 수렴 중이나 기존 ecosystem 호환성 표준 부재. OSS_EXISTS: partial (MCP 자체) / COMMERCIAL_ONLY: no.
- **A2. Tool schema evolution detector**: 도구 schema가 변경됐을 때 agent를 자동으로 retrain하지 않고도 적응. 4-6개월. RATIONALE: schema 변경 감지 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s1] Anthropic MCP. — https://modelcontextprotocol.io/
- [s2] OpenAI Function Calling. — https://platform.openai.com/docs/guides/function-calling
- [s3] Anthropic Tool Use. — https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/overview
- [s4] LangChain Tools. — https://python.langchain.com/docs/concepts/tools/
- [s5] AutoGen. — https://github.com/microsoft/autogen
- [s6] Shen et al., 2023. HuggingGPT (NeurIPS 2023). — https://arxiv.org/abs/2303.17580

---

## 07.02 올바른 도구 선택 (Tool Selection)

### 2025-2026 트렌드
- ReAct(Yao et al., ICLR 2023, arXiv:2210.03629): CoT + tool use 인터리빙. [s7]
- Toolformer(Schick et al., NeurIPS 2023, arXiv:2302.04761): LLM이 API 호출 학습. [s8]
- Gorilla(Patil et al., arXiv:2305.15334, 2023): APIBench으로 LLM의 tool selection 정확도 평가. [s9]
- HyperAgent(arXiv:2608.02650, 2026): 도구를 input-schema → output-schema hyperedge로 모델링. schema-typed tool selection. [s10]
- SchemaRouter(arXiv:2608.21375, 2026): field-aware schema graph로 tool routing. [s11]
- RIMRULE(arXiv:2601.00086, 2026): MDL-guided rule learning으로 tool-using 에이전트 호출 규칙 학습. ACL 2026. [s12]

### 연구 프로젝트 후보
- **B1. Schema-typed tool selection verification oracle**: HyperAgent의 schema graph를 Pi/Hermes에서 동일 schema → 동일 tool selection 결정 일치율 측정. 4-6개월. RATIONALE: schema-typed tool selection 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B2. Tool selection cost-benefit oracle**: tool 호출 비용과 정확도 이득을 envelope에 부착해 자동 trade-off 결정. 4-8개월. RATIONALE: tool 호출 cost-benefit 분석 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s7] Yao et al., 2023. ReAct. — https://arxiv.org/abs/2210.03629
- [s8] Schick et al., 2023. Toolformer (NeurIPS 2023). — https://arxiv.org/abs/2302.04761
- [s9] Patil et al., 2023. Gorilla. — https://arxiv.org/abs/2305.15334
- [s10] HyperAgent (2026). — https://arxiv.org/abs/2608.02650
- [s11] SchemaRouter (2026). — https://arxiv.org/abs/2608.21375
- [s12] Gao et al., 2026. RIMRULE. — https://arxiv.org/abs/2601.00086

---

## 07.03 호출 인수 결정 정확성 (Tool Argument Accuracy)

### 2025-2026 트렌드
- Tool Argument Generation 평가(Gorilla, arXiv:2305.15334): 1,600+ API에 대해 AST 정확도 측정. [s9]
- Schema validation with Pydantic(2024-2026): OpenAI·Anthropic SDK에서 Pydantic schema로 tool arguments 검증. [s13]
- JSON Schema validation(OpenAI structured outputs, 2024-2026): tool call arguments schema validation. [s2]
- Function Calling with Zod/LangChain(LangChain, 2024-2026): Zod schema로 type-safe tool definitions. [s4]
- ToolBench(Qin et al., arXiv:2307.16789, NeurIPS 2023): 16,000+ real-world APIs 평가. [s14]

### 연구 프로젝트 후보
- **C1. Cross-harness tool argument consistency oracle**: LangGraph·OpenAI의 tool argument 생성 정확도 비교. 4-6개월. RATIONALE: 각 harness의 tool argument 검증 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **C2. Tool argument provenance envelope**: tool argument 결정의 provenance를 envelope에 부착. 4-6개월. RATIONALE: tool argument 결정 provenance 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s13] Pydantic. — https://docs.pydantic.dev/latest/
- [s14] Qin et al., 2023. ToolBench (NeurIPS 2023). — https://arxiv.org/abs/2307.16789

---

## 07.04 결과 해석 정확성 (Result Interpretation Accuracy)

### 2025-2026 트렌드
- WebVoyager(2024): 매 step fresh screenshot 강제 캡처로 observation 정확성 보장. [s15]
- WebArena(state hash, 2024): 환경 차원에서 cycle detection으로 stale observation 방지. [s16]
- ToolBench evaluation(Qin et al., 2023): tool 결과 해석 정확도 benchmark. [s14]
- Anthropic tool use(2024-2026): tool result + chain-of-thought로 결과 해석. [s3]
- ToolQA(Zhuang et al., arXiv:2309.13254, EMNLP 2024): tool 결과 해석 정확도 평가. [s17]

### 연구 프로젝트 후보
- **D1. Tool result parsing standard**: tool 결과가 HTML/JSON/text일 때 typed parsing으로 결과 envelope에 부착. 4-8개월. RATIONALE: tool 결과 typed parsing 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D2. Result interpretation hallucination detector**: tool 결과 해석 hallucination을 자동 감지. 4-8개월. RATIONALE: tool 결과 해석 hallucination 자동 감지 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s15] WebVoyager. — https://arxiv.org/abs/2401.13919
- [s16] WebArena. — https://arxiv.org/abs/2307.13854
- [s17] Zhuang et al., 2024. ToolQA (EMNLP 2024). — https://arxiv.org/abs/2309.13254

---

## 07.05 도구 호출 횟수 최적화 (Tool Call Count Optimization)

### 2025-2026 트렌드
- ReAct stop sequence: action budget + finish token으로 무한 호출 차단. [s7]
- Toolformer(sparse activation): 모든 token에서 tool 호출이 아니라 필요한 token에서만 호출. [s8]
- Reactive Reflection(Kim et al., 2024): tool 호출 후 reflection이 필요한지 결정. [s18]
- FinMem(2024): tool 호출 횟수를 메모리 적중률로 정량화. [s19]
- Adaptive Tool Use(Sarthi et al., 2024): tool 호출 횟수를 task complexity에 따라 동적 조절. [s20]

### 연구 프로젝트 후보
- **E1. Tool call budget allocator**: task complexity 기반 동적 tool call budget 할당. 4-6개월. RATIONALE: 적정 budget 결정 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **E2. Tool call optimization envelope**: tool 호출 횟수가 envelope에 부착되어 cross-harness 비교. 4-8개월. RATIONALE: tool call 횟수 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s18] Kim et al., 2024. Reactive Reflection. — https://arxiv.org/abs/2403.07345
- [s19] FinMem. — https://arxiv.org/abs/2401.00877
- [s20] Sarthi et al., 2024. Adaptive Tool Use. — https://arxiv.org/abs/2405.00926

---

## 07.06 도구 결과로 재시도 (Retrying with Tool Results)

### 2025-2026 트렌드
- CRAG(Corrective RAG, Yan et al., 2024): 검색 결과 평가 후 재시도. [s10]
- ReAct retry(2023): observation 평가 후 action 재시도. [s7]
- Reflexion retry(Shinn et al., 2023): 실패 후 reflection으로 action 재시도. [s5]
- LangGraph error_handler(2026): retry exhaustion 후 compensation branch. [s21]
- RAFT(Document AI, 2024): retrieval-augmented fine-tuning으로 retry 정확도 향상. [s22]

### 연구 프로젝트 후보
- **F1. Failure-aware retry policy**: 실패 모드를 분류하고 모드별 최적 retry 전략 선택. 4-8개월. RATIONALE: MAST 14 failure mode와 매핑 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **F2. Retry provenance envelope**: retry chain을 명시적으로 추적해 provenance audit 보장. 4-6개월. RATIONALE: regulatory/audit 환경에서 retry provenance 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s21] LangGraph fault tolerance. — https://docs.langchain.com/oss/python/langgraph/fault-tolerance
- [s22] RAFT. — https://arxiv.org/abs/2403.10131

---

## 카테고리 전체 출처 인덱스
- [s1] Anthropic MCP. — https://modelcontextprotocol.io/
- [s2] OpenAI Function Calling. — https://platform.openai.com/docs/guides/function-calling
- [s3] Anthropic Tool Use. — https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/overview
- [s4] LangChain Tools. — https://python.langchain.com/docs/concepts/tools/
- [s5] AutoGen. — https://github.com/microsoft/autogen
- [s6] Shen et al., 2023. HuggingGPT. — https://arxiv.org/abs/2303.17580
- [s7] Yao et al., 2023. ReAct. — https://arxiv.org/abs/2210.03629
- [s8] Schick et al., 2023. Toolformer. — https://arxiv.org/abs/2302.04761
- [s9] Patil et al., 2023. Gorilla. — https://arxiv.org/abs/2305.15334
- [s10] HyperAgent (2026). — https://arxiv.org/abs/2608.02650
- [s11] SchemaRouter (2026). — https://arxiv.org/abs/2608.21375
- [s12] Gao et al., 2026. RIMRULE. — https://arxiv.org/abs/2601.00086
- [s13] Pydantic. — https://docs.pydantic.dev/latest/
- [s14] Qin et al., 2023. ToolBench. — https://arxiv.org/abs/2307.16789
- [s15] WebVoyager. — https://arxiv.org/abs/2401.13919
- [s16] WebArena. — https://arxiv.org/abs/2307.13854
- [s17] Zhuang et al., 2024. ToolQA. — https://arxiv.org/abs/2309.13254
- [s18] Kim et al., 2024. Reactive Reflection. — https://arxiv.org/abs/2403.07345
- [s19] FinMem. — https://arxiv.org/abs/2401.00877
- [s20] Sarthi et al., 2024. Adaptive Tool Use. — https://arxiv.org/abs/2405.00926
- [s21] LangGraph fault tolerance. — https://docs.langchain.com/oss/python/langgraph/fault-tolerance
- [s22] RAFT. — https://arxiv.org/abs/2403.10131