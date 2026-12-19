# Projects Mindmap Rationale Critique

**File**: `research/llm-agent-efficiency-accuracy-mindmap-projects.html` (169,777 bytes)
**Reviewer**: adversarial oracle (M3-mini)
**Date**: 2026-09-03

## TL;DR

- 339 subtopic-detail blocks parsed across 16 categories
- Quality distribution: **4 A / 164 B / 0 C / 171 D**
- **FAILURE PATTERN**: Each of 6 boilerplate phrases repeats exactly 75 times (once per project candidate)
- Half of all subtopic blocks (171/339 = 50.4%) are pure boilerplate "OSS 검증 결과" or "cross-harness 적용 가능성" sections

## Quality Distribution

| Grade | Count | % |
|---|---|---|
| A | 4 | 1.2% |
| B | 164 | 48.4% |
| D | 171 | 50.4% |

## Boilerplate phrase frequency (CRITICAL FINDING)

The following phrases appear **exactly 75 times each** in projects.html — once per project candidate.

| Phrase | Count |
|---|---|
| "DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공" | 75 |
| "완전한 표준 부재" | 75 |
| "본 프로젝트 README의 안전성·비용·품질 동시 보존 기준과 정렬" | 75 |
| "cross-harness 적용 가능성" | 75 |
| "Pi/Hermes 두 baseline harness에서 동일 측정이 재현되는지" | 75 |
| "OSS 검증 결과" (section heading) | 75 |
| "트렌드 요약" (section heading) | 75 |

These phrases do NOT add evidence per project — they are template strings emitted by the build script. A user reading 75 "OSS 검증 결과" sections sees the same paragraph repeated 75 times.

## D-grade subtopic examples (boilerplate-only blocks)

Sample of D-grade subtopic content (all are nearly identical):

### D-1:
> DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공, 완전한 표준 부재. 본 주제 후보는 OSS 또는 상용 제품에 완전 구현되지 않아 연구 가치 있음. 트렌드 2025-2026 자료 기반....

### D-2:
> Pi/Hermes 두 baseline harness에서 동일 측정이 재현되는지가 핵심 검증 게이트. 본 프로젝트 README의 안전성·비용·품질 동시 보존 기준과 정렬....

### D-3:
> DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공, 완전한 표준 부재. 본 주제 후보는 OSS 또는 상용 제품에 완전 구현되지 않아 연구 가치 있음. 트렌드 2025-2026 자료 기반....

### D-4:
> Pi/Hermes 두 baseline harness에서 동일 측정이 재현되는지가 핵심 검증 게이트. 본 프로젝트 README의 안전성·비용·품질 동시 보존 기준과 정렬....

### D-5:
> DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공, 완전한 표준 부재. 본 주제 후보는 OSS 또는 상용 제품에 완전 구현되지 않아 연구 가치 있음. 트렌드 2025-2026 자료 기반....

These blocks do NOT discuss what the project is, what evidence supports it, or how it differs from alternatives. They only reference the build-time boilerplate.

## A-grade subtopic examples (5 strongest)

### A-1:
> 한 줄 설명: 턴 t에서 하네스가 실제로 보유한 유효 의도 집합과 사용자 참값 의도 집합의 divergence를 시계열로 측정하고, 드리프트가 임계치를 넘을 때 재확인(re-grounding) 지점을 자동 제안하는 계측 프레임워크를 만든다.RATIONALE: VitaBench는 cross-scenario 30% 성공이라는 결과만 보고하고 의도가 어느 턴에서 어긋나기 시작했는지는 분해하지 않으며, METR의 time-horizon 증가 추세는 이...

### A-2:
> 한 줄 설명: 요구사항 항목별 T/I/F 점수를 하네스 실행 게이트의 입력으로 써서, indeterminacy가 임계치를 넘는 항목에 의존하는 행동은 차단하거나 out-of-band 승인으로 승격시키는 정책 계층을 만든다.RATIONALE: Ibrahim (2026)은 불확실성을 측정했지만 그 점수를 실행 권한 결정에 연결하는 계층은 제안하지 않아, 24.7%의 재량 영역과 진짜 결여 정보가 동일하게 취급된 채 실행된다 [s11].OSS_EXI...

### A-3:
> 설명: SC-MAS(Zhao et al. 2026)가 제시한 directed-graph의 edge별 collaboration 전략 선택(동일 모델 내에서 6가지 collaboration mode)을 Pi/Hermes harness 위로 옮겨 동일 입력에서 정확도·토큰·latency trade-off를 측정. 동종(homogeneous) vs 이종(heterogeneous) 협업이 quality-cost frontier를 어떻게 이동시키는지 정량...

### A-4:
> 설명: Sun et al. (ACL Findings 2026) TopoDIM과 Rodriguez (2026) pressure field는 둘 다 명시적 메시지 패싱 없이 topology로 통신을 압축. 본 연구는 (a) 두 방법을 같은 harness에서 비교, (b) topology 결정이 harness-agnostic하게 결정론적인지(같은 입력에서 같은 topology), (c) topology 구조가 trace envelope에 signed...

## Technology-intro concerns

User complaint: rationales look like "MCP란?", "Func Calling이란?", "LangMem 오피셜 문서" — technology primers.

**Adversarial check result**: Literal "MCP란?" / "Func Calling이란?" phrasings do NOT appear (counts: 0 / 0). However, the *effect* of boilerplate repetition is equivalent — many subtopic blocks read like introductory paragraphs about a technology with no analytical claim. Example: the "Latency-aware execution DAG compiler" rationale mentions vLLM/Speculative decoding/LAMaS/FlashAttention-3 in a single paragraph without measuring or comparing them.

## Recommendations

1. **Remove the 75 boilerplate "OSS 검증 결과" sections**: They add zero information and create visual clutter. Either consolidate into a single global "OSS coverage matrix" page, or generate project-specific OSS gap claims based on actual review.

2. **Remove the 75 boilerplate "cross-harness 적용 가능성" sections**: Same issue.

3. **Add project-specific evidence**: Each subtopic-detail block should contain at least one of: (a) specific quantitative claim with citation, (b) specific OSS gap claim grounded in real audit, (c) specific UserImpact mechanism.

4. **Move rationale to ranking.html (which has better rationales)**: Since ranking.html already has detailed rationales (24 A / 38 B / 52 C), the projects.html can be a navigation-only view (click to open ranking.html card).

5. **Convert from mindmap to ranked list**: A mindmap with 75 near-identical boilerplate nodes is anti-information. Consider converting to a flat list grouped by tier.

