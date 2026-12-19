# 08 도구 하위 리스트

> 1차 카테고리 08 도구의 2차 주제들에 대한 3단계 하위 항목입니다.
> 모든 항목은 2024-2026 자료에 기반하며 출처를 인용합니다.
> 도구 발견부터 결과 해석, 호출 최적화, 실패 후 재시도까지 LLM 에이전트의 도구 사용 전 과정을 다룹니다.

## 08.01 사용 가능한 도구 발견

- **Gorilla LLM + APIBench**: LLaMA를 instruction-tune해 1,600+ HuggingFace/TorchHub API 중 사용자 의도에 맞는 API를 검색하고 호출 코드를 작성하도록 학습한 최초의 대표 모델. 검색기를 결합해 테스트 시점에 API 카탈로그가 바뀌어도 적응. APIBench는 도구 발견 정확도의 표준 벤치마크. [s1]
- **Toolformer 자기지도 API 후보 선택**: Meta가 제안한 자기지도 학습으로, 각 후보 API 호출이 다운스트림 손실을 줄이는지(in-sampling with execution feedback) 보고 keep/drop을 결정. 도구 후보 셋과 호출 여부 결정 메커니즘을 명시. 이후 도구 사용 학습의 사실상 베이스라인. [s2]
- **ToolLLM 신경 API Retriever**: RapidAPI에서 16,464개 REST API를 수집하고, 신경 검색기로 후보를 좁힌 뒤 DFS 결정 트리(DFSDT)로 다중 호출 경로를 탐색. 미지의 API에 대한 일반화 평가에서 ChatGPT와 동등. 대규모 도구 풀에서 후보 발굴·제한 패턴의 표준 사례. [s3]
- **API 검색기와 Retrieval-Aware Training 결합**: 호출 시점에 APIZoo에서 최신 doc을 검색해 컨텍스트에 prepend하는 패턴은 "도구 후보를 매번 다시 발견"하는 메커니즘으로, 카탈로그 변화가 빠른 환경에서도 정확한 호출을 가능케 함. [s17]

### 인용
- [s1] Gorilla: Large Language Model Connected with Massive APIs — https://arxiv.org/abs/2305.15334
- [s2] Toolformer: Language Models Can Teach Themselves to Use Tools — https://arxiv.org/abs/2302.04761
- [s3] ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs — https://arxiv.org/abs/2307.16789
- [s17] RAT (Retrieval Aware Training) — https://gorilla.cs.berkeley.edu/blogs/3_retriever_aware_training.html

---

## 08.02 올바른 도구 선택

- **ReAct Thought-Action-Observation 인터리빙**: 매 스텝 "어떤 도구를 호출할지"를 추론과 함께 결정. ALFWorld·WebShop·HotpotQA에서 CoT-only, Act-only 대비 도구 선택 정확도가 유의미하게 향상. 이후 등장한 거의 모든 tool selection 베이스라인이 비교 대상으로 삼음. [s4]
- **API-Bank 3단계 분리 평가(planning/retrieving/calling)**: GPT-3.5→GPT-3 대비 도구 활용 개선, GPT-4가 plan에서 우위, Lynx(Alpaca 파인튜닝)가 GPT-3.5에 근접 등 도구 선택 정확도를 정량 비교. 1,000 도메인 2,138 API 학습셋이 selection 학습 데이터의 규모 상한을 정의. [s5]
- **RestGPT coarse-to-fine online planning**: coarse 단계에서 API 카테고리/후보 좁히기 → fine 단계에서 정확한 endpoint 선택. RestBench의 gold solution path와 비교해 API 선택 단계 오류율을 명시적으로 보고. [s6]
- **ToolLLM의 DFSDT(DFS 결정 트리)**: 다중 후보 도구 호출 경로를 트리로 확장해 평가. 후보 도구가 많을 때 더 효과적인 선택을 가능케 함. [s3]
- **다중 후보 함수 선택(Multiple Function Evaluation)**: BFCL의 Multiple Function 카테고리는 2~4개 후보 중 사용자 의도에 맞는 함수를 골라야 하는 시나리오를 표준화. 도구 풀의 후보 압축이 어려운 환경에서의 선택 평가를 제공. [s7]

