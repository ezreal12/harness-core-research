# 02 — context-engineering: notes

> 본 노트는 sources.md에 정리한 자료를 축 02의 핵심 질문(포함/배제/요약/압축의 근거)에 따라 분석한다. 검증 가능한 주장과 미검증 주장을 구분하고, 본 프로젝트의 측정 후보와 교차축 링크를 명시한다.

## 1. 핵심 발견 (Core findings)

### 1-1. "더 큰 컨텍스트 ≠ 더 좋은 컨텍스트"는 2025년의 합의

가장 두드러진 결론은 모든 출처가 같은 방향을 가리킨다는 점이다. Chroma의 Context Rot 보고서 [6]는 18개 LLM에서 단순 작업조차 컨텍스트 길이가 증가하면 비균일하게 성능이 떨어짐을 측정했고, Drew Breunig [3][4]은 이 현상을 네 가지 실패 모드(poisoning, distraction, confusion, clash)와 여섯 가지 대응 전술로 명명·정리했다. Anthropic [1]은 컨텍스트를 "finite resource with diminishing marginal returns"로 정의하고 "attention budget"이 소진된다고 표현했다. LlamaIndex의 filesystem-vs-vector [16]와 grep-vs-RAG [18] 벤치도 "작은 코퍼스에선 file/lexical이 우위, 큰 코퍼스에선 semantic/RAG가 우위"라는 동일한 곡선을 다시 그렸다. NoLiMa [8]는 의미적 매칭이 필요해지면 32k 토큰만으로도 11개 모델이 baseline의 50% 이하로 떨어진다고 정량화했다. 즉 2025년의 컨텍스트 엔지니어링은 "어떤 정보를 컨텍스트에 넣을지"가 아니라 "어떤 정보를 *빼거나 요약하거나 늦게 로딩*할지"의 문제로 수렴한다.

### 1-2. "컨텍스트 = finite, attention = scarce"가 새로운 설계 제약

Anthropic의 시스템 프롬프트 권고 [1]는 명시적으로 "right altitude" — 너무 구체적인 if/else 로직도, 너무 모호한 지시도 둘 다 실패라는 밸런스 요구를 제시한다. Chroma [6]는 같은 현상을 "구조화된 haystack이 무작위 셔플보다 성능이 낮다"는 실험으로 보였고, Breunig [3]은 Gemini Pokémon 보고서를 인용해 100k 토큰을 넘기면 모델이 컨텍스트에 "과집중"해 학습된 정책보다 컨텍스트 내 행동을 반복한다고 진단했다. LangChain [5]은 이 모든 것을 "context engineering is a *system*, not a static prompt"으로 압축했고, 12-Factor Agents [19]는 같은 메시지를 "Factor 3: Own your context window — let your code, not a framework, decide what goes in"으로 구현 차원에서 재진술한다. 도구 측면에서도 [10]이 "more tools don't always lead to better outcomes"라고 못 박았고 Breunig [4]는 "Beyond 100 tools the model was virtually guaranteed to fail"이라는 실측을 인용했다.

### 1-3. 정적 컨텍스트 → 동적·점진적·외부화된 컨텍스트

세 번째 합의는 "컨텍스트를 한 번에 다 넣지 말고, 시간과 필요에 따라 동적으로 조립한다"는 패턴이다. Anthropic [1]은 just-in-time retrieval, structured note-taking, sub-agent architectures의 세 가지 long-horizon 패턴을 제시하고, [9]는 이를 `memory tool`(파일 기반 외부 저장)과 `context editing`(stale tool result 자동 정리)이라는 두 API로 제품화했다. Breunig [4]의 여섯 대응 전술 — RAG, Tool Loadout, Quarantine, Pruning, Summarization, Offloading — 은 모두 같은 방향이다. LlamaIndex [17]는 files(=filesystem + grep + code interpreter + web fetch)가 사실상 컨텍스트의 새로운 인터페이스가 되었다고 주장한다. OpenAI [14][15]는 같은 패턴을 server-side `compact_threshold`와 standalone `/responses/compact` 엔드포인트로 노출했고, 압축 결과가 "encrypted opaque item"이라는 점에서 *무엇을 보존할지*의 결정권이 서버 측에 있음을 명시했다. 종합하면, 컨텍스트 엔지니어링은 "system prompt 작성"에서 "런타임에 컨텍스트를 조립·압축·재구성하는 시스템 설계"로 이동했다.

