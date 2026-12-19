# 하네스 결함 증거 — 백그라운드 작업 디스패치 후 0ms 종료

- **발생 시각**: 2026-09-01 (Asia/Seoul)
- **디스패치 모드**: task(subagent_type='research-coordinator', run_in_background=true) × 16 동시
- **세션 ID**: 동일 orchestrator 세션
- **증상**: 16개 중 11개가 toolcall=0, duration=0ms로 즉시 종료. 5개는 toolcall을 수행했으나 파일을 디스크에 쓰지 않음.

## 작업별 toolcall ↔ 파일 작성 표

| bg_task_id | 카테고리 | toolcalls | 소요 | trend-research/*.md | 결과 |
|---|---|---|---|---|---|
| bg_17758e2a | 01-goal | 0 | 0ms | missing | 0ms 즉시 종료 (실패) |
| bg_88b9f6e0 | 02-plan | 33 | 3m 33s | missing | toolcall 후 파일 미작성 |
| bg_a55c385b | 03-reason | 0 | 0ms | missing | 0ms 즉시 종료 |
| bg_d8affe58 | 04-action | 0 | 0ms | missing | 0ms 즉시 종료 |
| bg_d5b27d1c | 05-context | 9 | 8m 18s | missing | toolcall 후 파일 미작성 |
| bg_082ed8d9 | 06-memory | 47 | 13m 29s | missing | toolcall 후 파일 미작성 |
| bg_473944ab | 07-tool | 70 | 14m 5s | missing | toolcall 후 파일 미작성 |
| bg_45fe1a49 | 08-environment | 37 | 3m 15s | missing | toolcall 후 파일 미작성 |
| bg_3ac5a4c5 | 09-quality | 0 | 0ms | missing | 0ms 즉시 종료 |
| bg_de9f2d66 | 10-error | 0 | 0ms | missing | 0ms 즉시 종료 |
| bg_09f24002 | 11-effect | 0 | 0ms | missing | 0ms 즉시 종료 |
| bg_53f03c71 | 12-multi-agent | (정상, N/A) | 8m 0s | 27,549 bytes | 성공 |
| bg_fe292100 | 13-resource | 0 | 0ms | missing | 0ms 즉시 종료 |
| bg_bda65878 | 14-learning | (정상, N/A) | 8m 34s | 36,088 bytes | 성공 |
| bg_00c34abc | 15-observability | 0 | 0ms | missing | 0ms 즉시 종료 |
| bg_b8dc5c1d | 16-evaluation | 0 | 0ms | missing | 0ms 즉시 종료 |

## 통계

- 0ms 즉시 종료: 11/16 (69%)
- toolcall 후 파일 미작성: 4/16 (25%)
- 정상 성공: 2/16 (12.5%) — 12, 14만
- **전체 실패율: 14/16 (87.5%)**

## 알림 ↔ 작성 매핑

- 16개 system-reminder 알림 모두 "Duration: Xm Ys" 형식 표시
- 그러나 알림 도착 ≠ 실제 파일 작성. 11개는 0ms였음에도 알림을 발사.
- 4개는 수 분 작업했음에도 파일이 디스크에 없음.

## 핵심 결함 신호

1. 동일 시점에 16개 research-coordinator 디스패치 → 다수가 즉시 stub 응답
2. toolcall 횟수가 0인 응답도 system-reminder 알림을 정상 발사 → 알림 시스템과 실제 작업 완결성 사이 불일치
3. toolcall이 진행된 일부(02, 05, 06, 07, 08)는 sub-agent가 작업을 했지만 Write/Edit 단계 없이 종료된 것으로 추정

## 후속 단계

- bg_88b9f6e0 등 4개의 빈 응답을 background_output으로 직접 회수해 빈 본문 확인
- 동일 subagent_type을 동시 16개로 디스패치하는 패턴은 결함 회피를 위해 wave 크기 ≤ 4로 제한 필요
- 이 결함은 일회성 문제가 아닌 시스템 레이트 한계/concurrency 한계로 보임
