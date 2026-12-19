# 16 평가 하위 리스트 (2025-2026 트렌드 및 연구 후보)

> 1차 카테고리 16 평가(Evaluation)의 2차 주제 5개에 대한 2025-2026 트렌드 및 연구 프로젝트 후보.
> 모든 항목은 2025-2026 자료에 기반하며 출처를 인용합니다.

## 16.01 작업 성공 기준 설계 (Success Criteria Design)

### 2025-2026 트렌드
- SWE-bench FAIL_TO_PASS/PASS_TO_PASS(Jimenez et al., ICLR 2024, arXiv:2310.06770): 이슈 해결(FAIL_TO_PASS)과 회귀 부재(PASS_TO_PASS)를 단위 테스트 통과로 동시에 판정하는 이중 테스트 기준. [s1]
- tau-bench DB 상태 기반 판정(Yao et al., arXiv:2406.12045, 2024): 단순 출력 비교가 아닌 외부 상태(데이터베이스) 변화를 성공 기준으로 삼는 다중 턴 대화 에이전트 평가. pass^k 신뢰성 메트릭. [s2]
- SWE-bench Verified 4단계 라벨(OpenAI, 2024): 문제 명세(0-3)와 평가 테스트 타당성(0-3)을 분리해 인간 주석자가 라벨링. 보수적 앙상블로 필터링. [s3]
- SWE-bench Verified + METR 시간 난이도(METR, arXiv:2503.14499): <15분 / 15분-1시간 / 1-4시간 / >4시간 4단계 난이도 측정과 METR 시간 지평 측정. [s4]
- pass^k 신뢰성 메트릭(Yao et al., 2024): k번의 독립 시행 중 k번 모두 성공할 확률로 에이전트 행동 일관성 측정. 단순 성공률이 놓치는 신뢰성 차원. [s2]

### 연구 프로젝트 후보
- **A1. Multi-modal success criteria oracle**: 텍스트·DB·UI·API·파일 시스템 등 다중 modality 성공 기준 통합 oracle. 4-8개월. RATIONALE: cross-modality 성공 기준 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **A2. Domain-specific success criteria library**: 의료·법률·금융 등 도메인별 성공 기준 표준화. 6-10개월. RATIONALE: 도메인별 성공 기준 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s1] Jimenez et al., 2024. SWE-bench. — https://arxiv.org/abs/2310.06770
- [s2] Yao et al., 2024. tau-bench. — https://arxiv.org/abs/2406.12045
- [s3] OpenAI SWE-bench Verified. — https://openai.com/index/introducing-swe-bench-verified/
- [s4] METR (Kwa et al., 2025). — https://arxiv.org/abs/2503.14499

---

## 16.02 정확성·완결성 측정 (Accuracy and Completeness Measurement)

### 2025-2026 트렌드
- HumanEval pass@k(Chen et al., arXiv:2107.03374, 2021): docstring에서 함수 본문 합성, 사전 정의된 단위 테스트로 기능적 정확성 측정. 100개 샘플 중 하나라도 통과하면 성공. [s5]
- MMLU-Pro(Wang et al., arXiv:2406.01574, NeurIPS 2024): 4→10 선택지로 무작위 정답 확률 10%로 감소. 24개 프롬프트 스타일로 모델 점수 변동 측정. [s6]
- RewardBench(Lambert et al., arXiv:2403.04691, 2024): 보상 모델이라는 평가자 자체의 정확성을 별도로 측정하는 메타-평가 체계. RLHF 기반 에이전트 품질 상한 결정. [s7]
- PRM800K(Zhang et al., arXiv:2305.04295, 2024): 단계별 정확성을 측정하는 과정 감독이 결과 감독을 MATH에서 78% 해결로 능가. [s8]
- 데이터 큐레이션 측정 영향(Wang et al., 2024): MMLU-Pro가 trivial/noisy한 질문 제거 시 정확도 분포가 16-33% 하락. 측정 대상 데이터 품질이 능력 측정 좌우. [s6]

