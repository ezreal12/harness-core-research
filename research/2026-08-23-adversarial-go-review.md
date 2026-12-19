# 다섯 하네스 연구 프로젝트 적대적 Go/No-Go 검증

- 검증일: 2026-08-23 (Asia/Seoul)
- 검증 방식: 기존 결론을 옹호하지 않는 독립 적대적 검증 에이전트가 저장소 문서, Pi/Hermes 기준선, 최신 공식 문서·표준·논문을 교차검토
- 구분: `연구용 MVP 착수`와 `제품화·대규모 투자`를 별도로 판정

## 최종 결론

현재 자료는 다섯 프로젝트를 동시에 `Go`하기에 부족하다.

- 조사 가설을 세우기에는 충분하다.
- `FlowProbe` 기반의 제한된 측정 스프린트를 시작하기에는 충분하다.
- 다섯 개의 독립 참조 구현을 모두 만들기에는 부족하다.
- 제품화·대규모 투자 근거는 부족하다.

루트에는 연구 문서만 있고 공통 구현, 공개 corpus, baseline 실행 결과가 없다. 기존 결정은 좁은 `content-value redaction + signed envelope + customer-controlled KMS + cross-harness adapter`만 조건부 Go였는데, 최근 브리핑은 다섯 프로젝트 모두 구현한다고 확장되어 서로 충돌한다.

근거 문서:

- [PROJECT_STRATEGY.md](../PROJECT_STRATEGY.md)
- [기존 Go/No-Go 결정](./go-no-go-decision-v2.md)
- [마지막 브리핑](./2026-08-23-last-briefing.md)

## 점수표

0은 근거 없음, 5는 로컬 재현·복수 하네스·외부 사용자 검증까지 완료를 뜻한다.

| 프로젝트 | 문제 실재성 | 신규성 | MVP 가능성 | 평가 준비도 | 사용자 검증 | 최신성·재현성 | 연구 MVP | 제품 투자 |
|---|---:|---:|---:|---:|---:|---:|---|---|
| Harness Flow Lab | 4 | 2 | 4 | 2 | 0 | 3 | **조건부 Go** | **No-Go** |
| Harness Security Lab | 5 | 1 | 2 | 1 | 0 | 3 | **현재 범위 No-Go** | **No-Go** |
| Effect Ledger | 4 | 1 | 3 | 3 | 0 | 2 | **보류·재현 연구만** | **No-Go** |
| Memory Ledger | 4 | 1 | 4 | 3 | 0 | 4 | **보류·범위 축소** | **No-Go** |
| Reasoning Governor | 5 | 1 | 4 | 3 | 0 | 3 | **범위 축소 후 조건부 Go** | **No-Go** |

## 1. Harness Flow Lab

### 판정

`optimizer` 전체가 아니라 read-only `FlowProbe + replay corpus`만 조건부 Go.

문제는 확실하지만 OpenAI와 Anthropic이 prompt caching, deferred tool loading, context editing, programmatic tool calling을 이미 제공한다. 따라서 토큰 카운터, cache optimizer, tool search를 다시 구현하는 것은 신규성이 없다.

남아 있는 후보 차별점은 다음이다.

- 어떤 segment를 왜 포함·제외·변환했는지의 lineage
- segment 단위 반사실 replay
- 여러 하네스에서 같은 의사결정 증거를 보존하는 공통 event mapping

OpenTelemetry GenAI 규격이 아직 변화 중이라는 표준 공백은 있으나, 2026년의 CHILL-Harness, Harness-Bench, Causal Agent Replay 계열 연구도 같은 방향에 진입하고 있어 선점 위험이 크다.

자료:

- [OpenAI 모델 가이드](https://developers.openai.com/api/docs/guides/latest-model)
- [Anthropic tool context 관리](https://platform.claude.com/docs/en/agents-and-tools/tool-use/manage-tool-context)
- [OpenTelemetry GenAI 규격](https://opentelemetry.io/docs/specs/semconv/gen-ai/)
- [OpenTelemetry GenAI 저장소](https://github.com/open-telemetry/semantic-conventions-genai)

### Kill criteria

- 기존 OTel·관측 제품의 custom attribute와 replay 설정만으로 요구가 충족된다.
- Pi/Hermes의 공통 event mapping 일치율이 90% 미만이다.
- 30개 이상 대표 작업에서 성공률 저하 3%p 이내를 지키면서 비용·지연을 20% 이상 줄이지 못한다.
- adapter가 지연 5% 이상 또는 입력 토큰 3% 이상을 추가한다.

## 2. Harness Security Lab

### 판정

현재 범위는 No-Go. `로컬 secret handle + destination-aware egress + 최소수집 audit`으로 좁힌 뒤 연구 MVP를 재심사한다. Distillation은 별도 문헌·공격 재현 프로젝트로 분리한다.

문제 실재성은 가장 강하지만 현재 정의는 사실상 세 분야를 한 프로젝트에 합친 것이다.

1. 하네스 runtime·secret·egress 보안
2. multi-tenant inference·KV cache 보안
3. 학습·증류·모델 추출 보안

KV-cache 위험은 추론 서버 문제이고 distillation backdoor·model extraction은 훈련 보안이다. 일반 하네스 middleware 하나로 해결할 수 없다.

자료:

- [NIST AI 보안 RFI 응답 분석](https://www.nist.gov/publications/summary-analysis-responses-request-information-regarding-security-considerations-ai)
- [NSA MCP 보안 지침](https://www.nsa.gov/Portals/75/documents/Cybersecurity/CSI_MCP_SECURITY.pdf)
- [MCP Authorization](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)
- [OWASP Agentic Top 10](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/)
- [NDSS PROMPTPEEK](https://www.ndss-symposium.org/ndss-paper/i-know-what-you-asked-prompt-leakage-via-kv-cache-sharing-in-multi-tenant-llm-serving/)

### Kill criteria

- Palo Alto, Cisco, Check Point, Google, AWS의 기존 설정으로 같은 통제가 가능하다.
- 정확한 secret canary 유출을 하나라도 허용한다.
- 정책 위반 탐지율 95% 미만 또는 정상 요청 오탐 2% 초과다.
- distillation 실험에 필요한 합법적 데이터, 훈련 인프라, 재현 대상이 확보되지 않는다.

## 3. Effect Ledger

### 판정

독립 신규 runtime 구현은 보류한다. 먼저 Cordon을 재현하고 Restate·DBOS baseline과 비교한다. 공백이 확인될 때만 cross-harness adapter 또는 `uncertain-effect reconciliation`으로 좁힌다.

Restate와 DBOS는 journal, idempotency, outbox, crash recovery를 이미 제공한다. OpenAI Agents SDK도 durable `RunState`와 Temporal·Restate·DBOS 연동을 제공한다. Cordon은 shadow state, effect outbox, lineage, staged irreversible effect, semantic transaction을 직접 제안하여 현재 Effect Ledger 설계와 크게 겹친다.

자료:

- [Restate durable agents](https://docs.restate.dev/ai/patterns/durable-agents)
- [DBOS outbox](https://docs.dbos.dev/python/examples/outbox)
- [OpenAI Agents SDK durable execution](https://openai.github.io/openai-agents-python/running_agents/)
- [Cordon](https://arxiv.org/abs/2606.17573)

### Kill criteria

- 기존 durable engine과 Cordon 패턴이 요구사항의 80% 이상을 충족한다.
- 100개 crash-injection 지점에서 중복 외부 효과가 한 번이라도 발생한다.
- `uncertain` 상태를 성공으로 자동 판정하는 경우가 발생한다.
- 서비스별 특수 adapter가 전체 행동 유형의 절반을 넘는다.

## 4. Memory Ledger

### 판정

memory store 구현은 No-Go. `proposed / confirmed / superseded / forgotten` 상태 모델의 정확성을 평가하는 lifecycle compliance adapter로 축소해 재심사한다.

문제와 평가자료는 충분하지만 Anthropic과 AWS가 memory/history 관리 기능을 제공하고 LongMemEval-V2가 공개 corpus와 harness를 제공한다. ACL 2026 Memora도 수정·삭제된 정보를 잊는 능력과 공개 평가 코드를 제공하므로 lifecycle·forgetting 자체도 빈 영역이 아니다.

자료:

- [Anthropic memory tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)
- [AWS AgentCore memory](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/harness-memory.html)
- [LongMemEval-V2](https://github.com/xiaowu0162/LongMemEval-V2)
- [Memora](https://github.com/geniesinc/Memora)

### Kill criteria

- Memora 등 baseline 대비 같은 토큰 예산에서 lifecycle 점수를 5%p 이상 개선하지 못한다.
- 파생 memory 삭제·철회 추적률이 100%가 아니다.
- retrieval 지연이 baseline보다 20% 이상 증가한다.
- 사용자 correction·forget 흐름을 검증할 방법이 없다.

## 5. Reasoning Governor

### 판정

내부 reasoning router 재구현은 보류한다. 숨겨진 reasoning을 보지 않고 반복 tool call, 무진전, 완료 후 추가 행동, denial-of-wallet을 막는 `harness-level stop controller`로 좁히면 조건부 Go다.

과추론은 실재하지만 OpenAI와 Anthropic은 reasoning effort·adaptive thinking을 공식 제공한다. Ares는 단계별 난이도에 따라 최소 effort를 선택하는 방식을 이미 다룬다. 따라서 제공자 내부 추론 제어와 직접 경쟁해서는 안 된다.

자료:

- [ICLR 2026 JET](https://openreview.net/pdf/4db9e81a5e6469126af3580903b473dbdffd6165.pdf)
- [OpenAI 모델 가이드](https://developers.openai.com/api/docs/guides/latest-model)
- [Anthropic effort](https://platform.claude.com/docs/en/build-with-claude/effort)
- [Ares](https://arxiv.org/abs/2603.07915)

### Kill criteria

- 제공자 adaptive effort 또는 Ares baseline과 차이가 없다.
- 비용 20% 이상 감소 조건에서 성공률이 2%p 이상 하락한다.
- 어려운 작업의 premature stop이 2%를 초과한다.
- 모델 버전이 바뀔 때마다 router를 다시 학습해야 해 cross-model 일반성이 사라진다.

## 포트폴리오 결정

`5개 동시 Go`는 No-Go다.

권장 순서:

1. `FlowProbe + replay corpus`만 4주 제한 착수
2. 그 trace에서 실제 secret 노출과 반복 행동 데이터를 수집
3. 데이터가 확인될 때만 좁은 Security Guard와 harness-level Reasoning Governor 착수
4. Memory Ledger와 Effect Ledger는 기존 구현 재현·차별성 검증 전까지 보류

다음 의사결정에 필요한 최소 증거:

- canonical schema v0
- Pi/Hermes adapter 2개
- 공개 가능한 30~50개 작업 corpus
- 프로젝트별 최소 2개 강한 baseline
- 실험별 3~5회 반복 실행
- closed harness의 버전·설정 고정 black-box protocol
- 외부 연구 사용자 또는 design partner 2곳

> 현재 증거는 무엇을 측정할지 정하기에는 충분하지만, 다섯 솔루션을 모두 만들어야 한다고 결정하기에는 부족하다. 지금 Go할 대상은 제품이 아니라 공통 측정 기반 하나뿐이다.