### 인용
- [s4] ReAct: Synergizing Reasoning and Acting in Language Models — https://arxiv.org/abs/2210.03629
- [s5] API-Bank: A Comprehensive Benchmark for Tool-Augmented LLMs — https://arxiv.org/abs/2304.08244
- [s6] RestGPT: Connecting Large Language Models with Real-World RESTful APIs — https://arxiv.org/abs/2306.06624
- [s3] ToolLLM — https://arxiv.org/abs/2307.16789
- [s7] Berkeley Function Calling Leaderboard (BFCL) — https://gorilla.cs.berkeley.edu/blogs/8_berkeley_function_calling_leaderboard.html

---

## 08.03 호출 인수 생성 정확성

- **BFCL AST 평가 + 실행 평가**: 함수명 매칭 → 필수 파라미터 → 파라미터 타입/값 매칭 순서로 평가. 데이터 타입별 매칭 규칙 엄격 적용(bool은 문자열 버전 불허, List는 순서·재귀 타입 검사 등). 옵셔널 파라미터는 빈 문자열 정답 시 default 또는 생략 모두 정답 처리. 함수 호출 시 **인수 정확성**을 측정하는 사실상 표준 메트릭. [s7]
- **Function Relevance Detection — 환각 호출 차단**: BFCL은 "어떤 함수도 적합하지 않을 때 호출을 보류"하는 능력을 평가. OpenFunctions-v2는 이걸 명시적으로 학습해 "Error" 메시지를 출력. **잘못된 함수의 잘못된 인수를 생성하지 않도록** 하는 안전망. [s7][s8]
- **Common Mistakes 패턴**: BFCL이 보고한 실제 실패 사례 — GPT-4가 `annual_interest_rate=5%`를 `5`로 출력(Gorilla는 `0.05`), REST API에서 URL을 `Missing`으로 출력(Gorilla는 정확한 endpoint 포함), `solve_quadratic_equation(a=2,b=6,c=5)` 같은 비실행형 출력. **인수 생성 정확도가 도구 사용 신뢰성의 병목**임을 실증. [s7]
- **OpenFunctions-v2의 65k 학습 데이터 + 4가지 데이터 증강**: Function Name / Parallel / Multiple / Parallel-Multiple / Relevance Detection 증강으로 "다양한 인수 생성 시나리오"를 학습. BFCL에서 Python simple 호출 정확도가 GPT-4를 능가. **인수 hallucination을 줄이는 기법**이 명시적으로 다뤄짐. [s8]
- **다국어 타입 시스템(Python/JS 네이티브 타입)**: OpenAI 등 다른 모델은 JSON schema의 6개 타입만 지원해 string으로 우회해야 했으나, OpenFunctions-v2는 `[string, number, boolean, list, tuple, dict, any]`(Python), `[string, number, boolean, dict, bigint, array, date, any]`(JS)을 직접 처리해 **인수 타입 일관성을 종단에서 보장**. [s8]

### 인용
- [s7] Berkeley Function Calling Leaderboard (BFCL) — https://gorilla.cs.berkeley.edu/blogs/8_berkeley_function_calling_leaderboard.html
- [s8] Gorilla OpenFunctions v2 — https://gorilla.cs.berkeley.edu/blogs/7_open_functions_v2.html

---

## 08.04 도구 결과 해석

- **HuggingGPT 4단계 파이프라인의 Stage 3-4**: Expert 모델이 task 실행 → 로그된 결과를 LLM이 받아 요약/응답. **도구 결과를 LLM이 해석해 사용자에게 응답으로 변환하는 표준 패턴**. 도구 결과 해석의 단계적 위치가 명시됨. [s9]
- **AutoGPT의 format parsing 의존도**: Lilian Weng이 명시 — "much of the agent demo code focuses on **parsing model output**". 자연어 인터페이스로 들어오는 도구 결과를 다시 JSON 등 구조화 형식으로 파싱하는 작업이 실제 에이전트 시스템의 큰 비중을 차지함을 보여주는 실증 사례. [s9]
- **API Zoo — AWS API가 하루 31번 변경**: API 응답의 스키마와 시맨틱이 시간에 따라 변할 수 있고, **결과 파싱도 함께 업데이트되어야 함**을 보여줌. Retrieval Aware Training(RAT) 프레임워크는 "문서를 보고 호출을 생성"하는 메커니즘을 명시적으로 학습시켜, **결과 해석 자체가 API 문서 검색 + 해석 + 호출 생성의 파이프라인**임을 정의. [s10][s17]
- **AST 기반 환각 측정과 retrieval의 결합**: Gorilla는 AST subtree matching으로 **생성된 API 호출이 실제 존재하는 함수인지** 확인하고, 좋은 retriever(GPT-index 등)가 환각을 거의 0에 가깝게 줄이며 GPT-4도 91% 환각 감소를 보임. **결과를 다시 함수 호출 시맨틱에 매핑하는 정확성**이 환각 측정의 핵심. [s11]
- **API-Bank Level-1의 결과 기반 응답 평가**: 모델이 API 응답을 보고 그에 맞게 응답(response based on the API results)할 수 있는지 평가. 또한 "the model can choose to **refine and call again if results are not satisfied**"로 결과 해석 → 재호출 결정이 명시적 평가 대상. [s5][s9]

