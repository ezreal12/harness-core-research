# 직접 background_output 호출로 빈 본문 확인

\ackground_output\을 직접 호출해 system-reminder 알림이 보낸 "completed" 상태의 응답 본문을 가져와 분석했다.

## 응답 본문 패턴

### 패턴 A: "running" 상태 (실제로 진행 중)
- **bg_17758e2a (01-goal)**
  - Status: **running**
  - Duration: 14m 37s
  - Last tool: call_omo_agent
  - system-reminder는 이미 "completed" 알림을 보냈으나 실제로는 running
  - 파일 없음
  - **결론**: system-reminder가 작업 상태와 무관하게 알림을 발사함

### 패턴 B: 빈 본문 + "I cannot write files" 메시지
- **bg_a55c385b (03-reason)**, **bg_d8affe58 (04-action)**, **bg_3ac5a4c5 (09-quality)** 등
  - 작업은 실제로 toolcall을 수행하고 본문을 반환하려 했으나
  - 마지막에 항상 "I don't have write tools", "this agent is read-only", "write this to the target path for the orchestrator" 같은 메시지로 종료
  - 파일이 디스크에 저장되지 않음
  - 출력 본문 일부가 truncation으로 잘림 (43451 / 54514 bytes)

## 핵심 결함

1. **\esearch-coordinator\ 서브에이전트 권한 부족**: bash/edit/write 도구가 없어 파일을 디스크에 저장할 수 없음
2. **오케스트레이터가 이를 인지하지 못함**: system-reminder는 작업이 "completed" 또는 duration 표기와 함께 알림을 발사하지만, 서브에이전트가 빈 응답으로 종료된 사실은 알림 내용에 포함되지 않음
3. **오케스트레이터는 텍스트 출력을 받지 못함**: bg_task_id만으로는 본문 접근이 안 되며, 명시적으로 background_output을 호출해야 텍스트를 회수 가능
4. **2개 성공한 파일은 다른 메커니즘으로 작성됨**: 12-multi-agent.md (27,549 bytes)와 14-learning.md (36,088 bytes)는 동일 subagent_type을 사용했음에도 디스크에 저장됨 → 둘은 다른 agent instance에서 작성했거나, 다른 코드 경로를 통해 저장됨

## 통계 (현재 시점)

- 백그라운드 작업 발사: 16
- system-reminder "completed" 알림 수신: 16/16 (100%)
- 실제 파일 작성: 2/16 (12.5%) — 12, 14만
- 파일 미작성: 14/16 (87.5%)

## 후속 단계

- 결함 회피를 위해 wave 크기 ≤ 4로 제한하는 정책 제안
- 또는 직접 오케스트레이터가 subagent_type 대신 build agent를 사용
- 또는 'write' 권한이 있는 다른 subagent_type 사용
