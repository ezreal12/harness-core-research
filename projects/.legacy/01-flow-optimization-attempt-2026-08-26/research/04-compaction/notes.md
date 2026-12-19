# 04 — compaction: notes

> 축 04 (compaction) 종합 분석 노트. 2026-08-25 작성.
> 23개 출처 (sources.md)를 종합한 결과.

## 핵심 발견 3개

### 발견 1 — 압축은 "단일 알고리즘"이 아니라 "스택"으로 수렴하고 있다
2023-2024에는 MemGPT(paging)·LLMLingua(token 제거)·RECOMP(검색 결과 압축)가 별개 알고리즘으로 보였지만, 2025-2026의 프로덕션 시스템들은 **3-5개 압축 프리미티브의 조합**을 사용한다. Anthropic의 taxonomy (Effective context engineering, 2025-09) [12]는 (a) compaction(전체 요약) (b) tool result clearing(부분 정리) (c) note-taking(외부 파일) (d) sub-agent(별도 context) 4가지를 명시적으로 구분한다. OpenAI는 (a) `compact_threshold` 기반 자동 압축 + (b) `/responses/compact` 수동 endpoint 두 모드를 분리해 노출한다[19]. Letta/letta-code는 (a) dreaming(background compaction)[8] (b) doctor(self-audit)[8] (c) subagent 압축[7] (d) 메모리 paging(MemGPT 계보)을 결합한다. **요약하면 단일 "compaction 알고리즘"이 아니라, 그 시점에 어떤 프리미티브를 어떤 순서로 발화시키는지가 harness의 핵심 결정이다.**

### 발견 2 — 트리거는 4가지로 분류되며, 트리거 선택이 품질을 좌우한다
수집 자료의 트리거를 분류하면 (i) **token-budget** (OpenAI `compact_threshold`[19], Anthropic "approaching token limits"[13]), (ii) **step-count / time-based** (Letta dreaming, Generative Agents 일정 step마다 reflection[5]), (iii) **content-based / importance** (Generative Agents의 importance 누적 임계값[5], Park et al.), (iv) **explicit / model-driven** (MemGPT의 LLM tool call[4], Anthropic memory tool[13]) 네 가지. 흥미로운 통찰은 Anthropic Harness Design[17]의 "context anxiety" — Claude Sonnet 4.5는 token-budget 트리거만으로는 부적절한 종료 행동을 보였고, Opus 4.5는 같은 트리거가 "dead weight"이 되었다. 즉 트리거는 **모델 버전과 작업 종류에 따라 재조정되어야 하는 hyperparameter**이며, 우리 프로젝트에서는 트리거 종류와 임계값을 harness lineage의 1급 속성으로 기록해야 한다.

### 발견 3 — "압축 vs 검색 vs 긴 컨텍스트"는 트레이드오프, 그리고 가역성 문제가 핵심
세 가지 길이 있다. (A) **압축** (MemGPT/Letta/Anthropic compaction[4][7][12]): 모델 입력을 줄여 density를 높임. 단점: 손실·비가역 — Anthropic Managed Agents[18]가 명시: "irreversible decisions to selectively retain or discard context can lead to failures. It is difficult to know which tokens the future turns will need." (B) **검색** (LLMLingua-2[2], RECOMP[3], Anthropic Contextual Retrieval[14], Cohere/Voyage rerank[21][22]): chunk-level 압축. 장점: 입력은 길지만 토큰은 적음. (C) **긴 컨텍스트** (Gemini 1.5 Pro 1M tokens[23]): 압축 없이 모델의 능력에 의존. 한 가지 흥미로운 화해 시도는 Anthropic의 REPL-style 외부 객체 (arXiv:2512.24601, Managed Agents[18]에서 인용) — context를 객체로 보관하고 LLM이 코드로 slice해 보는 방식. 우리 프로젝트는 **세 옵션의 트레이드오프 곡선과 가역성 정도**를 lineage에 기록하면 동일한 작업-같은 답을 다른 비용/품질로 만드는 counterfactual 비교가 가능해진다. Voyage/Cohere rerank는 (A)와 (B) 사이에 있어 별도 카테고리로 둘 만하다.

---

## 비교 가능한 사실 vs 모호한 주장