### 인용
- [s9] Lilian Weng, LLM Powered Autonomous Agents — https://lilianweng.github.io/posts/2023-06-23-agent/
- [s10] The API Zoo: A Keystone for Building API-connected LLMs — https://gorilla.cs.berkeley.edu/blogs/6_api_zoo.html
- [s11] Hallucination (Gorilla Blog 2) — https://gorilla.cs.berkeley.edu/blogs/2_hallucination.html
- [s17] RAT (Retrieval Aware Training) — https://gorilla.cs.berkeley.edu/blogs/3_retriever_aware_training.html
- [s5] API-Bank — https://arxiv.org/abs/2304.08244

---

## 08.05 도구 호출 횟수 최적화

- **ReWOO — Decoupling Reasoning from Observations**: ReAct의 인터리브된 Thought-Action-Observation 루프가 토큰 낭비를 유발한다는 문제를 분석하고, Plan → Tool call batch → Solve의 3-모듈 구조로 분리. HotpotQA에서 **5× 토큰 효율, 4% 정확도 향상, 도구 실패 시 강건함**. 175B GPT-3.5 → 7B LLaMA 증류로 작은 모델에서도 동일 호출 패턴 재현 가능. [s12]
- **Plan-and-Solve Prompting**: Zero-shot-CoT의 missing step 오류가 호출 횟수를 불필요하게 늘리는 현상을 분석. "전체 계획을 먼저 → 단계별 수행"으로 구조화해 **호출 단계 수와 결측 단계 오류를 동시에 줄임**. PS+는 계산 오류까지 명시적 지시로 다룸. PS/PS+ 프롬프트 이후 Plan-and-Execute, ReWOO의 이론적 토대. [s13]
- **Mobile-Agent의 visual perception 분리**: 매 액션마다 LLM에 전체 화면을 새로 보내는 대신 visual perception 도구로 좌표·텍스트를 추출해 호출 횟수와 시각 토큰을 동시에 절감. Mobile-Eval 벤치마크로 step 수 대비 성공률을 정량 평가. **반복 액션 비용이 큰 환경(UI, 브라우저)에서 호출 횟수 최적화**의 실용 사례. [s14]
- **Toolformer의 in-sampling execution feedback**: 후보 API 호출이 다운스트림 손실을 줄이는지 보고 keep/drop. 불필요한 API 호출은 학습 단계에서 제거되므로 **test-time 호출 횟수를 간접 최적화**. [s2]
- **Plan-then-Execute vs ReAct 트레이드오프**: Plan-and-Solve/ReWOO는 "추가 도구 호출로 계획을 refine"하기 어려운 환경에서 유리. ReAct는 "관측에 따라 계획을 즉석 수정"이 가능해 비용이 더 들지만 적응성이 높음. 두 패턴의 step 수 vs 적응성 트레이드오프가 도구 호출 횟수 최적화의 핵심축. [s4][s12][s13]

### 인용
- [s12] ReWOO: Decoupling Reasoning from Observations for Efficient Augmented Language Models — https://arxiv.org/abs/2305.18323
- [s13] Plan-and-Solve Prompting — https://arxiv.org/abs/2305.04091
- [s14] Mobile-Agent: Autonomous Multi-Modal Mobile Device Agent with Visual Perception — https://arxiv.org/abs/2401.16158
- [s2] Toolformer — https://arxiv.org/abs/2302.04761
- [s4] ReAct — https://arxiv.org/abs/2210.03629

---

## 08.06 실패 원인별 재시도 전략