## 2. 검증 가능한 주장 (verifiable) vs 미검증 (unverified)

### 검증 가능 — primary source에 정량/명시 데이터가 있음

- **Anthropic 내부**: 다중 에이전트 research가 single-agent Opus 4 대비 +90.2% (BrowseComp 기준 95% 분산 중 80%가 token usage로 설명) [12].
- **Anthropic context management**: 메모리 + 컨텍스트 편집이 baseline 대비 +39%, 컨텍스트 편집 단독으로 +29%, 100-turn 웹 검색에서 토큰 소비 -84% [9].
- **Anthropic tool writing**: Claude Code가 tool response를 기본 25k 토큰으로 제한; Slack MCP server에서 Claude-optimized 도구가 human-written보다 held-out test set에서 우수 [10].
- **Databricks (Breunig 인용)**: Llama 3.1 405b 정확도가 32k 근처에서 하락, 더 작은 모델은 더 이른 임계점 [3].
- **Less is More (Breunig 인용)**: 46개 도구에서 실패한 Llama 3.1 8b가 19개 도구에서 성공; 동적 tool selection으로 +44%; power -18%, speed -77% [4].
- **RAG MCP (Breunig 인용)**: 30개 이상 도구에서 선택 실패가 두드러지고 100개 이상에서는 거의 확정적 실패; RAG 기반 tool loadout이 정확도 3배 향상 [4].
- **Chroma Context Rot**: 18개 LLM에서 입력 길이 증가에 따른 비균일 성능 저하; distractors 1개→4개로 성능 하락 누적; *구조화된 haystack이 shuffled haystack보다 성능이 낮음* [6].
- **LongMemEval (Chroma 인용)**: focused vs full 113k 토큰 prompt 비교에서 모든 모델 family가 focused prompt에서 일관되게 우수 [6].
- **NoLiMa**: 13개 LLM 평가. 32k에서 11개 모델이 short baseline의 <50%; GPT-4o 99.3% → 69.7% [8].
- **Lost in the Middle**: multi-doc QA + KV retrieval 모두 U-curve; long-context 전용 모델도 동일 [7].
- **LlamaIndex fs-explorer 벤치**: 5개 논문에서 fs-explorer correctness 8.4 vs RAG 6.4, relevance 9.6 vs 8.0; 100개·1000개로 확장 시 RAG가 speed/correctness 모두 우위 [16].
- **Microsoft/Salesforce (Breunig 인용)**: sharded prompt가 평균 -39%; o3가 98.1 → 64.1 [3].

### 미검증 또는 단일 출처 의존 — 본 프로젝트가 직접 측정 필요

- "30k-40k 토큰이 production-grade context editing 트리거의 적정 수준" — Anthropic cookbook [13]의 권고지만 본 프로젝트 하네스에서 재현 필요.
- "Claude Code는 `CLAUDE.md`를 무차별 컨텍스트 선로딩, 나머지는 just-in-time" — Anthropic [1]의 주장이며, 실제 코드 흐름 검증은 축 01에서 수행.
- "filesystem 도구 5-10개면 100+ MCP 도구를 대체 가능" — LlamaIndex [17]의 주장, 우리 하네스의 도구 �과 비교 검증 필요.
- "memory file은 prompt injection 표면" — Anthropic cookbook [13]이 명시적으로 경고; 보안 위협 모델은 본 프로젝트 범위 밖이지만 입력 흐름 분석에는 영향.
- "sub-agent 출력은 1,000-2,000 토큰으로 요약" — Anthropic [1]의 일반화 수치, 우리 하네스에서 분포 측정 필요.

## 3. 우리 프로젝트의 측정 후보 (candidate measurement targets)

### 3-1. 어떤 정보를 포함할지 (inclusion criteria)