### 비교 가능 (1차 자료에 명확한 숫자/동작)
- **LongLLMLingua**: NaturalQuestions +21.4% @ 4x 압축, LooGLE -94% 비용, 10k token prompt에서 1.4x-2.6x latency 단축 (2x-6x 압축 시) [1].
- **RECOMP**: 6% 압축률에서 LM/ODQA 성능 손실 최소, transfer across LMs 가능 [3].
- **Anthropic context management**: 100-turn 웹 서치에서 84% 토큰 절감; agentic search eval에서 context editing +29%, memory tool 합쳐 +39% [13].
- **Anthropic Contextual Retrieval**: top-20 retrieval failure rate 49%↓ (CE+BM25), 67%↓ (rerank 합쳐) [14].
- **Anthropic multi-agent research**: Opus 4 lead + Sonnet 4 subagents가 단일 Opus 4 대비 +90.2%; multi-agent는 chat 대비 ~15x 토큰 사용 [16].
- **Sleep-time compute**: 동일 정확도에 test-time compute 5x↓; 정확도 +13-18% (Stateful GSM-Symbolic / AIME) [10].
- **mem0** (April 2026 algo): LoCoMo 92.5 (+21), LongMemEval 94.4 (+27), BEAM-1M 64.1; 토큰 ~7K 유지 [9].
- **OpenAI compaction**: server-side `compact_threshold`로 컨텍스트 임계 초과 시 자동 압축, 또는 `/responses/compact`로 명시 호출; compaction item은 encrypted/opaque [19].
- **Letta/letta-code**: dreaming trigger = "after a set number of completed agent steps **or when the context window is compacted**" [8].
- **Voyage rerank-2.5**: 32K token per document, 1000 docs max per request [21].
- **Cohere rerank-v4.0-pro**: 4096 token per document, 자동 chunk-then-rerank [22].

### 모호 / 출처에 따라 다름 / 확인 필요
- **"압축으로 손실이 항상 보상 가능하다"**: LongLLMLingua는 4x에서 +21%[1]라는 인상적 수치를 보이지만, Anthropic Managed Agents[18]는 반대로 "irreversible decisions ... can lead to failures"라 경고. **충돌**: compaction이 항상 좋은 trade-off는 아님. 작업/모델 의존적.
- **Gemini long context의 compaction 동작**: Wikipedia[23]는 "1M 토큰"이라고만 함. **first-party Google docs(`ai.google.dev/gemini-api/docs/long-context`)를 가져오지 못했음** — fetch timeout 발생. Gemini 내부에 auto-compaction이 있는지, 있다면 어떤 트리거인지 **unverified**. Axis 02/04/08에서 필요 시 재시도.
- **ADAS의 실제 compaction contribution**: ADAS 자체는 "agent 시스템"을 검색하는 메타 알고리즘이지, compaction을 특화한 것은 아님 [11]. 따라서 "ADAS = 압축 알고리즘"으로 적시하면 부적절; **"ADAS는 압축 빌딩 블록을 자동으로 발견할 수 있는 도구"**로 표현이 정확.
- **OpenAI compaction의 compaction item 내용**: encrypted로 명시되어 있어 외부 관찰 불가 [19]. 즉 OpenAI가 어떤 알고리즘을 쓰는지, prompt 또는 생성 모델의 출력인지, **알 수 없음 (opaque)**.
- **SqueezeLLM**: 검색으로 잡혔지만 **이것은 모델 weight quantization이며 context compaction이 아님**. 축 04의 범위 밖. **raw 스냅샷을 만들지 않음** (제외).
- **Anthropic compaction의 모델/프롬프트**: Anthropic은 compaction이 모델에 의해 수행된다고 말하지만 (Claude Code), 어떤 sub-prompt/모델을 쓰는지 명시 안 함. **불완전 공개**.
- **"recomp는 6% 압축이 안전"**: RECOMP[3]의 평가가 LMing과 ODQA 두 task에 한정. 다른 도메인(코딩/agent task)에서는 다른 결과 가능. 일반화는 unknown.
- **mem0의 "open-source vs managed" 차이**: "managed platform includes proprietary optimizations not available in the open-source SDK" — OSS는 benchmark의 "directional"한 결과만 보장 [9]. **OSS 숫자는 추정**.

---

## 이 프로젝트가 본 축에서 가져갈 수 있는 측정 대상

FlowProbe/프로젝트가 비교/관찰할 만한 후보 (lineage에 기록할 속성):

1. **압축 트리거 종류와 임계값** — token-budget / step-count / importance / explicit. harness마다 다르며 모델 버전이 바뀌면 재조정 필요 [17]. 우리 시스템은 모든 압축 호출의 `(trigger, threshold, source_msg_id, target_msg_id)`를 lineage로 남겨야 함.

2. **압축의 단위 (granularity)** — whole-conversation (Anthropic[12]) / per-tool-result (context editing[13]) / per-chunk (LongLLMLingua[1], RECOMP[3]) / per-token (LLMLingua[2]) / per-message (MemGPT paging[4]). 단위별로 토큰 절감률·품질 영향이 다름.

3. **압축의 가역성 (reversibility)** — compacted 메시지는 사라지는가? Anthropic Managed Agents[18]는 session log를 외부 객체로 두고 `getEvents()`로 가역 조회. Letta/letta-code[7]도 MemFS로 git에 보관. 우리 lineage는 compaction 후에도 원본이 어디서 복구 가능한지 표시해야 함.

