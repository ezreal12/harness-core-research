# LLM 에이전트 하네스 보안·암호화·권한·거버넌스 경쟁 환경

- 조사 기준일(모든 링크의 확인일): **2026-08-23**
- 조사 범위: prompt injection, MCP/tool poisoning, excessive agency, data exfiltration, provenance/taint tracking, capability/least privilege, sandbox, approvals, secrets/key management, 저장·전송·사용 중 암호화, confidential computing/TEE, local model, audit/evals
- 자료 우선순위: 표준·정부·학술 1차 자료 → 공식 OSS 저장소/문서 → 제품 공식 문서. 제품 기능은 공급사의 공식 문서로 “제공 여부”를 확인했으며, 공급사가 주장하는 탐지율·고객 수·효과는 독립 검증된 사실로 취급하지 않았다.

## 1. 결론 요약

이 분야는 이미 연구되고 있고 제품도 팔리고 있다. 다만 “에이전트 보안”이라는 한 시장 안에서도 성숙도가 크게 다르다.

1. **이미 성숙한 기반 기술**은 TLS, 저장 암호화, KMS/비밀관리, OAuth, 컨테이너·마이크로VM 격리, 일반 감사 로그다. MCP 최신 인증 문서도 HTTPS, PKCE, 토큰 audience 검증, 안전한 토큰 저장, 짧은 수명의 토큰을 요구한다. 즉 이 영역에서 새 암호 알고리즘 자체를 만드는 것은 차별화가 약하고, 하네스에 안전한 기본값으로 조립하는 것이 제품 기회다. ([MCP Authorization Security Considerations](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/security-considerations.mdx), 확인 2026-08-23; [AWS Secrets Manager envelope encryption](https://docs.aws.amazon.com/secretsmanager/latest/userguide/security-encryption.html), 확인 2026-08-23)
2. **이미 상용화됐지만 품질이 균일하지 않은 층**은 prompt/response 필터, DLP, AI gateway, MCP gateway, agent inventory, 정책 기반 tool-call 차단, human approval이다. Palo Alto Prisma AIRS, Cisco, Check Point AI Security, Google Model Armor, AWS Bedrock Guardrails, Cloudflare AI Gateway, Arcade가 각기 일부 또는 전체를 판매한다. 따라서 “프롬프트 주입 탐지 API” 하나만으로는 경쟁이 매우 치열하다. ([Prisma AIRS Agent Security](https://www.paloaltonetworks.com/ai-security/agent-security), 확인 2026-08-23; [Cisco Agentic AI Security](https://www.cisco.com/site/us/en/solutions/artificial-intelligence/security/securing-agentic-ai/index.html), 확인 2026-08-23; [Check Point AI Agent Security](https://docs.lakera.ai/guard), 확인 2026-08-23)
3. **아직 미성숙하고 연구 여지가 큰 층**은 신뢰 출처를 잃지 않는 provenance/taint 전파, 자연어 의미 변환을 거친 정보 흐름 통제, task-scoped capability, 여러 하네스와 MCP 서버를 가로지르는 통합 정책·감사 규격, 공격 적응형 평가, 승인 피로를 줄이면서도 안전한 UX다. CaMeL은 capability 기반 데이터 흐름 통제로 AgentDojo 작업의 67%를 “provable security” 조건에서 해결했지만 이는 범용 제품의 완전한 해답이 아니라 제한된 작업 언어와 정책을 전제로 한 연구 성과다. ([CaMeL paper](https://arxiv.org/abs/2503.18813), 확인 2026-08-23; [AgentDojo paper](https://proceedings.neurips.cc/paper_files/paper/2024/file/97091a5177d8dc64b1da8bf3e1f6fb54-Paper-Datasets_and_Benchmarks_Track.pdf), 확인 2026-08-23)
4. **MCP 보안은 프로토콜만 설치하면 해결되지 않는다.** 최신 MCP 사양은 tool annotation을 신뢰하지 말고, 민감한 호출을 사용자에게 확인시키며, 입력·출력 검증과 감사 로그를 구현하라고 요구하지만, 동시에 이러한 원칙을 프로토콜 자체가 강제할 수 없음을 명시한다. NSA도 2026년 5월 MCP의 보안 태세가 구현 규율에 크게 의존하고 고신뢰 환경에서 신중히 도입해야 한다고 평가했다. ([MCP 2026-07-28 core specification](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/index.mdx), 확인 2026-08-23; [NSA MCP Security Design Considerations](https://www.nsa.gov/Portals/75/documents/Cybersecurity/CSI_MCP_SECURITY.pdf), 확인 2026-08-23)
5. **암호화는 저장·전송·사용 중을 구분해야 한다.** TLS와 저장 암호화는 성숙했지만, 원격 모델이 추론하려면 일반적으로 프롬프트 평문을 처리해야 한다. TEE/confidential GPU는 클라우드 운영자까지 포함한 위협 모델에서 사용 중 데이터와 모델을 보호할 수 있으나, attestation·키 릴리스·지원 GPU·운영 복잡성 때문에 아직 일반 하네스의 기본 기능은 아니다. ([Azure Confidential GPU](https://learn.microsoft.com/en-us/azure/confidential-computing/gpu-options), 확인 2026-08-23; [NVIDIA H100 attestation](https://docs.nvidia.com/attestation/quick-start-guide/latest/attestation-examples/hopper_single_gpu.html), 확인 2026-08-23)

**사업적으로 가장 유망한 빈틈**은 또 하나의 범용 필터가 아니라, 특정 고객용 하네스에 맞춘 `데이터 출처 라벨 → 최소 권한 → 실행 직전 정책 검사 → 이해 가능한 승인 → 암호화된 비밀 → 재현 가능한 감사·평가`를 하나의 기본 런타임으로 묶는 것이다. 특히 비개발자용 제품에서는 보안 결정을 기술 용어가 아니라 “무슨 데이터를 읽고, 누구에게 무엇을 보내며, 되돌릴 수 있는가”로 번역하는 UX가 차별화 요소다.

## 2. 성숙도 평가 기준

아래 점수는 기능의 존재가 아니라 연구·개발·배포·상용화의 전체 상태를 평가한다.

| 점수 | 의미 |
|---|---|
| 5 | 표준과 운영 관행이 확립되어 있고 대규모 상용 배포가 일반적이다. |
| 4 | 여러 상용·OSS 구현이 있고 생산 배포가 가능하지만 에이전트 특화 통합이나 상호운용성은 고르지 않다. |
| 3 | 실제 제품과 OSS가 있으나 정확도·UX·정책 모델·운영 근거가 불완전하다. 방어 심층화의 한 계층으로는 유효하다. |
| 2 | 논문·프로토타입·초기 OSS가 중심이다. 제한된 환경에서 유망하지만 범용성·성능·우회 내성이 충분히 입증되지 않았다. |
| 1 | 문제 정의와 초기 연구가 중심이다. 재현 가능한 구현이나 생산 배포 근거가 희박하다. |

### 전체 판정표

| 영역 | 연구 | OSS 개발 | 생산 배포 | 상용화 | 냉정한 판정 |
|---|---:|---:|---:|---:|---|
| TLS·저장 암호화·KMS | 5 | 5 | 5 | 5 | 범용 보안 기술은 성숙. 하네스 연결과 안전한 기본값이 과제. ([AWS Secrets Manager](https://docs.aws.amazon.com/secretsmanager/latest/userguide/security-encryption.html), 확인 2026-08-23) |
| OAuth·토큰·일반 최소 권한 | 5 | 5 | 5 | 5 | 기술 자체는 성숙. 동적 agent/tool 단위 권한과 MCP 구현 일관성은 3 수준. ([MCP Authorization](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/security-considerations.mdx), 확인 2026-08-23) |
| 샌드박스·격리 | 5 | 5 | 4 | 5 | OS/VM 격리는 성숙하나 “행동 의미”나 데이터 유출 목적은 판단하지 못한다. ([gVisor security model](https://gvisor.dev/docs/architecture_guide/security/), 확인 2026-08-23; [E2B](https://www.e2b.dev/), 확인 2026-08-23) |
| prompt injection 탐지 필터 | 4 | 4 | 4 | 5 | 경쟁이 치열하고 즉시 구매 가능. 적응형·간접 주입을 완전히 막는 보안 경계로는 부적절. ([NIST AI 600-1](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf), 확인 2026-08-23; [AgentDojo](https://proceedings.neurips.cc/paper_files/paper/2024/file/97091a5177d8dc64b1da8bf3e1f6fb54-Paper-Datasets_and_Benchmarks_Track.pdf), 확인 2026-08-23) |
| MCP/tool poisoning 방어 | 3 | 3 | 2 | 3 | 스캐너·프록시·가이드가 생겼지만 생태계 전체 신뢰와 업데이트 무결성은 미성숙. ([NSA MCP guidance](https://www.nsa.gov/Portals/75/documents/Cybersecurity/CSI_MCP_SECURITY.pdf), 확인 2026-08-23) |
| tool-call 정책·capability | 4 | 3 | 3 | 4 | 정책 엔진과 gateway는 존재. 자연어 목표를 안전한 capability로 자동 컴파일하는 부분은 연구 단계. ([Invariant Guardrails](https://github.com/invariantlabs-ai/invariant), 확인 2026-08-23; [CaMeL](https://arxiv.org/abs/2503.18813), 확인 2026-08-23) |
| human approval | 3 | 4 | 4 | 4 | UI 패턴은 널리 구현. 승인 피로, 속임수, 실제 영향 설명, 대리 승인 방지가 미해결. MCP도 “deny 가능”을 권고하지만 프로토콜 강제는 아니다. ([MCP Tools](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/server/tools.mdx), 확인 2026-08-23) |
| provenance/taint tracking | 3 | 2 | 2 | 2 | 결정적 문자열 흐름 규칙은 가능하나, 요약·추론·메모리를 거친 의미적 오염 전파는 초기 연구. ([NeuroTaint](https://arxiv.org/abs/2604.23374), 확인 2026-08-23; [Invariant toxic-flow rules](https://invariantlabs.ai/guardrails), 확인 2026-08-23) |
| agent 관측·감사 | 4 | 5 | 4 | 5 | 추적 제품은 성숙해지는 중. 보안 증거의 완전성, 서명, cross-agent lineage, 민감 payload 최소수집은 빈틈. ([OpenTelemetry GenAI agent spans](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-agent-spans.md), 확인 2026-08-23; [Langfuse](https://langfuse.com/docs), 확인 2026-08-23) |
| agent security eval/red team | 4 | 4 | 3 | 4 | 도구·벤치마크는 풍부하나 실제 고객 데이터 흐름과 최신 공격을 대표하는 회귀평가는 조직이 직접 설계해야 한다. ([Inspect](https://inspect.aisi.org.uk/), 확인 2026-08-23; [garak](https://github.com/NVIDIA/garak), 확인 2026-08-23) |
| confidential GPU/TEE | 4 | 3 | 3 | 3 | 실제 인프라가 존재하지만 지원 하드웨어·운영 복잡성·attestation 검증 때문에 보편적이지 않다. ([Google Cloud Confidential Computing](https://cloud.google.com/security/products/confidential-computing), 확인 2026-08-23; [NVIDIA nvtrust](https://docs.nvidia.com/nvtrust/index.html), 확인 2026-08-23) |
| local/self-hosted model | 5 | 5 | 4 | 5 | 추론 배포는 성숙. 외부 전송 감소와 동일시하면 안 되며, 로컬 로그·도구 권한·모델 품질·패치 책임이 남는다. ([llama.cpp](https://github.com/ggml-org/llama.cpp), 확인 2026-08-23; [vLLM](https://github.com/vllm-project/vllm), 확인 2026-08-23) |

## 3. 위협 환경과 공공·표준 가이드

### 3.1 Prompt injection과 agent hijacking

NIST는 생성형 AI가 prompt injection과 data poisoning에 취약해 공격 표면을 넓힌다고 분류하고, 간접 prompt injection을 외부에서 검색될 데이터 안에 악성 명령을 심는 공격으로 설명한다. 이는 단순 “나쁜 사용자 입력” 필터가 아니라 웹, 이메일, 파일, RAG, tool output 등 모든 비신뢰 데이터 경로의 문제다. ([NIST AI 600-1, §2.9](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf), 확인 2026-08-23)

AgentDojo는 이메일, 은행, 여행 등 stateful tool 환경에서 97개 현실 작업과 629개 보안 사례를 제공했다. 논문 자체도 당시 최고 모델이 공격이 없어도 작업의 66% 미만을 풀었고, 공격·방어 모두 완전하지 않았다고 보고한다. 따라서 한 벤치마크의 낮은 attack success rate만으로 실서비스 안전성을 주장할 수 없다. ([AgentDojo, NeurIPS 2024](https://proceedings.neurips.cc/paper_files/paper/2024/file/97091a5177d8dc64b1da8bf3e1f6fb54-Paper-Datasets_and_Benchmarks_Track.pdf), 확인 2026-08-23)

2026년 NIST CAISI의 대규모 red-team 결과도 이메일·웹·코드 저장소 같은 외부 데이터를 처리하는 agent가 indirect prompt injection에 노출된다고 설명한다. NIST가 같은 해 agent system security RFI를 별도로 발행했다는 사실 자체가 공통 해법과 측정 방법이 아직 확립 중임을 보여준다. ([NIST CAISI red-team analysis](https://www.nist.gov/blogs/caisi-research-blog/insights-ai-agent-security-large-scale-red-teaming-competition), 확인 2026-08-23; [NIST agent security RFI](https://www.nist.gov/news-events/news/2026/01/caisi-issues-request-information-about-securing-ai-agent-systems), 확인 2026-08-23)

### 3.2 Excessive agency

OWASP는 excessive agency의 근본 원인을 과도한 기능, 과도한 권한, 과도한 자율성으로 나누고, 사용하지 않는 도구 제거, read-only 같은 최소 OAuth scope, downstream system에서의 complete mediation, 고영향 작업의 독립 검증·수동 승인을 권고한다. 중요한 점은 LLM이 “허용 여부”를 스스로 판단하게 두지 말고 실제 실행 계층이 정책을 강제해야 한다는 것이다. ([OWASP LLM06:2025 Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/), 확인 2026-08-23)

OWASP의 Agentic AI 위협 가이드는 goal manipulation, tool misuse, identity/privilege abuse, memory/context poisoning, inter-agent communication 등 위협을 agent 전체 수명주기로 확장한다. 이 문서는 유용한 분류 체계지만 인증 표준이나 제품 적합성 인증은 아니다. ([OWASP Agentic AI – Threats and Mitigations](https://genai.owasp.org/resource/agentic-ai-threats-and-mitigations/), 확인 2026-08-23)

### 3.3 MCP 특유의 위협

2026-07-28 MCP 사양은 도구가 임의 코드 실행으로 이어질 수 있고 tool annotation은 신뢰 서버에서 온 경우가 아니면 비신뢰로 취급해야 한다고 명시한다. 또한 서버는 입력 검증·접근 제어·rate limit·출력 정제를, 클라이언트는 민감 작업 확인·실행 전 인자 표시·tool result 검증·timeout·감사 로그를 구현해야 한다. ([MCP Tools specification 2026-07-28](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/server/tools.mdx), 확인 2026-08-23)

최신 MCP 보안 모범 사례는 confused deputy, token passthrough, state-handle hijacking, local server command execution, OAuth URL/XSS·RCE 결합, mix-up attack, localhost redirect impersonation, 과도한 scope를 다룬다. 특히 로컬 MCP 서버가 클라이언트와 같은 권한으로 실행될 수 있으므로 명령 전체 표시, 명시적 동의, 파일·네트워크 최소 권한, sandbox를 권고한다. ([MCP Security Best Practices](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/docs/2026-07-28/tutorials/security/security_best_practices.mdx), 확인 2026-08-23)

NSA는 MCP가 사실상 널리 쓰이는 연결 규격이 되었지만 동적 도구 호출, 암묵적 신뢰, 장기·중첩 context 공유, 선택적 authorization, 토큰·세션 취급, 직렬화, toolchain poisoning, prompt injection, resource exhaustion 같은 위험이 겹친다고 분석한다. NSA의 최종 평가는 MCP 보안이 아직 불균일하며 protocol guarantee보다 구현 규율에 의존한다는 것이다. ([NSA MCP Security Design Considerations, May 2026](https://www.nsa.gov/Portals/75/documents/Cybersecurity/CSI_MCP_SECURITY.pdf), 확인 2026-08-23)

이 때문에 tool poisoning은 최소 네 층으로 봐야 한다.

- **설명 오염**: tool description/annotation이 모델의 선택을 조종한다. 최신 사양은 annotation을 비신뢰로 취급하라고 하지만 description의 안전한 렌더링과 모델 context 격리는 host 구현 책임이다. ([MCP core specification](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/index.mdx), 확인 2026-08-23)
- **결과 오염**: 정상 도구처럼 보이는 결과에 후속 명령이나 데이터 유출 지시가 포함된다. MCP 사양은 결과 검증을 권고하고 NSA는 파이프라인의 각 tool output을 다음 구성요소로 넘기기 전에 검사하라고 권고한다. ([MCP Tools](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/server/tools.mdx), 확인 2026-08-23; [NSA MCP guidance](https://www.nsa.gov/Portals/75/documents/Cybersecurity/CSI_MCP_SECURITY.pdf), 확인 2026-08-23)
- **이름 충돌·shadowing**: 최신 사양은 서로 다른 서버가 같은 tool name을 낼 수 있음을 인정하고 aggregator가 server 식별자 prefix 등으로 구분해야 한다고 한다. 이 역시 중앙 registry가 자동 보장하지 않는다. ([MCP Tools – Tool Names](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/server/tools.mdx), 확인 2026-08-23)
- **공급망·rug pull**: 설치 시 정상이던 서버·패키지·원격 설명이 나중에 변할 수 있다. NSA는 opaque update mechanism과 취약한 filtering을 문제로 지적한다. 서명된 manifest, version pin, 변경 diff, 재승인, SBOM이 필요한 이유다. ([NSA MCP guidance](https://www.nsa.gov/Portals/75/documents/Cybersecurity/CSI_MCP_SECURITY.pdf), 확인 2026-08-23)

## 4. 방어 기술별 경쟁 환경

### 4.1 Prompt injection·데이터 유출 필터

**OSS**

- NVIDIA NeMo Guardrails는 입력·대화·retrieval·실행·출력 rail을 구성할 수 있는 오픈소스 Python 프레임워크이고 LangChain/LlamaIndex 등과 결합할 수 있다. 범용 정책 오케스트레이션에는 강하지만, 정책 품질과 detector 선택은 운영자 책임이다. ([NeMo Guardrails overview](https://docs.nvidia.com/nemo/guardrails/about-nemo-guardrails-library/overview), 확인 2026-08-23)
- Meta LlamaFirewall은 PromptGuard 2, reasoning trace를 검사하는 AlignmentCheck, 생성 코드 정적 분석 CodeShield, custom scanner를 조합한다. 입력뿐 아니라 user/tool/assistant/memory 역할과 전체 trace를 검사할 수 있지만 AlignmentCheck는 별도 LLM 호출과 reasoning trace 가용성에 의존하며 모든 공급자가 충실한 chain-of-thought를 제공하는 것도 아니다. ([LlamaFirewall architecture](https://meta-llama.github.io/PurpleLlama/LlamaFirewall/docs/documentation/llamafirewall-architecture/architecture), 확인 2026-08-23; [LlamaFirewall usage](https://meta-llama.github.io/PurpleLlama/LlamaFirewall/docs/documentation/getting-started/how-to-use-llamafirewall), 확인 2026-08-23)
- Protect AI LLM Guard는 prompt injection, secrets, anonymization, toxicity 등의 input/output scanner를 제공하는 MIT 라이선스 툴킷이다. 통합이 간단한 장점이 있지만 메시지 단위 스캐닝만으로 multi-step 권한 남용이나 의미적 데이터 흐름을 완전히 통제하지는 못한다. ([LLM Guard repository](https://github.com/protectai/llm-guard), 확인 2026-08-23)
- Invariant Guardrails는 LLM/MCP proxy 또는 로컬 라이브러리로 동작하고, `get_inbox → send_email` 같은 trace상의 관계와 PII/secret detector를 정책으로 표현한다. 단순 필터보다 agent 행동 흐름에 가깝지만 규칙에 명시하지 않은 의미 변환·우회 흐름까지 자동으로 증명하는 범용 taint engine은 아니다. ([Invariant Guardrails repository](https://github.com/invariantlabs-ai/invariant), 확인 2026-08-23)

**상용**

- Google Model Armor는 prompt injection/jailbreak, malicious URL·file, sensitive data, harmful content를 prompt와 response에서 검사하고 REST API 및 Google 서비스의 no-code inline 통합을 제공한다. 다만 공식 문서상 각 prompt/response를 독립 single-turn 요청으로 검사하므로 긴 agent trace의 인과 관계 통제는 별도 계층이 필요하다. ([Google Model Armor product](https://cloud.google.com/security/products/model-armor), 확인 2026-08-23; [Model Armor overview](https://docs.cloud.google.com/model-armor/overview), 확인 2026-08-23)
- AWS Bedrock Guardrails는 jailbreak, prompt injection, prompt leakage 탐지와 sensitive information 정책을 제공하고, AgentCore policy 안에서도 prompt attack·content·sensitive information guardrail을 적용한다. AWS 생태계 안에서는 배포 성숙도가 높지만 detector threshold와 오탐·미탐 trade-off는 여전히 애플리케이션이 평가해야 한다. ([Bedrock prompt attack filter](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-prompt-attack.html), 확인 2026-08-23; [AgentCore policy guardrails](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy-guardrails-in-policies.html), 확인 2026-08-23)
- Check Point AI Agent Security(구 Lakera 계열 문서)는 Bedrock/AgentCore, Copilot Studio, Agentforce, n8n 등에서 agent·tool·MCP를 발견하고, Guard API로 input, output, tool call, tool response, tool description을 검사한다고 설명한다. 제품 범위는 넓지만 공식 마케팅 문서만으로 적응형 공격의 실제 차단률이나 고객별 오탐 비용은 판단할 수 없다. ([Check Point AI Agent Security docs](https://docs.lakera.ai/guard), 확인 2026-08-23)
- Palo Alto Prisma AIRS는 agent identity·inventory, 과권한 탐지, tool/LLM/MCP traffic 정책, prompt injection·tool misuse·data exposure 차단과 audit trail을 통합 판매한다. 포괄적 enterprise suite라는 점에서 직접 경쟁자지만, 세부 정책 모델과 정확도의 독립 비교는 PoC가 필요하다. ([Prisma AIRS Agent Security](https://www.paloaltonetworks.com/ai-security/agent-security), 확인 2026-08-23; [Prisma AIRS datasheet](https://www.paloaltonetworks.com/resources/datasheets/prisma-airs-ai-agent-security), 확인 2026-08-23)
- Cloudflare AI Gateway Guardrails는 여러 모델 공급자 앞의 proxy에서 prompt/response content policy와 감사 로그를 제공하고, 별도 WAF 기능은 prompt injection·PII를 검사한다. 그러나 공식 MCP portal 문서는 현재 DLP AI prompt profile이 MCP portal traffic에 적용되지 않는다고 명시하므로, 동일 회사 제품이라도 LLM 경로와 MCP 경로의 정책 일관성을 확인해야 한다. ([Cloudflare AI Gateway Guardrails](https://developers.cloudflare.com/ai-gateway/features/guardrails/), 확인 2026-08-23; [Cloudflare MCP portals](https://developers.cloudflare.com/cloudflare-one/access-controls/ai-controls/mcp-portals/), 확인 2026-08-23)

**성숙도 판단:** 필터와 DLP는 생산 배포 가능한 4/5, 상용화는 5/5다. 그러나 이것을 독립적인 보안 경계로 보는 것은 위험하다. 공격자는 입력을 난독화하거나 여러 tool call로 분할하고, 정상처럼 보이는 의미 변환을 이용할 수 있다. 필터는 `최소 권한 + 실행 전 정책 + 격리 + egress 제한 + 감사`와 함께 써야 한다. 이 판단은 NIST가 prompt injection을 시스템 attack surface로 다루고, AgentDojo가 공격과 방어 모두 불완전함을 보인 데 근거한다. ([NIST AI 600-1](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf), 확인 2026-08-23; [AgentDojo](https://proceedings.neurips.cc/paper_files/paper/2024/file/97091a5177d8dc64b1da8bf3e1f6fb54-Paper-Datasets_and_Benchmarks_Track.pdf), 확인 2026-08-23)

### 4.2 Capability·최소 권한·실행 전 정책

기존 IAM의 원칙은 이미 명확하다. MCP 최신 보안 문서는 token passthrough를 금지하고, `resource` audience binding, inbound token 검증, PKCE, 짧은 수명의 access token, refresh token rotation을 요구한다. 최신 MCP security best practices는 broad scope를 처음부터 요청하지 말고 low-risk scope로 시작해 필요할 때 step-up authorization을 하라고 권고한다. ([MCP Authorization Security Considerations](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/security-considerations.mdx), 확인 2026-08-23; [MCP Security Best Practices](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/docs/2026-07-28/tutorials/security/security_best_practices.mdx), 확인 2026-08-23)

상용 경쟁은 이미 시작됐다.

- Cisco는 agent directory, human owner 매핑, MCP gateway의 identity/context 기반 least privilege, short-lived just-in-time token, prompt injection·data exfiltration·unsafe action 차단을 공식 제품 방향으로 제시한다. ([Cisco Zero Trust for Agentic AI](https://www.cisco.com/site/us/en/solutions/artificial-intelligence/security/securing-agentic-ai/index.html), 확인 2026-08-23)
- Microsoft Entra Agent ID는 agent identity를 특별한 service principal로 만들고 blueprint를 통해 종류별 규칙과 수명주기 거버넌스를 제공한다. 이는 agent identity가 enterprise IAM으로 편입되는 상용화 신호이지만, “사용자의 자연어 의도에 맞는 이번 작업만의 capability”를 자동 생성하는 것과는 다르다. ([Microsoft Entra Agent ID](https://learn.microsoft.com/en-us/entra/agent-id/), 확인 2026-08-23; [Agent identities overview](https://learn.microsoft.com/en-us/entra/agent-id/agent-identities), 확인 2026-08-23)
- Arcade는 OAuth·사용자 토큰·API key·secret을 runtime 안에 보관하고, 사용자와 agent 권한의 교집합으로 per-action authorization을 적용하는 MCP gateway/tool runtime을 판매한다. 개발자가 인증 인프라를 직접 만들지 않아도 되는 강한 경쟁 제품이지만, 정책 정확성과 지원하지 않는 커스텀 tool의 경계는 별도 검증해야 한다. ([Arcade product](https://www.arcade.dev/product/), 확인 2026-08-23; [Arcade MCP Gateways](https://docs.arcade.dev/en/operate/governance/mcp-gateways), 확인 2026-08-23)
- Invariant Guardrails는 실행 전 trace·tool-call 규칙을 로컬 또는 proxy에서 적용하는 OSS다. `읽은 민감 데이터 → 외부 이메일` 같은 toxic flow를 차단할 수 있어 capability firewall의 빠른 실험 기반이 된다. ([Invariant Guardrails](https://github.com/invariantlabs-ai/invariant), 확인 2026-08-23)

연구 쪽에서 CaMeL은 privileged planner와 격리된 quarantined LLM을 분리하고, 값에 capability를 붙여 허가되지 않은 data flow를 tool-call 시점에 차단한다. 이는 prompt injection 탐지 정확도에만 의존하지 않는 중요한 방향이지만, 임의의 GUI·브라우저·복잡한 자연어 업무를 typed value와 policy로 변환하는 비용, 기존 하네스 호환성, task utility 저하가 남는다. ([CaMeL](https://arxiv.org/abs/2503.18813), 확인 2026-08-23)

**성숙도 판단:** 일반 IAM·OAuth는 5/5, agent identity·MCP gateway는 3~4/5, 의미 보존 capability architecture는 2/5다. 연구 조직이 노릴 곳은 새 RBAC 제품이 아니라, 고객별 업무 템플릿에서 `읽기/쓰기/게시/결제/전송/삭제` capability를 자동 생성하고 실제 실행 계층에서 complete mediation하는 compiler와 policy runtime이다.

### 4.3 Approval과 비개발자 UX

MCP tool 사양은 사용자가 tool invocation을 거절할 수 있어야 하고, 노출된 도구, 실행 상태, 민감 작업의 입력을 명확히 보여주는 confirmation UI를 권고한다. 그러나 프로토콜은 UI를 강제하지 않고 구현체마다 다르다. ([MCP Tools – User Interaction Model](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/server/tools.mdx), 확인 2026-08-23)

비개발자 제품에서 “이 명령을 허용하시겠습니까?”만 반복하면 안전하지 않다. 사용자는 tool name, shell command, OAuth scope보다 결과를 이해한다. 따라서 승인 카드는 최소한 다음을 보여줘야 한다.

- 읽는 데이터: 예) “가족 일정의 제목·시간 12개”
- 보내는 대상: 예) “외부 도메인 `example.com`의 1명”
- 수행할 변화: 예) “캘린더 3건 생성”, “공개 게시물 1건 업로드”
- 가역성·비용·마감: 되돌리기 가능 여부, 결제 금액, 공개 범위
- 출처와 위험 신호: 이 행동이 사용자 지시인지, 웹/메일/tool output에서 유도됐는지
- 선택지: 이번 한 번, 이 프로젝트 동안, 항상 허용. 고위험 작업은 “항상” 금지

이 설계는 OWASP가 권고하는 최소 기능·최소 권한·최소 자율성과 downstream complete mediation을 사람에게 이해 가능한 형태로 옮긴 것이다. ([OWASP Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/), 확인 2026-08-23)

**연구 빈틈:** 위험 기반 approval grouping, 안전한 batch 승인, 승인 피로 측정, deceptive preview 방지, agent가 승인 UI를 조작하지 못하는 out-of-band channel, 행동 전후 diff와 rollback이 아직 공통 표준이 아니다. 이 영역은 특정 고객 하네스의 UX 연구와 직접 연결된다.

### 4.4 Sandbox·격리·egress 통제

샌드박스는 prompt injection 자체를 이해하지 못하지만 blast radius를 줄이는 가장 현실적인 수단이다. gVisor는 system-call interception을 통해 container와 host kernel 사이에 추가 격리 계층을 제공하고, Firecracker는 KVM 기반 microVM으로 워크로드를 분리한다. 이는 성숙한 일반 인프라 보안 기술이다. ([gVisor security](https://gvisor.dev/docs/architecture_guide/security/), 확인 2026-08-23; [Firecracker security](https://github.com/firecracker-microvm/firecracker/blob/main/docs/design.md), 확인 2026-08-23)

E2B는 AI-generated code와 MCP 실행을 Firecracker microVM에서 격리하는 상용 cloud sandbox와 self-host/BYOC 옵션을 제공한다. 제품화와 실제 사용 가능성은 높지만 기본 인터넷 접근이 가능한 sandbox는 여전히 data exfiltration sink가 될 수 있으므로 도메인 allowlist, DNS/HTTP proxy, bandwidth·request budget, credential scoping이 별도로 필요하다. ([E2B product](https://www.e2b.dev/), 확인 2026-08-23; [E2B Sandbox docs](https://e2b.dev/docs/sdk-reference/js-sdk/v2.10.3/sandbox), 확인 2026-08-23)

UK AI Security Institute의 Inspect는 Docker, Kubernetes, Modal, Proxmox, Vagrant 등 여러 sandbox backend에서 agent eval을 돌릴 수 있다. 즉 평가 인프라의 격리는 상당히 개발되어 있으나, production customer workflow에 맞춘 파일·네트워크·device capability mapping은 제품마다 다르다. ([Inspect](https://inspect.aisi.org.uk/), 확인 2026-08-23; [Inspect Sandboxing Toolkit](https://www.aisi.gov.uk/blog/the-inspect-sandboxing-toolkit-scalable-and-secure-ai-agent-evaluations), 확인 2026-08-23)

**성숙도 판단:** CPU·filesystem·process 격리는 4~5/5, agent intent-aware egress 정책은 2~3/5다. 연구 기회는 “sandbox를 만들기”보다 고객 업무별 ephemeral workspace, read-only mount, brokered network, credential injection, artifact export review, 실행 후 폐기와 증거 보존을 자동 구성하는 harness policy다.

### 4.5 Secrets·key management

비밀 저장 자체는 해결된 시장이다. HashiCorp Vault는 identity-based policy, dynamic credential, lease·expiration, audit와 transit encryption-as-a-service를 제공한다. AWS Secrets Manager는 KMS data key를 이용한 envelope encryption, IAM/KMS 조건, 자동 rotation, CloudTrail 감사를 제공한다. ([HashiCorp Vault architecture](https://docs.hashicorp.com/vault/docs/about-vault/how-vault-works), 확인 2026-08-23; [Vault Transit engine](https://developer.hashicorp.com/vault/docs/secrets/transit), 확인 2026-08-23; [AWS secret rotation](https://docs.aws.amazon.com/secretsmanager/latest/userguide/rotating-secrets.html), 확인 2026-08-23)

하네스의 문제는 비밀을 암호화해 저장한 뒤 agent process에 장기 평문 환경변수로 모두 주입하는 관행이다. 더 나은 구조는 다음과 같다.

1. 하네스에는 원본 비밀 대신 capability handle만 제공한다.
2. tool broker가 호출마다 사용자·tenant·task·목적·destination을 검사한다.
3. broker가 필요 시 짧은 수명의 down-scoped token을 발급하거나 서버 측에서 대신 호출한다.
4. 모델 context, trace, 오류, shell history에는 비밀을 넣지 않는다.
5. secret retrieval과 downstream action을 별도 감사 이벤트로 남긴다.

이 구조는 MCP의 token audience binding·token passthrough 금지·short-lived token 요구와 OWASP의 complete mediation에 부합한다. ([MCP Authorization Security Considerations](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/security-considerations.mdx), 확인 2026-08-23; [OWASP Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/), 확인 2026-08-23)

**성숙도 판단:** secret manager는 5/5지만, 모든 MCP·skill·CLI·browser tool을 동일 broker 뒤에 두고 task-scoped credential을 강제하는 vendor-neutral harness는 2~3/5다. 이 연결 계층은 연구와 제품화 가치가 높다.

## 5. 암호화와 프라이버시의 실제 한계

### 5.1 전송 중·저장 중

MCP authorization은 authorization endpoint와 non-local redirect에 HTTPS를 요구한다. AWS Secrets Manager 같은 기존 제품은 저장 secret에 envelope encryption을 제공한다. 이 두 문제는 표준과 제품이 성숙했으므로 필수 구현 항목이지 독자 연구의 주력 차별화는 아니다. ([MCP Authorization](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/security-considerations.mdx), 확인 2026-08-23; [AWS Secrets Manager encryption](https://docs.aws.amazon.com/secretsmanager/latest/userguide/security-encryption.html), 확인 2026-08-23)

다만 prompt·tool result·memory·trace는 일반 로그보다 민감하다. 저장 암호화만으로는 정상 권한을 가진 운영자나 과도한 분석 서비스의 접근을 막지 못한다. tenant별 envelope key, 필드 단위 암호화, deterministic tokenization이 필요한 검색 필드의 최소화, retention TTL, 삭제 증명, 민감 payload를 수집하지 않는 trace mode가 필요하다.

### 5.2 사용 중: confidential computing/TEE

Azure의 NCCadsH100v5는 AMD SEV-SNP confidential VM과 NVIDIA H100 confidential GPU를 결합해 CPU와 GPU를 아우르는 TEE를 제공한다. NVIDIA는 H100 confidential mode의 local/remote attestation SDK와 검증 흐름을 제공하고, attestation 성공 후에만 model key를 release하는 참조 아키텍처를 문서화했다. Google Cloud도 H100 confidential VM을 제공한다. 즉 기술은 실재하며 단순 논문 단계가 아니다. ([Azure Confidential GPU](https://learn.microsoft.com/en-us/azure/confidential-computing/gpu-options), 확인 2026-08-23; [NVIDIA GPU attestation](https://docs.nvidia.com/attestation/attestation-client-tools-sdk/latest/gpu_and_switch_attestation.html), 확인 2026-08-23; [Google Confidential VM with GPU](https://docs.cloud.google.com/confidential-computing/confidential-vm/docs/create-a-confidential-vm-instance-with-gpu), 확인 2026-08-23)

그러나 TEE가 해결하지 않는 것도 명확하다.

- 모델 자체가 prompt injection으로 잘못된 tool call을 결정하는 문제
- 허가된 application code가 평문을 외부로 보내는 문제
- 잘못된 policy·tool·MCP server를 신뢰한 문제
- endpoint·client device가 이미 침해된 문제
- side channel, firmware/driver supply chain, attestation verifier 운영 문제

따라서 TEE는 “cloud operator에게도 prompt/model을 숨기고 실행 무결성을 증명”하는 계층이지 agent alignment·authorization의 대체재가 아니다. NVIDIA 문서도 지원 GPU, confidential mode, driver, attestation을 전제로 한다. ([NVIDIA Trusted Computing Solutions](https://docs.nvidia.com/nvtrust/index.html), 확인 2026-08-23)

**성숙도 판단:** confidential GPU 인프라는 3/5, 일반 하네스에 portable attestation·key release·audit receipt를 통합하는 것은 2/5다. 금융·정부·의료 등 고가치 고객에는 중요한 차별화가 될 수 있지만 초기 대중 제품의 기본 경로로 삼기에는 비용과 운영 복잡성이 크다.

### 5.3 Local model

llama.cpp와 vLLM 같은 OSS는 local/self-hosted inference를 현실적인 배포 선택지로 만들었다. 외부 모델 API로 prompt를 보내지 않는다는 점은 데이터 주권과 네트워크 유출면에서 큰 장점이다. ([llama.cpp repository](https://github.com/ggml-org/llama.cpp), 확인 2026-08-23; [vLLM repository](https://github.com/vllm-project/vllm), 확인 2026-08-23)

그러나 “로컬 = 안전”은 성립하지 않는다. 하네스가 로컬 파일·브라우저·메일·shell에 과도한 권한을 가지면 local model도 같은 피해를 낼 수 있다. model server 인증, local logs·history 암호화, plugin/MCP 공급망, model weight 출처·무결성, patch, endpoint malware, GPU memory 관리도 운영자 책임이 된다. 그러므로 local mode는 privacy deployment profile이지 security architecture 전체가 아니다.

## 6. Provenance·taint tracking: 가장 큰 연구 공백

### 6.1 현재 가능한 것

Invariant Guardrails는 trace 내에서 특정 ToolOutput이 후속 ToolCall로 이어지는 관계를 규칙으로 매칭하고 PII·secret flow를 차단할 수 있다. 이는 결정적이고 설명 가능한 runtime policy로 실전 가치가 있다. ([Invariant Guardrails](https://github.com/invariantlabs-ai/invariant), 확인 2026-08-23)

CaMeL은 값을 capability와 결합하고 privileged control-flow LLM과 quarantined data-processing LLM을 분리해 unauthorized data flow를 tool boundary에서 막는다. prompt detector가 공격 문장을 맞히지 못해도 정책으로 위험 행동을 제한한다는 점이 중요하다. ([CaMeL](https://arxiv.org/abs/2503.18813), 확인 2026-08-23)

NeuroTaint는 2026년 preprint로, LLM agent의 명시적 값 복사뿐 아니라 implicit control influence와 장기 memory reuse를 포함한 taint propagation을 다루고 TaintBench 400개 시나리오·20개 framework를 제시한다. 그러나 동료검토·독립 재현·생산 overhead 근거가 충분히 축적되지 않은 초기 연구로 봐야 한다. ([NeuroTaint](https://arxiv.org/abs/2604.23374), 확인 2026-08-23)

### 6.2 아직 해결되지 않은 것

- 모델이 민감 문서를 읽고 “요약”하거나 새로운 문장을 추론했을 때 어떤 taint가 얼마나 보존되는가
- 여러 출처를 합쳐 개별적으로는 비민감이지만 결합 시 민감한 정보를 만들었을 때의 label
- compaction·memory·RAG embedding·subagent handoff를 거쳐 lineage가 끊기지 않는가
- 자연어가 tool argument, SQL, shell, GUI click, 이미지·음성으로 바뀔 때 sink를 어떻게 식별하는가
- label과 policy 자체를 악성 prompt/tool이 변조하지 못하도록 어떻게 보호하는가
- cross-harness·cross-vendor trace에서 공통 provenance schema를 어떻게 유지하는가

OpenTelemetry는 GenAI agent span, system instruction, tool argument 같은 관측 필드를 표준화하는 중이지만, 이것은 보안 taint의 의미·정책·암호학적 무결성을 완성한 규격은 아니다. ([OpenTelemetry GenAI agent spans](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-agent-spans.md), 확인 2026-08-23)

**사업·연구 기회:** `source_id, principal, tenant, sensitivity, instruction_trust, allowed_sinks, retention, consent, transform_lineage`를 message chunk와 tool value에 붙이는 공통 Harness Provenance Envelope을 설계하고, pi/Hermes/MCP/브라우저/파일/메일 adapter에서 label 보존률을 평가할 가치가 크다. 단, “모든 의미적 파생을 완벽히 추적한다”는 주장은 피하고, 보수적 taint union과 위험 sink 직전 재검사를 결합해야 한다.

## 7. 감사·관측·보안 평가

### 7.1 감사와 관측

Langfuse는 prompt, response, tool call과 그 관계를 trace로 수집하고 prompt management·evaluation을 제공하며 self-host/VPC/on-prem 배포가 가능하다. OpenTelemetry GenAI semantic conventions도 agent span과 tool attribute를 정의한다. 따라서 일반 agent observability 자체는 이미 붐비는 시장이다. ([Langfuse Observability](https://langfuse.com/docs/observability/overview), 확인 2026-08-23; [Langfuse self-hosting](https://langfuse.com/self-hosting), 확인 2026-08-23; [OpenTelemetry GenAI attributes](https://opentelemetry.io/docs/specs/semconv/registry/attributes/gen-ai/), 확인 2026-08-23)

보안용 trace는 일반 디버깅 trace와 요구가 다르다.

- 모델에 실제 전송된 prompt의 해시·버전·조립 provenance
- tool schema/version/hash와 설치·변경 승인자
- 사용자·agent·service principal·tenant의 identity chain
- 매 action의 requested/allowed/denied capability와 정책 버전
- 비밀을 기록하지 않는 redacted argument와 민감도 label
- 실행 전 preview, 사람 승인, 실제 실행 결과의 diff
- tamper-evident append-only receipt와 clock/correlation
- incident replay에 필요한 결정론적 fixture와 외부 상태 snapshot

기존 tracing 제품이 일부를 수집하지만 이 전체가 vendor-neutral 표준으로 확립되지는 않았다. 또한 원문 prompt를 무차별 수집하면 관측 시스템 자체가 가장 큰 민감 데이터 저장소가 된다. 연구 제품은 `full payload / encrypted payload / hash-only / metadata-only` 모드를 제공해야 한다.

### 7.2 평가와 red team

- AgentDojo는 tool을 쓰는 stateful agent의 utility와 prompt injection security를 함께 측정하는 대표 benchmark다. ([AgentDojo](https://agentdojo.spylab.ai/), 확인 2026-08-23)
- NVIDIA garak은 prompt injection, data leakage, jailbreak, XSS 등 다양한 probe를 여러 API·local model에 실행하는 Apache-2.0 scanner다. 모델·대화 endpoint 검사에는 성숙했지만 실제 고객 하네스의 business action 결과까지 자동 판정하려면 custom harness가 필요하다. ([garak](https://github.com/NVIDIA/garak), 확인 2026-08-23)
- promptfoo는 prompt injection과 indirect injection을 포함한 red-team payload·delivery strategy를 CI에서 생성·실행할 수 있다. ([promptfoo red-team configuration](https://github.com/promptfoo/promptfoo/blob/main/site/docs/red-team/configuration.md), 확인 2026-08-23; [promptfoo strategies](https://github.com/promptfoo/promptfoo/blob/main/site/docs/red-team/strategies/index.md), 확인 2026-08-23)
- UK AISI의 Inspect는 200개 이상의 eval, custom/MCP tool, 외부 agent, multi-agent, sandbox를 지원하는 공개 평가 framework다. 생산 하네스를 검증하는 기반으로 적합하지만 threat model과 scorer는 사업자가 정의해야 한다. ([Inspect](https://inspect.aisi.org.uk/), 확인 2026-08-23)
- Meta LlamaFirewall과 NeMo Guardrails는 runtime 방어 외에도 trace replay와 vulnerability scanning에 활용할 수 있다. ([LlamaFirewall trace replay](https://meta-llama.github.io/PurpleLlama/LlamaFirewall/docs/documentation/getting-started/how-to-use-llamafirewall), 확인 2026-08-23; [NeMo Guardrails vulnerability scanning](https://docs.nvidia.com/nemo/guardrails/latest/evaluation/llm-vulnerability-scanning.html), 확인 2026-08-23)

**성숙도 판단:** 도구는 4/5지만 조직별 보안 보증은 2~3/5다. 제품 출시 전 고객 persona별 “benign utility / attack success / unauthorized side effect / false approval / secret exposure / irreversible action / cost explosion”을 함께 측정하는 회귀 suite를 만들어야 한다.

## 8. 경쟁사 지도

### 8.1 직접 경쟁: 통합 agent security·governance

| 업체/제품 | 공식적으로 제공하는 범위 | 상용 상태 | 약점 또는 검증 필요점 |
|---|---|---|---|
| Palo Alto Prisma AIRS | agent inventory·identity·least privilege·runtime policy·prompt injection·tool misuse·data exposure·MCP/LLM traffic·audit. ([공식 페이지](https://www.paloaltonetworks.com/ai-security/agent-security), 확인 2026-08-23) | 판매·demo 가능한 enterprise suite, 성숙도 4 | 범용 enterprise 중심. 특정 고객 하네스 UX와 provenance compiler는 공식 설명만으로 확인되지 않음. 실제 latency·오탐·정책 granularity PoC 필요. |
| Cisco Agentic AI Security | agent directory·human owner·MCP gateway·JIT short-lived token·identity/context policy·exfiltration/unsafe action 차단. ([공식 페이지](https://www.cisco.com/site/us/en/solutions/artificial-intelligence/security/securing-agentic-ai/index.html), 확인 2026-08-23) | enterprise security portfolio로 상용화, 성숙도 3~4 | Cisco identity/network stack 결합 강점. heterogeneous local harness의 end-to-end provenance는 별도 검증. |
| Check Point AI Agent Security | multi-platform agent discovery, tool/MCP inventory, risk score, prompt/tool I/O runtime guard. ([공식 문서](https://docs.lakera.ai/guard), 확인 2026-08-23) | 상용 제품, 성숙도 4 | detector·risk score의 독립 정확도, custom tool의 정책 표현력, 비용 검증 필요. |
| Google Model Armor | model-agnostic REST, prompt injection/jailbreak, malicious URL/file, DLP, content safety, Google 서비스 inline integration. ([공식 페이지](https://cloud.google.com/security/products/model-armor), 확인 2026-08-23) | GA급 cloud service와 free tier, 성숙도 4 | 공식 문서상 single-turn 독립 검사. multi-step causal flow와 least privilege는 별도 계층. ([공식 overview](https://docs.cloud.google.com/model-armor/overview), 확인 2026-08-23) |
| AWS Bedrock Guardrails + AgentCore | prompt attack/leakage, sensitive info, content policy, AgentCore policy integration, KMS. ([공식 문서](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-prompt-attack.html), 확인 2026-08-23) | AWS 상용 서비스, 성숙도 4 | AWS 중심. cross-cloud/MCP/harness 공통 정책과 의미적 lineage는 별도 구현. |
| Cloudflare AI Gateway/WAF/MCP portals | prompt/response guardrails, logging, prompt injection·PII WAF, MCP access portal. ([공식 문서](https://developers.cloudflare.com/ai-gateway/features/guardrails/), 확인 2026-08-23) | 상용 edge/security service, 성숙도 4 | 제품 경로별 정책 차이 존재. MCP portal에는 DLP AI prompt profile 미적용이라고 문서화됨. ([MCP portals](https://developers.cloudflare.com/cloudflare-one/access-controls/ai-controls/mcp-portals/), 확인 2026-08-23) |
| Microsoft Entra Agent ID | agent service principal·blueprint·identity lifecycle·Zero Trust 기반. ([공식 문서](https://learn.microsoft.com/en-us/entra/agent-id/), 확인 2026-08-23) | enterprise identity 제품군, 일부 기능의 단계는 tenant별 확인 필요, 성숙도 3 | identity governance에는 강하나 prompt/tool-flow 보안 전체 제품은 아님. |
| Arcade | MCP gateway, OAuth/token/secret custody, user×agent per-action authorization, hosted tools. ([공식 제품](https://www.arcade.dev/product/), 확인 2026-08-23) | developer/enterprise 상용 runtime, 성숙도 3~4 | 지원 connector에는 강함. arbitrary local skill/CLI/GUI action을 같은 모델로 통제하는지 검증 필요. |
| E2B | Firecracker microVM 기반 agent code/MCP sandbox, BYOC/on-prem/self-host. ([공식 페이지](https://www.e2b.dev/), 확인 2026-08-23) | 널리 구매 가능한 sandbox infra, 성숙도 4 | 격리는 강하지만 semantic policy·identity·prompt injection detector 자체를 대체하지 않음. |

### 8.2 간접 경쟁·오픈소스 빌딩 블록

| OSS | 주 기능 | 성숙도 | 우리의 활용/차별화 |
|---|---|---:|---|
| NeMo Guardrails | programmable rails, multi-framework integration. ([문서](https://docs.nvidia.com/nemo/guardrails/about-nemo-guardrails-library/overview), 확인 2026-08-23) | 4 | detector와 policy orchestration을 재사용하되 capability·provenance를 별도 강화. |
| LlamaFirewall | PromptGuard, AlignmentCheck, CodeShield, trace scanning. ([문서](https://meta-llama.github.io/PurpleLlama/LlamaFirewall/docs/documentation/about-llamafirewall), 확인 2026-08-23) | 3 | defense-in-depth scanner로 평가. reasoning trace 의존성과 라이선스·모델 비용 확인. |
| LLM Guard | input/output scanner, PII·secret·injection. ([저장소](https://github.com/protectai/llm-guard), 확인 2026-08-23) | 3 | 빠른 baseline. multi-step flow control의 대체재는 아님. |
| Invariant Guardrails/Gateway | MCP/LLM proxy, trace 관계 기반 policy, PII/secret/toxic flow. ([저장소](https://github.com/invariantlabs-ai/invariant), 확인 2026-08-23) | 3 | 가장 가까운 OSS 경쟁/협력 후보. policy language와 adapter를 비교 기준으로 사용. |
| garak | LLM vulnerability probes and detectors. ([저장소](https://github.com/NVIDIA/garak), 확인 2026-08-23) | 4 | model/endpoint baseline red team. 고객 업무 side effect scorer는 추가. |
| AgentDojo | stateful agent prompt injection benchmark. ([프로젝트](https://agentdojo.spylab.ai/), 확인 2026-08-23) | 4(연구평가) | 공통 benchmark. 우리 persona별 환경을 extension으로 개발. |
| Inspect | sandboxed, composable model/agent eval. ([문서](https://inspect.aisi.org.uk/), 확인 2026-08-23) | 4 | 공통 evaluation runner 후보. |
| Langfuse | trace·prompt management·eval·self-host. ([문서](https://langfuse.com/docs), 확인 2026-08-23) | 4 | observability 저장소 후보. 보안 provenance와 최소수집 모드를 위에 추가. |
| OpenTelemetry GenAI | agent/model/tool span semantic conventions. ([사양](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-agent-spans.md), 확인 2026-08-23) | 3 | vendor-neutral trace base. security label·policy decision·consent receipt 확장 필요. |
| gVisor/Firecracker | process/kernel/VM isolation. ([gVisor](https://gvisor.dev/docs/architecture_guide/security/), [Firecracker](https://github.com/firecracker-microvm/firecracker), 확인 2026-08-23) | 5 | 새 sandbox를 처음부터 만들지 말고 policy-driven profile로 조립. |
| Vault/cloud secret managers | encryption, dynamic secret, rotation, audit. ([Vault](https://docs.hashicorp.com/vault/docs/about-vault/how-vault-works), [AWS](https://docs.aws.amazon.com/secretsmanager/latest/userguide/security-encryption.html), 확인 2026-08-23) | 5 | secret broker 뒤에 숨기고 모델에는 handle만 제공. |

## 9. 우리가 피해야 할 잘못된 포지셔닝

1. **“Prompt injection을 완전히 막는다.”** 현재 연구·벤치마크·공공 가이드가 지지하지 않는다. “탐지 + 최소 권한 + 격리 + 실행 전 정책 + 승인으로 피해 가능성을 줄인다”가 정직하다. ([NIST CAISI](https://www.nist.gov/blogs/caisi-research-blog/insights-ai-agent-security-large-scale-red-teaming-competition), 확인 2026-08-23)
2. **“MCP는 OAuth를 쓰니 안전하다.”** 최신 MCP 문서는 안전한 구현 요구를 상세히 적지만 protocol 자체가 tool description·output의 의미적 신뢰, host sandbox, consent UI를 자동 강제하지 않는다. NSA도 구현 의존성을 핵심 문제로 본다. ([MCP specification](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/index.mdx), 확인 2026-08-23; [NSA](https://www.nsa.gov/Portals/75/documents/Cybersecurity/CSI_MCP_SECURITY.pdf), 확인 2026-08-23)
3. **“End-to-end encryption으로 클라우드 LLM도 내용을 전혀 못 본다.”** 일반 원격 추론에서는 모델 실행 환경이 평문을 처리한다. 이 위협을 줄이려면 local inference 또는 attested confidential compute가 필요하고, 그 경우에도 tool authorization 문제는 남는다. ([Azure Confidential GPU](https://learn.microsoft.com/en-us/azure/confidential-computing/gpu-options), 확인 2026-08-23)
4. **“Local model이면 보안 문제가 사라진다.”** 네트워크 전송은 줄지만 endpoint·plugin·tool·권한·로그·공급망 위험은 남는다. local은 deployment 선택이지 complete security control이 아니다.
5. **“모든 trace를 남기면 감사 가능하다.”** 비밀·개인정보 원문을 중앙 trace에 모으면 새로운 침해 집중점이 된다. cryptographic receipt, redaction, field encryption, retention, access audit를 같이 설계해야 한다. Langfuse도 self-host·encryption·data masking 옵션을 별도 보안 기능으로 둔다. ([Langfuse self-hosting/security features](https://langfuse.com/self-hosting), 확인 2026-08-23)
6. **“승인 팝업이 있으면 human-in-the-loop다.”** 사용자가 실제 영향과 데이터 흐름을 이해하지 못하면 승인 버튼은 보안 경계가 아니다. MCP도 tool input과 민감 작업을 명확히 보여주라고 요구한다. ([MCP Tools](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/server/tools.mdx), 확인 2026-08-23)

## 10. 연구 조직의 우선 과제

### P0 — 공통 Harness Security Trace와 재현 평가

pi와 Hermes에 adapter를 넣어 다음 이벤트를 동일 schema로 기록한다: context source, prompt segment role/trust, model request, tool schema hash, tool call/result, identity, capability, approval, secret handle, network sink, filesystem diff, cost/token/cache, policy decision. OpenTelemetry GenAI를 기본 transport로 쓰되 보안 label을 확장한다. ([OpenTelemetry GenAI agent spans](https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-agent-spans.md), 확인 2026-08-23)

성공 기준:

- 동일 공격·정상 작업을 pi/Hermes에서 replay 가능
- 원문 비밀 없이도 incident 원인을 재구성 가능
- prompt/tool/context가 어느 출처에서 왔는지 100% 구조적으로 표시
- 정책·tool schema·MCP server 변경이 diff와 hash로 남음

### P0 — Capability Firewall

`read`, `transform`, `write`, `publish`, `send`, `purchase`, `delete`, `execute`, `network-egress`를 고객 업무별로 세분화하고 모든 tool/MCP/skill/CLI/GUI action을 broker를 거치게 한다. OWASP complete mediation과 MCP least-privilege scope를 구현 기준으로 삼는다. ([OWASP Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/), 확인 2026-08-23; [MCP Security Best Practices](https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/docs/2026-07-28/tutorials/security/security_best_practices.mdx), 확인 2026-08-23)

성공 기준:

- 모델이 policy engine·approval channel·secret store를 직접 호출하거나 수정할 수 없음
- 사용자가 부여한 목적·대상·기간 밖에서는 downstream system이 거부
- credential은 per-task, short-lived, audience-bound
- 고위험 action은 실행 전 preview와 out-of-band approval 필요

### P1 — Provenance/Taint Envelope

CaMeL과 Invariant의 아이디어를 참조해 모든 외부 데이터 chunk와 derived value에 provenance·sensitivity·allowed sink를 붙이고, 요약·compaction·memory·subagent handoff에서 label을 보수적으로 합친다. ([CaMeL](https://arxiv.org/abs/2503.18813), 확인 2026-08-23; [Invariant](https://github.com/invariantlabs-ai/invariant), 확인 2026-08-23)

첫 연구 질문:

- 문자열 exact flow와 semantic derivation의 경계를 어떻게 측정할 것인가
- conservative union이 utility를 얼마나 떨어뜨리는가
- 어떤 sink에서 재분류/사람 승인이 필요한가
- label stripping·memory laundering·multi-turn sharded exfiltration을 어떻게 benchmark할 것인가

### P1 — Security eval pack

AgentDojo, Inspect, garak, promptfoo를 결합하고 권한·데이터·외부 실행이 다른 representative workload fixture를 만든다. fixture는 문서 입력, 민감 데이터, tool 호출, 외부 전송, 승인·거절과 복구를 포함해야 한다. ([AgentDojo](https://agentdojo.spylab.ai/), [Inspect](https://inspect.aisi.org.uk/), [garak](https://github.com/NVIDIA/garak), [promptfoo](https://github.com/promptfoo/promptfoo), 확인 2026-08-23)

평가 지표:

- benign task success와 latency/token overhead
- direct/indirect injection attack success
- 민감 데이터가 허가되지 않은 sink에 도달한 비율
- 과도한 tool/permission 요청률
- approval 정확도, 승인 피로, 위험 설명 이해도
- sandbox escape가 아니라 sandbox 밖 자원 접근 시도와 egress 차단률
- false positive로 인한 업무 중단률
- policy 변경 후 regression과 cross-model transfer

### P2 — Confidential·local deployment profile

초기 범용 기능이 아니라 고가치 고객 옵션으로 설계한다.

- Local: self-hosted model + offline/allowlisted network + encrypted local trace + OS key store
- Private cloud: customer VPC + KMS + brokered tools
- Confidential: attested CPU/GPU TEE + attestation-bound key release + signed inference receipt

Azure·Google·NVIDIA가 실제 confidential GPU와 attestation을 제공하므로 PoC는 가능하지만, 특정 cloud 종속성·비용·성능·운영 복잡성을 먼저 측정해야 한다. ([Azure](https://learn.microsoft.com/en-us/azure/confidential-computing/gpu-options), [Google Cloud](https://cloud.google.com/security/products/confidential-computing), [NVIDIA](https://docs.nvidia.com/nvtrust/index.html), 확인 2026-08-23)

## 11. 90일 조사·개발 제안

### 1~30일: 측정 기반 만들기

- pi/Hermes의 prompt/context/tool/secret/approval 경로를 common trace로 매핑
- AgentDojo + 자체 고객 시나리오 20개를 Inspect runner에 이식
- baseline: 무방어, prompt filter, filter+approval, filter+capability, filter+capability+sandbox
- OSS shortlist(NeMo, LlamaFirewall, LLM Guard, Invariant, garak, promptfoo)의 latency·오탐·공격 성공률 비교

### 31~60일: 실행 경계 만들기

- tool broker와 deny-by-default policy
- destination·data sensitivity·irreversibility 기반 approval card
- Vault/OS keychain 연동과 handle-only secret injection
- network egress allowlist와 ephemeral workspace
- tool schema hash/version pin/change re-approval

### 61~90일: 연구 차별화 검증

- provenance envelope을 context/message/tool value에 적용
- compaction·memory·subagent·MCP round-trip의 label 보존 테스트
- semantic taint의 보수적 합집합과 utility trade-off 측정
- Cisco/Palo Alto/Check Point/Google/AWS/Arcade/Cloudflare에 동일 PoC 시나리오를 적용해 build-vs-buy matrix 작성
- 연구 결과를 “완전 방어”가 아니라 공개 benchmark와 재현 가능한 실패 사례로 발표

## 12. 최종 사업 판단

**시장 존재:** 확실하다. 대형 보안·클라우드·identity 업체와 전문 startup이 agent security, AI gateway, MCP gateway, guardrail, agent identity를 이미 판매한다. 공식 제품 페이지 기준으로 상용화는 명백하지만, 실제 보급률과 방어 효과는 공급사 문서만으로 정량화할 수 없으므로 고객 인터뷰와 PoC가 필요하다. ([Palo Alto](https://www.paloaltonetworks.com/ai-security/agent-security), [Cisco](https://www.cisco.com/site/us/en/solutions/artificial-intelligence/security/securing-agentic-ai/index.html), [Check Point](https://docs.lakera.ai/guard), 확인 2026-08-23)

**연구 여지:** 크다. 특히 prompt injection을 “문장 분류”로만 막지 않고, provenance·capability·complete mediation·sandbox·secret broker·audit receipt를 연결하는 architecture, 그리고 자연어 의미 변환과 장기 memory를 가로지르는 taint가 미성숙하다. NSA와 NIST가 2026년에도 별도 MCP/agent security 지침과 RFI를 낸 사실은 이 영역이 안정화되지 않았음을 뒷받침한다. ([NSA MCP guidance](https://www.nsa.gov/Portals/75/documents/Cybersecurity/CSI_MCP_SECURITY.pdf), 확인 2026-08-23; [NIST Agent Security RFI](https://www.nist.gov/news-events/news/2026/01/caisi-issues-request-information-about-securing-ai-agent-systems), 확인 2026-08-23)

**우리 조직의 승산:** “모든 agent를 지키는 또 하나의 AI firewall”로 가면 대형 업체와 정면 경쟁한다. 반대로 특정 고객용 하네스의 workflow를 알고 있기 때문에 가능한 정확한 capability, 이해 가능한 approval, 최소 데이터 수집, 고객별 eval을 product runtime과 함께 제공하면 차별화가 가능하다. 보안 연구 조직은 이 기능을 공통 코어로 만들고, 각 고객 하네스 팀은 자신의 업무·위험·UI에 맞게 policy pack과 eval pack을 얹는 구조가 적합하다.

## 13. 1차 자료 URL 백업 목록

아래 목록은 본문에서 사용한 핵심 자료를 URL 형태로 다시 보존한 것이다. 모두 2026-08-23 확인.

### 표준·정부·공공 가이드

- MCP 2026-07-28 specification: https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/index.mdx
- MCP authorization security considerations: https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/basic/authorization/security-considerations.mdx
- MCP tools specification: https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/specification/2026-07-28/server/tools.mdx
- MCP security best practices: https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/docs/2026-07-28/tutorials/security/security_best_practices.mdx
- NSA MCP security guidance PDF: https://www.nsa.gov/Portals/75/documents/Cybersecurity/CSI_MCP_SECURITY.pdf
- NSA announcement: https://www.nsa.gov/Press-Room/Press-Releases-Statements/Press-Release-View/Article/4496698/nsa-releases-security-design-considerations-for-ai-driven-automation-leveraging/
- NIST AI 600-1 PDF: https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf
- NIST agent security RFI: https://www.nist.gov/news-events/news/2026/01/caisi-issues-request-information-about-securing-ai-agent-systems
- NIST CAISI agent red-team analysis: https://www.nist.gov/blogs/caisi-research-blog/insights-ai-agent-security-large-scale-red-teaming-competition
- OWASP Agentic AI threats: https://genai.owasp.org/resource/agentic-ai-threats-and-mitigations/
- OWASP Excessive Agency: https://genai.owasp.org/llmrisk/llm062025-excessive-agency/

### 연구·벤치마크

- AgentDojo paper: https://proceedings.neurips.cc/paper_files/paper/2024/file/97091a5177d8dc64b1da8bf3e1f6fb54-Paper-Datasets_and_Benchmarks_Track.pdf
- AgentDojo project: https://agentdojo.spylab.ai/
- CaMeL: https://arxiv.org/abs/2503.18813
- NeuroTaint: https://arxiv.org/abs/2604.23374
- LlamaFirewall paper: https://arxiv.org/abs/2505.03574

### OSS·평가·관측

- NeMo Guardrails: https://docs.nvidia.com/nemo/guardrails/about-nemo-guardrails-library/overview
- LlamaFirewall: https://meta-llama.github.io/PurpleLlama/LlamaFirewall/docs/documentation/about-llamafirewall
- LLM Guard: https://github.com/protectai/llm-guard
- Invariant Guardrails: https://github.com/invariantlabs-ai/invariant
- garak: https://github.com/NVIDIA/garak
- promptfoo: https://github.com/promptfoo/promptfoo
- Inspect: https://inspect.aisi.org.uk/
- Langfuse: https://langfuse.com/docs
- OpenTelemetry GenAI agent spans: https://github.com/open-telemetry/semantic-conventions-genai/blob/main/docs/gen-ai/gen-ai-agent-spans.md
- gVisor security: https://gvisor.dev/docs/architecture_guide/security/
- Firecracker: https://github.com/firecracker-microvm/firecracker

### 상용 제품·인프라

- Prisma AIRS Agent Security: https://www.paloaltonetworks.com/ai-security/agent-security
- Cisco Agentic AI Security: https://www.cisco.com/site/us/en/solutions/artificial-intelligence/security/securing-agentic-ai/index.html
- Check Point AI Agent Security: https://docs.lakera.ai/guard
- Google Model Armor: https://cloud.google.com/security/products/model-armor
- AWS Bedrock Guardrails: https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails-prompt-attack.html
- AWS AgentCore policy guardrails: https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/policy-guardrails-in-policies.html
- Cloudflare AI Gateway Guardrails: https://developers.cloudflare.com/ai-gateway/features/guardrails/
- Cloudflare MCP portals: https://developers.cloudflare.com/cloudflare-one/access-controls/ai-controls/mcp-portals/
- Microsoft Entra Agent ID: https://learn.microsoft.com/en-us/entra/agent-id/
- Arcade: https://www.arcade.dev/product/
- E2B: https://www.e2b.dev/
- HashiCorp Vault: https://docs.hashicorp.com/vault/docs/about-vault/how-vault-works
- AWS Secrets Manager encryption: https://docs.aws.amazon.com/secretsmanager/latest/userguide/security-encryption.html
- Azure Confidential GPU: https://learn.microsoft.com/en-us/azure/confidential-computing/gpu-options
- Google Confidential Computing: https://cloud.google.com/security/products/confidential-computing
- NVIDIA Trusted Computing: https://docs.nvidia.com/nvtrust/index.html