### 연구 프로젝트 후보
- **B1. Cross-domain accuracy benchmark**: 8개 도메인 × 5개 모델 × 다중 LLM-judge 비교 표준. 4-8개월. RATIONALE: cross-domain 정확성 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **B2. Process supervision metric oracle**: PRM800K 같은 과정 감독을 harness-agnostic하게 측정. 4-6개월. RATIONALE: process supervision 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s5] Chen et al., 2021. HumanEval. — https://arxiv.org/abs/2107.03374
- [s6] Wang et al., 2024. MMLU-Pro. — https://arxiv.org/abs/2406.01574
- [s7] Lambert et al., 2024. RewardBench. — https://arxiv.org/abs/2403.04691
- [s8] Zhang et al., 2024. PRM800K. — https://arxiv.org/abs/2305.04295

---

## 16.03 효율성과 정확성의 동시 평가 (Joint Efficiency-Accuracy Evaluation)

### 2025-2026 트렌드
- Snell compute-optimal 스케일링(Snell et al., ICML 2024, arXiv:2408.03314): 프롬프트 난이도에 따라 추론 컴퓨트 적응적 할당. best-of-N 대비 4× 효율, 14× 작은 모델이 14× 큰 모델 능가. Pareto frontier 정량화. [s9]
- HELM 7메트릭(Liang et al., arXiv:2111.13824, ICML 2023): 정확성·보정·강건성·공정성·편향·독성·효율성 × 16 시나리오 × 30 모델. 효율성을 정확성과 동등한 메트릭으로 격상. [s10]
- FLOPs-matched 비교 표준화: 사전 학습 비용과 추론 비용을 명시적으로 매칭해 자원 제약 하 에이전트 운영 가능성 평가. [s9]
- 다차원 트레이드오프 시각화: 정확성 × 효율성 점 분포, 시나리오별 메트릭 트레이드오프, 모델 간 비교의 다차원 시각화 도입. [s10]
- METR 시간 지평 자원-능력(METR, arXiv:2503.14499, 2025): 작업 완료에 필요한 인간 시간을 자원(컴퓨트) 기준으로 능력 측정. [s4]

### 연구 프로젝트 후보
- **C1. Pareto frontier oracle**: 정확성 × 효율성 × 비용 × latency 4축 Pareto frontier 표준화. 4-8개월. RATIONALE: cross-domain Pareto frontier 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **C2. Cross-harness efficiency-accuracy comparison**: harness 간 효율성·정확성 비교 표준. 4-6개월. RATIONALE: cross-harness 비교 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s9] Snell et al., 2024. Test-Time Compute Scaling. — https://arxiv.org/abs/2408.03314
- [s10] Liang et al., 2023. HELM. — https://arxiv.org/abs/2111.13824

---

## 16.04 장기 작업 벤치마크 (Long-horizon Task Benchmarks)

### 2025-2026 트렌드
- GAIA 다단계 다중 모달리티(Mialon et al., arXiv:2311.12983, ICLR 2024): 추론 + 웹 브라우징 + 도구 사용 결합. 인간 92% vs GPT-4 15% 격차. [s11]
- WebArena 현실적 웹사이트(Zhou et al., arXiv:2307.13854, ICLR 2024): 전자 상거래/소셜 포럼/협업 SW/콘텐츠 관리 4개 도메인. GPT-4 14.41% vs 인간 78.24%. [s12]
- METR 50%-time horizon(METR, arXiv:2503.14499, 2025): 작업 인간 완료 시간으로 정규화. 2019년 이후 약 7개월마다 두 배씩 증가. 시간 축 능력 진적 측정. [s4]
- RE-Bench/HCAST 작업 풀(METR, 2025): 자동 평가 가능한 명확한 성공 기준을 가진 METR의 표준 작업 풀. [s4]
- 도메인별 시간 지평 불균등성(METR, 2025): SWE/ML/보안에서 7개월 두 배 추세 일반화. 절대 값은 도메인마다 다름. AI 능력의 jagged 특성. [s4]

### 연구 프로젝트 후보
- **D1. Long-horizon cross-domain benchmark**: SWE·ML·보안·UI·API 도메인별 long-horizon 작업 표준화. 6-10개월. RATIONALE: cross-domain long-horizon 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.
- **D2. Time horizon normalization standard**: 작업 시간을 정규화하는 cross-domain 표준. 4-6개월. RATIONALE: cross-domain 시간 정규화 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s11] Mialon et al., 2024. GAIA (ICLR 2024). — https://arxiv.org/abs/2311.12983
- [s12] Zhou et al., 2024. WebArena (ICLR 2024). — https://arxiv.org/abs/2307.13854

---

## 16.05 실제 사용자 작업 평가 (Real User Task Evaluation)