4. **압축 모델 vs 메인 모델** — LongLLMLingua[1]는 GPT2-small/RoBERTa로 압축, Anthropic Contextual Retrieval[14]은 Haiku 사용, OpenAI[19]는 opaque. **분리 가능한 압축 모델은 비용/지연 면에서 큰 이점**. 우리 시스템은 압축 모델의 `model_id`, `temperature`, `prompt`를 기록.

5. **압축이 발생하기 전/후의 토큰 분포** — system / user / assistant / tool_result / retrieval 슬롯별로 압축 전·후 토큰 수를 측정. (예: LongLLMLingua는 검색 결과 chunk만 줄이고 system은 유지.)

6. **subagent 압축의 비용-품질 trade-off** — Anthropic multi-agent research[16]의 +90.2% 정확도와 15x 토큰 사용은, multi-agent가 곧 "압축"이라는 통찰을 줌. counterfactual: 같은 작업을 단일 agent로 수행해 비교.

7. **dreaming / sleep-time의 offline 비용** — Letta[8]의 dreaming은 "context window가 압축될 때" 발생 — background compaction의 trigger를 명시적으로 노출. 우리 시스템은 dream 호출의 시작/종료/비용을 별도 trace로 기록.

8. **검색 단계 압축 (rerank + retrieve)** — Voyage[21], Cohere[22], Anthropic Contextual Retrieval[14]은 모두 LLM에 도달하기 전 후보 개수를 줄임. 우리 lineage는 retrieval → rerank → top-K → LLM까지의 토큰 추적을 권장.

9. **압축 프롬프트의 drift** — "context anxiety"는 모델 버전이 바뀌면 다른 트리거가 필요할 수 있음[17]. 우리 시스템은 압축에 사용된 sub-prompt의 해시/내용을 매 호출 기록해, 모델 버전 업그레이드 시 자동 비교할 수 있게 해야 함.

10. **counterfactual**: 압축 없이 진행 시 vs 압축 O — 품질·비용·지연 비교. 컴팩션 자체를 off할 수 있는 환경을 만들어 (A) vs (B)를 같은 작업·같은 모델로 측정.

---

## cross_axis_links

### 축 02 — context-engineering
- [12] Anthropic "Effective context engineering"이 axis 02의 중심 글. Compaction은 그 글에서 다룬 3-4개 토픽 중 하나. axis 02 노트에서 본 글의 three-techniques taxonomy를 그대로 인용할 것.
- [13] Anthropic "Managing context"는 axis 02의 product-side companion. context editing + memory tool은 axis 02의 "메모리/도구 디자인"과 직접 연결.
- [16] Anthropic "Multi-agent research"의 "subagents facilitate compression" 문장은 axis 02의 "왜 multi-agent인가"라는 질문에 직접 답함.
- [18] Anthropic "Managed Agents"의 session log 패턴은 axis 02의 lineage + counterfactual replay와 강하게 연결 (irreversible compaction 비판).

### 축 07 — memory-architectures
- [4] MemGPT와 [6][7] letta-ai/letta, letta-code는 축 07의 핵심 reference. MemFS, dreaming, doctor는 축 07의 메모리 수명주기에서 "consolidation" 단계.
- [8] Letta docs의 dreaming trigger ("when context window is compacted")는 axis 04와 07의 만남점 — 압축이 메모리 write의 trigger.
- [5] Generative Agents의 memory stream + reflection은 축 07의 memory stream + reflection 자체이자, 축 04의 threshold-triggered compaction 예시.
- [9] mem0는 축 07의 범용 메모리 레이어로 직접 인용.
- [10] Sleep-time compute는 축 07 (memory writes) + 축 04 (compaction) 양쪽.

### 기타
- [14] Anthropic Contextual Retrieval은 축 08 (retrieval)에도 기재; 재인용.
- [21][22] Voyage/Cohere rerank는 축 08과 04 양쪽.
- [11] ADAS는 압축이 아닌 agent search지만, 향후 "compaction 자동 발견"으로 axis 04에 재진입 가능.

---

## 비고

- 2026-08-25 시점 기준 23개 entry. 최소 15개 충족.
- **unverified 항목**: Google Gemini의 first-party long-context/compaction 문서 (Wikipedia만 확보).
- **축 외 scope**: SqueezeLLM(weight quantization) — raw 스냅샷 만들지 않음.
- **Anthropic effective-harnesses-for-long-running-agents** 글: webfetch로 가져오지 못했음 (시간 초과 가능성). 본 축과 강하게 연결되지만(예: 2025-09 컨텐츠), 직접 인용은 [17] "Harness design for long-running apps"(2026-03)으로 대체. **gap 항목**으로 기록.
