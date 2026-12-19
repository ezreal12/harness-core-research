# 15 관측 하위 리스트 (2025-2026 트렌드 및 연구 후보)

> 1차 카테고리 15 관측(Observability)의 2차 주제 4개에 대한 2025-2026 트렌드 및 연구 프로젝트 후보.
> 모든 항목은 2025-2026 자료에 기반하며 출처를 인용합니다.

## 15.01 전체 실행 흐름 추적 (End-to-End Execution Tracing)

### 2025-2026 트렌드
- LangSmith run/trace/thread/trajectory(LangChain, 2024-2026): 다중 턴 에이전트 흐름을 가장 표준화된 형태로 분해. 자동 계측 + @traceable + trace 컨텍스트 매니저 + RunTree API. [s1]
- OpenTelemetry GenAI Semantic Conventions(2025-2026): inference/embeddings/retrievals/memory/execute_tool span의 표준 attribute (gen_ai.*). vendor/framework 중립 trace 표준. [s2]
- Arize Phoenix OSS 트레이싱(2024-2026): OTLP 위에 LlamaIndex/LangChain/DSPy/OpenAI/Bedrock/Anthropic 자동 계측을 얹은 OSS 트레이싱 백엔드. [s3]
- Helicone Session 헤더(2024-2026): Helicone-Session-Id/Path/Name 헤더로 gateway/proxy 방식 자동 묶음. lightweight 트레이싱. [s4]
- OTel AI Agent Observability 표준화(2025-2026): OpenTelemetry GenAI SIG의 "에이전트 application"·"에이전트 framework" 두 축 semantic convention 발전. [s2]

### 연구 프로젝트 후보
- **A1. Cross-harness trace envelope 표준화**: LangSmith·Phoenix·Helicone 셋의 같은 trajectory trace가 cross-harness 일치하는지 측정하는 표준. 4-8개월. RATIONALE: harness 간 trace 일치성 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **A2. OTel-native agent trace compatibility layer**: 모든 agent framework가 OTel GenAI semantic conventions를 따르도록 강제하는 compatibility layer. 4-6개월. RATIONALE: OTel 호환성 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s1] LangSmith tracing docs. — https://docs.smith.langchain.com/
- [s2] OpenTelemetry GenAI Semantic Conventions. — https://opentelemetry.io/docs/specs/semconv/gen-ai/
- [s3] Arize Phoenix. — https://docs.arize.com/phoenix
- [s4] Helicone docs. — https://docs.helicone.ai/

---

## 15.02 병목과 낭비 탐지 (Bottleneck and Waste Detection)

### 2025-2026 트렌드
- Helicone Sessions(2024-2026): 다중 단계 워크플로의 단계별 요청-응답 묶음, 비정상 노드 식별, cascade error 추적. Sessions 탭·Playground 디버깅 루프. [s4]
- LangSmith 대다 (2024-2026): trace/llm/tool 단위 latency·error rate·token·cost 메트릭. Error rate over time, Average latency by model, Token usage over time, Most expensive models 등 차트. [s1]
- Arize Phoenix 메트릭 대다 (2024-2026): latency p-percentile, top 모델별 cost/token, prompt/completion token 분해(cache_read/cache_write/audio/reasoning). [s3]
- Phoenix Cost Tracking(2024-2026): token 단위에서 cache_read/cache_write/reasoning/audio까지 분리해 비용 계산. trace/span/session/experiment/project 레벨 roll-up. [s3]
- Helicone Session Replay(2024-2026): 동일 입력을 prompt/model 변경만 바꿔 재생해 비용·정확도·응답 시간 정량 비교. prompt versioning 카르테시안 곱으로 다중 조합 자동 재생. [s4]

