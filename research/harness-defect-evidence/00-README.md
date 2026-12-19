# 하네스 결함 증거 패키지

**발생 시각**: 2026-09-01 (Asia/Seoul)
**세션**: 동일 orchestrator 세션
**증상**: 백그라운드 작업 16개 디스패치 중 14개가 디스크에 파일을 작성하지 않음

## 문서 인덱스

1. 1-dispatch-failure-table.md — 16개 작업의 toolcall/duration/파일 존재 교차표
2. 2-direct-background-output-recovery.md — background_output 직접 호출로 빈 본문 확인
3. 3-success-patterns.md — 성공한 2개와 실패한 14개 패턴 차이 분석

## 통계

- **백그라운드 작업 발사**: 16
- **system-reminder "completed" 알림 수신**: 16/16 (100%)
- **실제 파일 작성**: 2/16 (12.5%) — 12, 14만
- **파일 미작성**: 14/16 (87.5%)

## 핵심 발견

1. **\esearch-coordinator\ 서브에이전트는 write/edit/bash 도구가 없음**. 본문을 텍스트로 반환만 함.
2. **system-reminder는 작업 상태와 무관하게 알림 발사**. bg_17758e2a는 "running"임에도 "completed" 알림을 보냈음.
3. **오케스트레이터는 텍스트 본문을 받지 못함**. background_output 명시 호출 필요.
4. **2개 성공 파일은 동일 subagent_type인데도 디스크 저장됨** → 권한 race 또는 sub-agent 풀 고갈 가설.

## 권장 후속 조치

1. wave 크기 ≤ 4로 제한
2. 또는 subagent_type을 'build' 또는 'general'으로 변경 (write 권한 보유 가능성)
3. 또는 오케스트레이터가 직접 subagent 디스패치 후 본문을 받아 직접 파일 작성
4. 또는 background_output을 명시적으로 호출해 본문 회수 후 직접 저장

## 보관 정책

이 디렉터리는 후속 세션에서 동일 결함을 재현·검증할 때 참조용으로 보존한다. 본 디렉터리 파일은 수정하지 말 것.
