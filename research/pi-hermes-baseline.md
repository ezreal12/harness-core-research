# Pi와 Hermes Agent의 연구 기준선

확인일: 2026-08-23

## 고정한 버전

- Pi: commit [`a1f955e9f47fd3379b44f4aace65ab916c80519a`](https://github.com/earendil-works/pi/tree/a1f955e9f47fd3379b44f4aace65ab916c80519a)
- Hermes Agent: commit [`530028c213ae9eed5d7f1a826451e0edf24a11d2`](https://github.com/NousResearch/hermes-agent/tree/530028c213ae9eed5d7f1a826451e0edf24a11d2)

고정 commit을 기록한 이유는 웹의 `main` 브랜치가 바뀌어도 조사한 코드와 결론을 재현하기 위해서다.

## 비교 요약

| 축 | Pi | Hermes Agent | 연구 활용 |
|---|---|---|---|
| 기본 철학 | 작은 코어와 확장 중심. README는 MCP, 서브 에이전트, 권한 팝업, 내장 todo를 기본 제공하지 않는 선택을 명시한다. [소스](https://github.com/earendil-works/pi/blob/a1f955e9f47fd3379b44f4aace65ab916c80519a/packages/coding-agent/README.md#philosophy) | 장기 실행, MCP·플러그인·스킬·서브 에이전트·메시징·프로필을 폭넓게 포함한다. [소스](https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/README.md) | 같은 기법이 최소 루프와 기능이 많은 생산형 루프에서 모두 유효한지 비교한다. |
| 모델 전달 경로 | agent loop에서 컨텍스트 변환, LLM 메시지 변환, provider stream 호출이 분리되어 있다. [소스](https://github.com/earendil-works/pi/blob/a1f955e9f47fd3379b44f4aace65ab916c80519a/packages/agent/src/agent-loop.ts) | 시스템 프롬프트 조립, 대화 루프, 컨텍스트 엔진과 모델 요청 훅이 분리되어 있다. [system_prompt.py](https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/system_prompt.py), [conversation_loop.py](https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/conversation_loop.py) | 공통 trace adapter와 컨텍스트 컴파일러의 삽입점을 찾는다. |
| 컨텍스트 파일 | AGENTS.override.md, AGENTS.md, CLAUDE.md 등을 조상 경로에서 발견해 시스템 프롬프트에 넣는다. [resource-loader.ts](https://github.com/earendil-works/pi/blob/a1f955e9f47fd3379b44f4aace65ab916c80519a/packages/coding-agent/src/core/resource-loader.ts) | AGENTS/CLAUDE 등 컨텍스트 소스를 우선순위와 크기 예산으로 조립하고 위협 패턴 검사를 수행한다. [prompt_builder.py](https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/agent/prompt_builder.py) | 출처·우선순위·신뢰·토큰 비용을 보존하는 공통 데이터 계보를 실험한다. |
| 캐시·컨텍스트 최적화 | 사용량과 캐시 read/write를 노출하고 자동·수동 압축을 제공한다. [README](https://github.com/earendil-works/pi/blob/a1f955e9f47fd3379b44f4aace65ab916c80519a/packages/coding-agent/README.md) | 세션별 안정 prefix 보존을 설계 원칙으로 삼고, 선택 컨텍스트와 압축을 분리한다. 도구 스키마가 큰 경우 점진적 tool search가 있다. [AGENTS.md](https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/AGENTS.md), [model_tools.py](https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/model_tools.py) | 캐시 안정성, tool-schema 비용, 선택 정확도와 압축 손실을 A/B 비교한다. |
| 보안 경계 | 공식 보안 문서는 Pi 자체가 샌드박스가 아니며 컨테이너·VM 같은 외부 경계를 권고한다. [security.md](https://github.com/earendil-works/pi/blob/a1f955e9f47fd3379b44f4aace65ab916c80519a/packages/coding-agent/docs/security.md) | MCP 명령 검사, 승인, 컨테이너, 프로필별 비밀 범위 등 방어가 더 넓지만 일부 검사는 의도적으로 샌드박스가 아닌 휴리스틱 차단이다. [mcp_security.py](https://github.com/NousResearch/hermes-agent/blob/530028c213ae9eed5d7f1a826451e0edf24a11d2/hermes_cli/mcp_security.py) | 동일 공격 corpus로 ‘작은 외부 격리’와 ‘풍부한 내장 정책’의 실패 모드를 비교한다. |

## 이 두 프로젝트만으로 충분하지 않은 이유

Pi와 Hermes는 좋은 실험 양끝점이지만 시장 전체의 대표 표본은 아니다. AWS·Microsoft 같은 관리형 하네스는 클라우드 ID, 네트워크 정책, 조직 RBAC와 배포 운영을 포함한다. 따라서 연구 설계는 실행 환경의 차이를 분리해야 한다.

1. **로컬 OSS 런타임 비교**: Pi, Hermes
2. **관리형 수평 플랫폼 비교**: AWS, Microsoft, LangSmith 등
초기 코드는 Pi와 Hermes 두 어댑터로 시작하되, trace 규격과 평가 데이터는 특정 저장소 내부 타입에 종속시키지 않는다.