- **시스템 프롬프트**: "right altitude"를 만족하는지 (Anthropic [1]) — 너무 구체적인 if/else나 모호한 high-level 양극단 회피. 정량 측정 후보: 시스템 프롬프트가 변경되었을 때 동일 task의 answer quality delta.
- **도구 명세**: 동시 노출 도구 수와 모델 크기별 정확도의 곡선 — Berkeley Function Calling Leaderboard [3] / "Less is More" [4] / RAG MCP [4] 의 임계점들을 우리 하네스의 도구 셋에 대입.
- **few-shot 예시**: "diverse, canonical" 집합 — 컨텍스트에 동적 섹션별 예시가 들어가는 전략이 long-context recall을 끌어올림 [2].
- **외부 검색 결과**: 의미 검색 + lexical + metadata hybrid [18], top-k로 bounded context [18].
- **사용자 입력 + 직전 N 턴**: lost-in-the-middle 회피를 위해 가장 중요한 컨텍스트를 가장 가까운 위치에 배치 [7].

### 3-2. 어떤 정보를 배제할지 (exclusion criteria)

- **stale tool results**: 호출 후 한참 지난 tool result는 컨텍스트 편집으로 제거 [9]. Anthropic Sonnet 4.5에서 자동 트리거.
- **conflicting tool descriptions / system instructions**: Context Clash 회피 [3]. MCP 도입 시 검토 필수.
- **중복되거나 lexical-only 매치 노이즈**: top-k보다 큰 retrieval 후보, 메타데이터가 없는 raw chunk.
- **시스템 내부 디버그 로그 / 사고 과정**: thinking blocks는 `clear_thinking_20251015`으로 정리 [13]. 단, 보존 기간 정책 결정 필요.
- **사용자 PII / 시크릿**: memory tool 사용 시 memory poisoning과 함께 별도 격리 [13].

### 3-3. 어떤 정보를 요약할지 (summarization candidates)

- **오래된 메시지 history**: Anthropic compaction [1][9] — "preserve architectural decisions, unresolved bugs, implementation details while discarding redundant tool outputs or messages".
- **sub-agent 출력**: 1,000-2,000 토큰 요약 패턴 [1]; Claude Code는 마지막 5개 파일을 보존하고 나머지 압축.
- **도구 호출 결과의 본문**: tool result clearing이 "safest lightest touch" [1].
- **장기 세션의 회화 본문**: memory tool의 `/memories/patterns.md` 같은 영구 노트 [13][17].

### 3-4. 어떤 정보를 압축할지 (compression candidates)

- **system prompt**: 가장 빈번하게 prefix cache에 적중되는 영역 → 토큰 1개당 가치 ↑. 중복 문장·예시·명령 제거.
- **tool descriptions**: 의미 충돌·기능 중복 제거, namespacing 적용 [10].
- **retrieval 결과**: 의미 검색 + BM25 + RRF reranking 후 top-k [16][18].
- **long-running task**: server-side `compact_threshold` (OpenAI) [14] 또는 자체 compaction loop (Anthropic 패턴) [1][9].
- **reasoning chains**: extended thinking 블록은 토큰을 많이 먹지만 재사용 가치가 낮으면 정리 [13].

### 3-5. 우리 프로젝트가 직접 측정할 "flow probe" 후보

- **per-piece lineage**: 시스템 프롬프트 / 도구 명세 / 사용자 입력 / 검색 결과 / 도구 결과 / 서브에이전트 결과 / 메모리 / 캐시 prefix — 각각의 토큰 수·출처·변환 단계를 메시지 단위로 기록. 모든 출처가 "trace this token came from X"을 보장해야 함 [19의 Factor 3].
- **counterfactual replay**: 동일 task에서 특정 컨텍스트 조각을 제거/요약했을 때 downstream 품질·비용·지연의 변화를 측정. Breunig의 "Context Pruning" 95% 감소 사례 [4]나 Anthropic의 +39% [9] 같은 정량 비교를 우리 작업에 재현.
- **position-aware recall**: lost-in-the-middle [7] / NoLiMa [8] / Context Rot [6] 의 변형 평가 — 우리 모델·도메인에서의 U-curve를 측정.
- **prefix-cache stability**: 동일 prefix 재사용률 측정 (축 05와 교차) — 압축 전략이 prefix를 깨지 않도록 보장.
- **distractor sensitivity**: 동일 컨텍스트에 distractors를 주입했을 때 답이 흔들리는지 측정 [3][6].
- **sub-agent boundary**: lead agent가 받는 컨텍스트 vs sub-agent가 본 컨텍스트의 분포·크기·중복 측정 [12].

