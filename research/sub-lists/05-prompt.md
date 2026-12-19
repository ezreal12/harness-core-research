# 05 프롬프트 하위 리스트

> 1차 카테고리 05 프롬프트의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.

## 05.01 지시 구성 최적화

- OPRO(Optimization by PROmpting)로 LLM을 optimizer로 사용, 사람이 쓴 지시문 대비 GSM8K 8%, BBH 최대 50% 정확도 향상 [s1]
- DSPy의 컴파일러로 평가 지표만 주면 few-shot 데모·지시문을 자동 합성해 파이프라인을 점진적으로 개선 [s2]
- TextGrad의 텍스트 자동미분으로 하네스의 computation graph 단위로 프롬프트 변수를 역전파 업데이트 [s3]
- Adversarial In-Context Learning(adv-ICL)로 generator/discriminator 2-player 게임으로 few-shot 예시와 지시문을 자동 교정 [s4]

### 인용
- [s1] Large Language Models as Optimizers — https://arxiv.org/abs/2309.03409
- [s2] DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines — https://arxiv.org/abs/2310.03714
- [s3] TextGrad: Automatic "Differentiation" via Text — https://arxiv.org/abs/2406.07496
- [s4] Prompt Optimization via Adversarial In-Context Learning — https://aclanthology.org/2024.acl-long.395/

---

## 05.02 지시 충돌 해소

- Google의 IFEval 벤치마크로 25종 verifiable instruction이 섞인 500개 프롬프트에서 다중 제약 준수율 측정 [s5]
- OpenAI의 "Instruction Hierarchy"로 system / developer / user / tool 출력의 우선순위를 학습해 prompt injection 저항 [s6]
- Anthropic의 Constitutional AI로 가치 원칙들을 명시적 constitution으로 두고 AI가 두 출력 중 헌장 부합도 기준 자기 채점·선택 [s7]

### 인용
- [s5] Instruction-Following Evaluation for Large Language Models — https://arxiv.org/abs/2311.07911
- [s6] The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions — https://arxiv.org/abs/2404.13208
- [s7] Claude's Constitution — https://www.anthropic.com/news/claudes-constitution

---

## 05.03 출력 형식 안정화

- Outlines(Willard & Louf)의 FSM 기반 guided generation으로 토큰 샘플링 단계에서 정규식·문맥 자유 문법·JSON Schema 강제 [s8]
- Outlines 라이브러리 자체 구현체 — Pydantic/Literal/regex/CFG를 출력 타입으로 직접 지정, vLLM·Ollama·Transformers·OpenAI 다중 백엔드 통합 [s9]
- OpenAI Structured Outputs의 `text.format.type: "json_schema"` + `strict: true`로 모델이 100% 스키마 준수 JSON 생성, 명시적 refusal 감지 [s10]
- Anthropic Structured outputs의 `output_config.format` + `strict: true` tool use로 Claude 응답을 Pydantic/Zod/Java 클래스 스키마에 묶음 [s11]
- Instructor의 `response_model=PydanticModel` 패턴으로 다중 공급자에 동일한 스키마·자동 재시도·스트리밍 부분 객체 적용 [s12]

### 인용
- [s8] Efficient Guided Generation for Large Language Models — https://arxiv.org/abs/2307.09702
- [s9] Outlines (GitHub) — https://github.com/dottxt-ai/outlines
- [s10] OpenAI Structured model outputs — https://platform.openai.com/docs/guides/structured-outputs
- [s11] Anthropic Structured outputs (Claude Docs) — https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- [s12] Instructor — Structured Outputs for LLMs — https://github.com/567-labs/instructor

---

## 카테고리 전체 출처 인덱스

- [s1] Large Language Models as Optimizers (OPRO) — https://arxiv.org/abs/2309.03409
- [s2] DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines — https://arxiv.org/abs/2310.03714
- [s3] TextGrad: Automatic "Differentiation" via Text — https://arxiv.org/abs/2406.07496
- [s4] Prompt Optimization via Adversarial In-Context Learning (ACL 2024) — https://aclanthology.org/2024.acl-long.395/
- [s5] Instruction-Following Evaluation for Large Language Models (IFEval) — https://arxiv.org/abs/2311.07911
- [s6] The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions — https://arxiv.org/abs/2404.13208
- [s7] Claude's Constitution (Anthropic blog) — https://www.anthropic.com/news/claudes-constitution
- [s8] Efficient Guided Generation for Large Language Models — https://arxiv.org/abs/2307.09702
- [s9] Outlines (GitHub README) — https://github.com/dottxt-ai/outlines
- [s10] OpenAI Structured model outputs (Docs) — https://platform.openai.com/docs/guides/structured-outputs
- [s11] Anthropic Structured outputs (Claude Docs) — https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- [s12] Instructor — Structured Outputs for LLMs (GitHub README) — https://github.com/567-labs/instructor
