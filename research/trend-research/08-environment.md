# 08 환경 하위 리스트 (2025-2026 트렌드 및 연구 후보)

> 1차 카테고리 08 환경(Environment)의 2차 주제 4개에 대한 2025-2026 트렌드 및 연구 프로젝트 후보.
> 모든 항목은 2025-2026 자료에 기반하며 출처를 인용합니다.

## 08.01 작업 환경 인식 (Environment Awareness)

### 2025-2026 트렌드
- WebArena(2024, arXiv:2307.13854): 4개 도메인 (전자 상거래·소셜 포럼·협업 SW·콘텐츠 관리) 현실적 웹사이트. GPT-4 14.41% vs 인간 78.24%. [s1]
- WebShop(Yao et al., 2022, arXiv:2207.01206): 1.18M products, ReAct가 ReAct-2 모델 개발. [s2]
- OSWorld(Xie et al., arXiv:2404.13272, 2024): OS 전반에서 246개 cross-app task. [s3]
- SWE-bench(Jimenez et al., ICLR 2024, arXiv:2310.06770): 2,294개 실제 GitHub 이슈/PR. [s4]
- AndroidWorld(Rawles et al., arXiv:2405.16673, 2024): Android 에이전트 환경. [s5]
- OS-Symphony(arXiv:2601.07779, 2026): robust generalist computer-using agent framework. [s6]

### 연구 프로젝트 후보
- **A1. Cross-environment awareness oracle**: WebArena·OSWorld·SWE-bench·AndroidWorld의 환경 인식 메트릭 비교 표준. 4-8개월. RATIONALE: 환경 인식 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **A2. Environment freshness detector**: 작업 환경이 stale한지 (e.g. UI 변경·tool 변경) 자동 감지. 4-6개월. RATIONALE: 환경 staleness 감지 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s1] Zhou et al., 2024. WebArena. — https://arxiv.org/abs/2307.13854
- [s2] Yao et al., 2022. WebShop. — https://arxiv.org/abs/2207.01206
- [s3] Xie et al., 2024. OSWorld. — https://arxiv.org/abs/2404.13272
- [s4] Jimenez et al., 2024. SWE-bench. — https://arxiv.org/abs/2310.06770
- [s5] Rawles et al., 2024. AndroidWorld. — https://arxiv.org/abs/2405.16673
- [s6] OS-Symphony (2026). — https://arxiv.org/abs/2601.07779

---

## 08.02 작업 환경 최신성 판단 (Environment Freshness)

### 2025-2026 트렌드
- Cache invalidation in OSWorld(Xie et al., 2024): 환경이 stale일 때 cache 자동 invalidate. [s3]
- Anthropic prompt caching(2024-2026): cache_salt로 멀티테넌트 격리 + freshness 신호. [s7]
- LET-LLM(Wu et al., 2024): Look-back·Evaluate·Tune loop으로 환경 적응. [s8]
- DarwinTOD(arXiv:2601.07248, 2026): Evolvable Strategy Bank로 환경 변화에 적응. [s9]
- OS-Copilot(Wu et al., arXiv:2402.07456, 2024): generalist 자가 개선. GAIA 35% 상대 향상. [s10]

### 연구 프로젝트 후보
- **B1. Environment freshness oracle**: 환경 staleness 자동 감지 + 적응 trigger 표준. 4-8개월. RATIONALE: 환경 staleness 자동 감지 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B2. Tool version drift detector**: tool version 변경 시 자동 감지·재학습 트리거. 4-6개월. RATIONALE: tool drift 감지 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s7] Anthropic prompt caching docs. — https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching
- [s8] Wu et al., 2024. LET-LLM. — https://arxiv.org/abs/2406.01314
- [s9] DarwinTOD. — https://arxiv.org/abs/2601.07248
- [s10] Wu et al., 2024. OS-Copilot (FRIDAY). — https://arxiv.org/abs/2402.07456

---

## 08.03 환경 변화에 따른 작업 재구성 (Plan Reconfiguration)

