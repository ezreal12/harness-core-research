# 검증 요약 (2026-08-24 flow-optimization 통합)

## 1. 전체 통계

- **총 src 파일 수**: 129개 (10개 축에서 수집)
- **축별 분포**: 01=12, 02=11, 03=12, 04=13, 05=12, 06=11, 07=10, 08=12, 09=12, 12=12, 13=12
- **신뢰도 분포**: primary 109 / secondary 17 / community 3 / unverified 0
- **LANDSCAPE_AND_SOURCES.md 등재 항목과의 중복**: 10개 (yes), 119개 신규 추가 (no)

## 2. 중복 식별 (총 2건)

두 건 모두 cross-axis 중복으로, 동일 원본을 두 축에서 각각의 관점으로 재해석한 의도적 cross-reference에 가깝다. 본문 발췌는 중복되지만 활용 측면이 다르므로 양쪽 유지가 합리적이다.

| A | B | 사유 | 권고 |
|---|---|---|---|
| 02/src-002-anthropic-context-engineering | 12/src-002-anthropic-effective-context-engineering | 동일 URL `https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents`, 동일 본문 | 12축은 02축을 단일 진실 출처로 인용하고 본문 재발췌는 02/src-002에 위임 |
| 03/src-005-memoharness-dimensions | 06/src-002-memoharness-paper | 동일 arXiv ID 2607.14159 (MemoHarness), 동일 저자 | 06은 memory 차원의 harness 책임 흡수 사례로, 03은 harness 6개 editable dimension 후보 풀로 활용 — 양쪽 유지 |

## 3. URL 실패 (3건)

severity가 다른 세 건이며, 본문 확보 가능 여부에 따라 분류했다.

| 파일 | URL | 사유 | 영향 |
|---|---|---|---|
| 09/src-009-protectai-pii-tracing | protectai.com/blog/... | WebFetch 404 응답 — 본문 직접 발췌 실패, secondary로 강등 | access_notes에 사실 기록. archive.org snapshot 또는 다른 Protect AI 공개 자료로 보완 권장 |
| 02/src-005-openai-reasoning-effort | platform.openai.com/docs/api-reference/chat | reference 페이지 403 — developers.openai.com reasoning 가이드로 우회 발췌 성공 | canonical_url에 우회 URL 표기됨, 본문은 정상 |
| 03/src-008-advbench | arxiv.org/abs/2307.15043 | 첫 시도 404, 두 번째 시도 정상 추출 | 재시도로 해결됨 |

## 4. 신뢰도 재평가 요약

- **primary (공식/논문, 109건, 84%)**: Anthropic·OpenAI·AWS·Google 공식 문서, arXiv 프리프린트, OSS README, AISI·OpenTelemetry 공식 사양. 1차 인용 가치 충분.
- **secondary (블로그/vendor 비교, 17건)**: Winder.AI harness 비교, Mem0/Cognee/Patronus vendor 블로그, Redis·EvalEval 운영 분석, Spheron·Modular·dev.to·llm-d 운영 글. 자체 평가치 인용 시 동일 자료 1차 사양으로 cross-check 필요.
- **community (포럼/discussion, 3건)**: Arthur AI 비교 글(04/src-007), LangGraph issue #3115(08/src-006), AutoGen GitHub discussion #7144(08/src-012). 하네스 edge case·실패 모드 기록 가치는 높지만 정책 결정의 1차 근거로는 부족.

## 5. coverage_gaps (축 커버리지)

- **축 10**: 0개로 전체 미커버 — 추가 권장. 후보 주제: agent 평가 메트릭, prompt 최적화, agent 보안 등.
- **축 11**: 0개로 전체 미커버 — 추가 권장. 후보 주제: 1차 자료로 신설할 가치가 있는지 별도 결정 필요.
- **축 07**: 10개로 threshold(8) 충족하지만 MCP/A2A 표준의 spec revision 변동 주기가 빨라 2026년 이후 revision을 별도 src로 추가 수집 권장 (예: MCP 2026-07-28 revision의 sampling deprecation이 후속 자료에 반영됐는지).
- 그 외 축은 모두 10개 초과로 양호.

## 6. LANDSCAPE_AND_SOURCES.md 등재 항목 재확인

다음 10개 src는 LANDSCAPE已有的 항목의 재발췌 또는 보강이다. 별도 정당화 없이 그대로 활용 가능:

- 01/src-005 (Microsoft Orchard), 02/src-006 (AWS Bedrock AgentCore Harness), 03/src-001 (ACON), 03/src-002 (Harness-Bench), 03/src-003 (CHILL-Harness), 03/src-004 (HarnessFix), 03/src-005 (MemoHarness), 06/src-002 (MemoHarness 재발췌), 07/src-010 (AgentCore Observability), 08/src-011 (MS Agent Framework Harness)

## 7. 결론

전체 129개 파일은 프론트매터·URL·reliability 메타가 일관되게 작성됐고, URL 실패는 3건 모두 access_notes에 사실 기록됐다. cross-axis 중복 2건은 의도된 cross-reference로 판단되며, 축 10·11의 미커버만 후속 작업의 갭으로 남아 있다. 본 manifest는 통합 atlas 단계로 넘기기 직전의 정상 상태를 나타낸다.

VERIFIED: 129
DUPLICATES: 2
GAPS: 10, 11
