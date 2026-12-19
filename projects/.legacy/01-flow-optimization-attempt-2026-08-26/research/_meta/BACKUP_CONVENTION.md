# BACKUP_CONVENTION

모든 리서치 자료는 이 규약에 따라 백업한다. URL·원문 스냅샷·메타·1줄 요약이 빠지면 자료로 인정하지 않는다.

## 1. 필수 메타

| 필드 | 설명 |
|---|---|
| `url` | 자료의 원문 URL. 가장 중요한 필드. 누락 금지 |
| `fetched_at` | webfetch 또는 수동 저장 일자 (YYYY-MM-DD) |
| `source_type` | `oss-repo` / `oss-docs` / `paper` / `blog` / `vendor-docs` / `community-thread` / `release-notes` |
| `axis` | 이 자료가 속한 관점(01~07) |
| `recency` | `2024` / `2025` / `2026` / `pre-2024` |
| `license` | 라이선스 (OSS는 명시, 그 외는 `unknown` 또는 N/A) |

## 2. 폴더 규칙

```
research/
  INDEX.md                        # 마스터 인덱스
  _meta/
    RESEARCH_AXES.md
    BACKUP_CONVENTION.md
    SEARCH_KEYWORDS.md
  0X-<axis-slug>/
    sources.md                    # URL + 메타 + 1줄 요약 + 인용 위치
    notes.md                      # 축별 분석·종합
    raw/
      YYYY-MM-DD_<slug>.md        # webfetch로 받아온 본문
      repo_<org>_<name>_index.md  # GitHub 레포 인덱스 메모
```

- 파일명 슬러그는 자료 제목을 latinize하거나 짧은 영문 키워드로.
- `raw/`에는 본문 전문 또는 README 전문만 둔다. 분석 텍스트는 `notes.md`로.

## 3. sources.md 한 줄 형식

```markdown
## [N] <title>
- URL: <url>
- source_type: <...>
- recency: <...>
- license: <...>
- axis: <...>
- one_line: <...>
- raw: ./raw/<file>
- quote_for_<axis>: <이 자료에서 인용할 핵심 문장/주장>
```

## 4. 코드 깊이 들여다보기

- 본 프로젝트에서는 OSS 코드를 clone·정밀 분석하지 않는다.
- 인용은 `repo/<org>/<name>` 경로 표기 정도로만 하고, 실제 파일 열람이 필요해지면 그 시점에 결정한다.

## 5. 금지

- URL 없는 자료
- 본문 스냅샷 없는 외부 링크
- 1줄 요약 없는 entry
- 메타 미기재 (모를 땐 `unknown` 명시)

## 6. INDEX.md 갱신 규칙

서브에이전트는 작업 종료 시 `research/INDEX.md`에 자기 축 항목을 추가한다. 메인 통합 단계에서 정렬한다.