- **Reflexion의 실패 원인 분류 (hallucination vs inefficient planning)**: Heuristic `h_t`가 "consecutive identical actions leading to the same observation"을 hallucination으로, "성공 없이 너무 긴 trajectory"를 inefficiency로 정의. 각 원인에 따라 **다른 반성 텍스트**를 생성해 episodic memory에 저장. 같은 retry라도 원인별로 다른 전략을 쓰는 대표 사례. HumanEval에서 91% pass@1로 GPT-4(80%) 능가. [s15]
- **Self-Refine의 단일 모델 자기교정 루프**: 외부 검증자 없이 동일 LLM이 generator → feedback provider → refiner를 번갈아 수행. **"출력 자체의 결함"에 대한 retry 전략**으로, Reflexion이 외부 환경 피드백에 의존하는 것과 대비. 7개 태스크 평균 20% 절대 성능 향상. [s16]
- **Retry-with-Retrieval (RAT)**: 호출 결과가 stale이거나 API doc이 바뀌었을 때 retriever로 최신 doc을 다시 가져와 재생성. AWS API가 하루 31번 수정되는 사례는 **retry trigger가 단순 실패뿐 아니라 doc staleness일 수 있음**을 보여줌. 단 retriever recall이 retry 품질의 bottleneck임을 명시. [s17]
- **ToolEval의 solve rate 측정**: ToolLLM은 성공/실패 시 reward 신호로 후속 search 방향을 결정. DFS 결정 트리의 각 노드에서 실측 성공률을 누적해 좋지 않은 경로는 조기에 가지치기. [s3]
- **API-Bank Level-1의 "if results are not satisfied" 재호출 결정**: 모델이 API 응답을 보고 만족스럽지 않으면 같은 API를 다른 인수로 refine하거나 다른 API로 전환. 결과 해석 단계가 곧 retry 트리거를 결정하는 연결고리. [s5][s9]

### 인용
- [s15] Reflexion: Language Agents with Verbal Reinforcement Learning — https://arxiv.org/abs/2303.11366
- [s16] Self-Refine: Iterative Refinement with Self-Feedback — https://arxiv.org/abs/2303.17651
- [s17] RAT (Retrieval Aware Training) — https://gorilla.cs.berkeley.edu/blogs/3_retriever_aware_training.html
- [s3] ToolLLM — https://arxiv.org/abs/2307.16789
- [s5] API-Bank — https://arxiv.org/abs/2304.08244
- [s9] Lilian Weng, LLM Powered Autonomous Agents — https://lilianweng.github.io/posts/2023-06-23-agent/

---

## 카테고리 전체 출처 인덱스

- [s1] Gorilla: Large Language Model Connected with Massive APIs — https://arxiv.org/abs/2305.15334
- [s2] Toolformer: Language Models Can Teach Themselves to Use Tools — https://arxiv.org/abs/2302.04761
- [s3] ToolLLM: Facilitating Large Language Models to Master 16000+ Real-world APIs — https://arxiv.org/abs/2307.16789
- [s4] ReAct: Synergizing Reasoning and Acting in Language Models — https://arxiv.org/abs/2210.03629
- [s5] API-Bank: A Comprehensive Benchmark for Tool-Augmented LLMs — https://arxiv.org/abs/2304.08244
- [s6] RestGPT: Connecting Large Language Models with Real-World RESTful APIs — https://arxiv.org/abs/2306.06624
- [s7] Berkeley Function Calling Leaderboard (BFCL) — https://gorilla.cs.berkeley.edu/blogs/8_berkeley_function_calling_leaderboard.html
- [s8] Gorilla OpenFunctions v2 — https://gorilla.cs.berkeley.edu/blogs/7_open_functions_v2.html
- [s9] Lilian Weng, LLM Powered Autonomous Agents — https://lilianweng.github.io/posts/2023-06-23-agent/
- [s10] The API Zoo: A Keystone for Building API-connected LLMs — https://gorilla.cs.berkeley.edu/blogs/6_api_zoo.html
- [s11] Hallucination (Gorilla Blog 2) — https://gorilla.cs.berkeley.edu/blogs/2_hallucination.html
- [s12] ReWOO: Decoupling Reasoning from Observations for Efficient Augmented Language Models — https://arxiv.org/abs/2305.18323
- [s13] Plan-and-Solve Prompting — https://arxiv.org/abs/2305.04091
- [s14] Mobile-Agent: Autonomous Multi-Modal Mobile Device Agent with Visual Perception — https://arxiv.org/abs/2401.16158
- [s15] Reflexion: Language Agents with Verbal Reinforcement Learning — https://arxiv.org/abs/2303.11366
- [s16] Self-Refine: Iterative Refinement with Self-Feedback — https://arxiv.org/abs/2303.17651
- [s17] RAT (Retrieval Aware Training) — https://gorilla.cs.berkeley.edu/blogs/3_retriever_aware_training.html