## 4. 교차축 링크 (cross_axis_links)

### → 축 01 — harness-implementations
- Anthropic의 효과적인 컨텍스트 시스템 사례는 Claude Code 자체 — `CLAUDE.md` 선로딩 + glob/grep JIT [1]. 축 01에서 다른 하네스가 같은 결정을 어떻게 구현하는지 비교 가능.
- 12-Factor Agents의 "Factor 5: Unify execution state and business state" / "Factor 12: stateless reducer" [19]는 컨텍스트 조립 코드의 패턴 — 축 01의 OSS 하네스에서 동일 패턴이 등장하는지 점검.

### → 축 04 — compaction
- Anthropic compaction [1][9], OpenAI compaction [14], Chroma context rot [6], Breunig summarization [4] — 축 04의 압축 알고리즘이 실제로 트리거되는 "what to compact" 결정이 본 축의 대상.
- Memory cookbook [13]의 `clear_thinking_20251015`은 단순 압축이 아니라 "어떤 사고 과정을 보존할지"의 선택 — 축 04의 compaction 정책과 직접 연결.

### → 축 05 — prompt-caching
- Anthropic context editing의 "compact result clears old tool uses but preserves last 2" [13]는 prefix cache 적중률과 직결 — 축 05의 캐시 안정성 분석에 필요.
- OpenAI server-side compaction [14]도 `previous_response_id` 체이닝에서 캐시 prefix를 어떻게 보존하는지 명시 — 축 05의 캐시 경계 분석.

### → 축 07 — memory-architectures
- Memory tool [9][13]은 본 축의 핵심 도구이지만, *어떤 패턴을 메모리에 쓸지 / 어떻게 retrieval할지*는 축 07의 영역.
- Generative Agents [3 인용]의 reflection/importance 점수, Cursor의 dynamic context discovery [17] 같은 메모리 트리거는 축 07의 메모리 쓰기 정책과 직결.
- LlamaIndex의 "files as context interface" [17]은 메모리·외부 컨텍스트·검색을 단일 파일 시스템 추상화로 통합 시도 — 축 07의 외부 저장소 설계에 영향.

## 5. 미해결 또는 본 프로젝트가 기여할 수 있는 영역

- **counterfactual 비교의 표준화 부재**: 어느 출처도 "조각 X를 빼면 정확도가 Y% 변한다"를 재현 가능한 절차로 노출하지 않음. 본 프로젝트의 flow probe가 이 공백을 메울 가능성.
- **lineage 데이터 모델 부재**: 모든 자료가 "what's in context"를 이야기하지만 "어떤 변환을 거쳐 지금 여기에 있는가"의 표준 형식이 없음. 12-Factor [19]의 Factor 3·5·12는 방향만 제시.
- **공급사 간 compaction 인터페이스 비호환**: OpenAI `/responses/compact` [14]의 opaque item ↔ Anthropic memory tool [9]의 파일 시스템 ↔ 자체 구현 — 하네스가 공급사에 종속되지 않는 추상화가 필요.
- **distractor / clash의 정량 측정 사례 부족**: Breunig [3], Chroma [6]의 시연은 있지만 작업(task) 도메인별 일반화 데이터는 부족. 우리 도메인에서 재현 가치.
- **filesystem-as-context 인터페이스의 보안성**: LlamaIndex [17]의 주장, Vercel의 80% 도구 제거 사례 [16 인용] — 코드 실행 컨텍스트 노출의 위험은 본 축 외부의 보안 영역이지만, 입력 흐름 분석에서 다뤄야 함.