### 2025-2026 트렌드
- Arena AI 인간 선호 Elo(Chiang et al., LMSYS, 2024-2026): 사용자가 두 모델 응답 비교 비교. 700M+ 대화, 82M+ 투표 데이터셋 공개. 가장 큰 규모의 실제 사용자 평가. [s13]
- WildBench 자동-인간 상관 0.98(Lin et al., arXiv:2306.09882, NeurIPS 2024): 100만+ 인간-챗봇 대화에서 1,024개 작업 추출. 자동 메트릭이 인간 평가와 0.98 상관 달성. [s14]
- AgentArena 다중 카테고리 리더보드(LMSYS, 2025-2026): 텍스트/코드/이미지/비전/비디오/검색/문서/에이전트 영역별 별도 측정. 단순 응답 아닌 실제 결과로 평가. [s13]
- AutoEval + 인간 투표 결합(LMSYS, 2025-2026): 인간 투표 누적되는 동안 즉시 보정된 자동 평가 점수 제공. 신선도 + 신뢰성 동시 확보. [s13]
- Agent Leaderboard 비용 통합(LMSYS, 2025-2026): 작업 종류와 비용을 함께 표시. 실제 사용자 의사결정에 필요한 정보. [s13]
- Anthropic RSP 능력 등급화(Anthropic, 2026): ASL-1 ~ ASL-5+ 명확한 능력 등급과 각 등급별 필수 평가 항목. 평가는 개발 과정의 게이트 role. [s15]
- WildBench 길이 편향 처리(Lin et al., NeurIPS 2024): 승자 응답이 K자 이상 길면 "slightly better/worse"를 "tie"로 변환. 자동 메트릭의 흔한 함정 인식. [s14]
- 사실성 조정 leaderboard(LMSYS, 2025-2026): 인간 선호도와 사실적 정확성을 동시에 고려한 랭킹. 환각 문제 자동 대응. [s13]

### 연구 프로젝트 후보
- **E1. Cross-harness real-user evaluation oracle**: LMArena·WildBench의 harness 간 비교 표준. 4-8개월. RATIONALE: cross-harness 인간 선호 비교 표준 부재. OSS_EXISTS: partial (LMArena 자체) / COMMERCIAL_ONLY: no.
- **E2. Cost-aware user preference oracle**: 비용·정확성·환각을 통합한 user preference oracle. 6-10개월. RATIONALE: 통합 user preference 표준 부재. OSS_EXISTS: no / COMMERCIAL_ONLY: no.

### 인용
- [s13] LMSYS Chatbot Arena. — https://lmarena.ai/
- [s14] Lin et al., 2024. WildBench (NeurIPS 2024). — https://arxiv.org/abs/2306.09882
- [s15] Anthropic Responsible Scaling Policy. — https://www.anthropic.com/news/anthropics-responsible-scaling-policy

---

## 카테고리 전체 출처 인덱스
- [s1] Jimenez et al., 2024. SWE-bench. — https://arxiv.org/abs/2310.06770
- [s2] Yao et al., 2024. tau-bench. — https://arxiv.org/abs/2406.12045
- [s3] OpenAI SWE-bench Verified. — https://openai.com/index/introducing-swe-bench-verified/
- [s4] METR (Kwa et al., 2025). — https://arxiv.org/abs/2503.14499
- [s5] Chen et al., 2021. HumanEval. — https://arxiv.org/abs/2107.03374
- [s6] Wang et al., 2024. MMLU-Pro. — https://arxiv.org/abs/2406.01574
- [s7] Lambert et al., 2024. RewardBench. — https://arxiv.org/abs/2403.04691
- [s8] Zhang et al., 2024. PRM800K. — https://arxiv.org/abs/2305.04295
- [s9] Snell et al., 2024. Test-Time Compute Scaling. — https://arxiv.org/abs/2408.03314
- [s10] Liang et al., 2023. HELM. — https://arxiv.org/abs/2111.13824
- [s11] Mialon et al., 2024. GAIA. — https://arxiv.org/abs/2311.12983
- [s12] Zhou et al., 2024. WebArena. — https://arxiv.org/abs/2307.13854
- [s13] LMSYS Chatbot Arena. — https://lmarena.ai/
- [s14] Lin et al., 2024. WildBench. — https://arxiv.org/abs/2306.09882
- [s15] Anthropic Responsible Scaling Policy. — https://www.anthropic.com/news/anthropics-responsible-scaling-policy