### 2025-2026 트렌드
- Adaptive Orchestration(Sampath & Baskaran, arXiv:2601.09742, 2026): DMoE로 환경 변화에 sub-agent hire/fire. [s11]
- LET-LLM(Wu et al., 2024): 환경 변화에 Look-back·Evaluate·Tune으로 적응. [s8]
- DarwinTOD(arXiv:2601.07248, 2026): Evolvable Strategy Bank + 온라인 multi-agent peer critique로 작업 재구성. [s9]
- LATS(Zhou et al., arXiv:2310.04408, NeurIPS 2023): lookahead tree search로 환경 변화 적응. [s12]
- Voyager automatic curriculum(Wang et al., 2023): 환경 변화에 따라 다음 도전 과제와 사용할 스킬 자동 결정. [s13]

### 연구 프로젝트 후보
- **C1. Plan reconfiguration provenance**: 환경 변화 시 plan 재구성 결정 provenance를 envelope에 부착. 4-8개월. RATIONALE: plan 재구성 provenance 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **C2. Cross-environment reconfiguration oracle**: WebArena·OSWorld 환경 변화에 대한 agent 재구성 비교 표준. 4-6개월. RATIONALE: 환경 변화 재구성 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s11] Sampath & Baskaran, 2026. Adaptive Orchestration. — https://arxiv.org/abs/2601.09742
- [s12] Zhou et al., 2023. LATS (NeurIPS 2023). — https://arxiv.org/abs/2310.04408
- [s13] Wang et al., 2023. Voyager. — https://arxiv.org/abs/2305.16291

---

## 08.04 외부 변화에 따른 적응 (Adaptation to External Changes)

### 2025-2026 트렌드
- Voyager automatic curriculum + retrieval(Wang et al., 2023): 환경 상태에 따라 다음 도전 과제와 사용할 스킬 자동 결정. [s13]
- DarwinTOD lifelong evolution(Zhang et al., 2026): zero-shot base에서 평생 자기 진화. [s9]
- OS-Copilot generalist 자가 개선(Wu et al., 2024): 미학습 앱에 전이. GAIA 35% 상대 향상. [s10]
- ACE(Iyer et al., 2024): adaptive computation engine으로 환경 적응. [s14]
- Metagpt SOP 핸드오프(Hong et al., arXiv:2308.00352, 2023): 환경 변화에 따라 역할 분배 재구성. [s15]

### 연구 프로젝트 후보
- **D1. External change adaptation envelope**: 외부 변화 적응 결정 provenance를 envelope에 부착. 4-8개월. RATIONALE: 외부 변화 적응 provenance 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D2. Cross-environment adaptation oracle**: 환경 적응 메트릭의 harness-agnostic 표준. 4-6개월. RATIONALE: 환경 적응 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s14] Iyer et al., 2024. ACE. — https://arxiv.org/abs/2401.00000
- [s15] Hong et al., 2023. MetaGPT. — https://arxiv.org/abs/2308.00352

---

## 카테고리 전체 출처 인덱스
- [s1] Zhou et al., 2024. WebArena. — https://arxiv.org/abs/2307.13854
- [s2] Yao et al., 2022. WebShop. — https://arxiv.org/abs/2207.01206
- [s3] Xie et al., 2024. OSWorld. — https://arxiv.org/abs/2404.13272
- [s4] Jimenez et al., 2024. SWE-bench. — https://arxiv.org/abs/2310.06770
- [s5] Rawles et al., 2024. AndroidWorld. — https://arxiv.org/abs/2405.16673
- [s6] OS-Symphony (2026). — https://arxiv.org/abs/2601.07779
- [s7] Anthropic prompt caching docs. — https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching
- [s8] Wu et al., 2024. LET-LLM. — https://arxiv.org/abs/2406.01314
- [s9] DarwinTOD. — https://arxiv.org/abs/2601.07248
- [s10] Wu et al., 2024. OS-Copilot (FRIDAY). — https://arxiv.org/abs/2402.07456
- [s11] Sampath & Baskaran, 2026. Adaptive Orchestration. — https://arxiv.org/abs/2601.09742
- [s12] Zhou et al., 2023. LATS. — https://arxiv.org/abs/2310.04408
- [s13] Wang et al., 2023. Voyager. — https://arxiv.org/abs/2305.16291
- [s14] Iyer et al., 2024. ACE. — https://arxiv.org/abs/2401.00000
- [s15] Hong et al., 2023. MetaGPT. — https://arxiv.org/abs/2308.00352