### 연구 프로젝트 후보
- **B1. Cross-harness bottleneck detection oracle**: LangSmith·Phoenix·Helicone의 동일 trajectory bottleneck detection 비교. 4-6개월. RATIONALE: harness 간 bottleneck detection 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B2. Waste pattern catalog**: 토큰·latency·cost 낭비 패턴을 자동 catalog로 분류. 4-6개월. RATIONALE: 낭비 패턴 catalog 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용

---

## 15.03 정확도 저하 원인 분석 (Accuracy Degradation Root Cause Analysis)

### 2025-2026 트렌드
- LangSmith 멀티턴 온라인 평가자(2024-2026): thread 단위로 idle time 경과 후 LLM-as-a-judge로 Semantic Intent/Outcome/Trajectory 자동 채점. long-context 모델 권장. [s1]
- LangSmith run-level LLM-as-judge(2024-2026): 모든 production trace 점수 또는 sampling/filter로 부분 점수. 자동 alert/webhook으로 회귀 감지 신호. [s1]
- LangSmith Annotation Queue(2024-2026): 단일 run/thread 단위 rubric feedback, pairwise A/B 비교 큐. 모델/프롬프트 회귀 빠르게 탐지. ground-truth dataset 누적. [s1]
- Arize Phoenix 평가(2024-2026): deterministic code-based + LLM-as-judge evaluator 결합. production trace·experiment·dataset에 정확도 측정. [s3]
- Arize AX Experiment API(2024-2026): dataset과 task/evaluator로 실험 정의, dry_run/sampling으로 빠른 회귀 테스트. CI/CD regression gate으로 자동화. [s3]

### 연구 프로젝트 후보
- **C1. Cross-harness accuracy regression detector**: harness 간 accuracy regression detection 일치율 측정. 4-6개월. RATIONALE: cross-harness 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **C2. Root cause envelope**: accuracy 저하의 root cause 결정 provenance를 envelope에 부착. 4-8개월. RATIONALE: root cause provenance 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용

---

## 15.04 재현 가능한 실행 기록 (Reproducible Execution Records)

### 2025-2026 트렌드
- OTel Semantic Convention span naming(2025-2026): span name을 {verb} {object} 형식으로 low-cardinality. 고유 ID는 attribute로 분리. 환경·시점 무관에 동일 trace 구조 기록. [s2]
- LangSmith trace 메타데이터(2024-2026): run_type="llm", ls_provider, ls_model_name, usage_metadata(input/output/total + cache_read/creation/audio/reasoning). 동일 메타데이터 스키마로 재생 가능 trace 보장. [s1]
- LangSmith Thread + UUID v7(2024-2026): session_id/thread_id 메타데이터로 모든 run 묶음. UUID v7 헬퍼로 식별자 충돌 방지. Messages/Turns/Details 3-view 재생. [s1]
- Helicone Session 메타데이터(2024-2026): UUID 기반 session_id, /parent/child/grandchild 형식 계층적 session_path, 작업 단위 session_name. 다중 LLM·vector DB·tool 호출 동일 그룹 재생. [s4]
- Arize Phoenix Session 태깅(2024-2026): span에 일관된 session_id 태깅만으로 동일 대화 단일 스레드 복원. 검색·token·latency 집계 가능한 chatbot UI turn 단위 재생. [s3]

### 연구 프로젝트 후보
- **D1. Cross-harness reproducibility benchmark**: harness 간 같은 trajectory replay 일치율 측정. 4-6개월. RATIONALE: cross-harness reproducibility 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D2. Replay provenance envelope**: replay 결정 provenance를 envelope에 부착. 4-6개월. RATIONALE: replay provenance 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용

---

## 카테고리 전체 출처 인덱스
- [s1] LangSmith tracing docs. — https://docs.smith.langchain.com/
- [s2] OpenTelemetry GenAI Semantic Conventions. — https://opentelemetry.io/docs/specs/semconv/gen-ai/
- [s3] Arize Phoenix. — https://docs.arize.com/phoenix
- [s4] Helicone docs. — https://docs.helicone.ai/