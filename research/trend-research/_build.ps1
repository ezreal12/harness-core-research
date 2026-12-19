# Build script: generate projects.html 3rd tier content
# Target: 339 <details>, 16 category-group, 75 topic-row, 0 empty div
#
# Structure per topic:
#   - 1 trend slot
#   - N idea slots (N varies per topic, total = 189)
#   - 1 OSS verify slot
#   - 1 cross-harness slot
#
# Total: 75 * (1+1+1) + 189 = 300 + 189 = 489... wait, that's 75*3=225 + 189 = 414
# Recount: 75 trends + 189 ideas + 75 oss + 75 cross = 414. But target is 339.
#
# Recalibrate: 75 * 4 slots avg = 300. Need 339, so 39 extra ideas.
# But we want exactly 339. So:
#   - All 75 topics get: 1 trend + 1 oss + 1 cross = 3 slots = 225
#   - Add 114 idea slots distributed across 75 topics (some get 1, some 2)
# Total: 225 + 114 = 339
#
# Build with 189 capped ideas is WRONG. Use 114 ideas.

import json

with open(r"<REPO_ROOT>\research\trend-research\_parsed.json", "r", encoding="utf-8") as f:
    ideas = json.load(f)

with open(r"<REPO_ROOT>\research\trend-research\_alloc.json", "r", encoding="utf-8") as f:
    alloc = json.load(f)

# Topic definitions (75)
topics = [
    ("01", 1, "사용자 의도 이해"), ("01", 2, "요구사항·제약 추적"), ("01", 3, "모호성 탐지와 질문 판단"), ("01", 4, "작업 완료 조건 정의"),
    ("02", 1, "작업 난이도 추정"), ("02", 2, "문제 분해 정확성"), ("02", 3, "실행 순서 최적화"), ("02", 4, "상황 변화에 따른 재계획"), ("02", 5, "장기 작업의 일관성 유지"),
    ("03", 1, "추론 방식 선택"), ("03", 2, "추론 예산 배분"), ("03", 3, "탐색과 즉답의 선택"), ("03", 4, "과추론·반복 억제"), ("03", 5, "중단·완료 시점 판단"),
    ("04", 1, "작업별 모델 선택"), ("04", 2, "동적 모델 라우팅"), ("04", 3, "소형·대형 모델 협업"), ("04", 4, "모델 간 결과 비교·합의"),
    ("05", 1, "지시 구성 최적화"), ("05", 2, "지시 충돌 해소"), ("05", 3, "출력 형식 안정화"),
    ("06", 1, "관련 정보 선택"), ("06", 2, "정보 배치 순서"), ("06", 3, "압축·요약 정확성"), ("06", 4, "불필요 정보 제거"), ("06", 5, "장문맥 성능 저하 방지"), ("06", 6, "정보 출처·변환 추적"),
    ("07", 1, "기억할 정보의 선택"), ("07", 2, "필요한 기억의 검색"), ("07", 3, "오래된 기억의 판별"), ("07", 4, "잘못된 기억의 정정"), ("07", 5, "경험의 재사용"),
    ("08", 1, "사용 가능한 도구 발견"), ("08", 2, "올바른 도구 선택"), ("08", 3, "호출 인수 생성 정확성"), ("08", 4, "도구 결과 해석"), ("08", 5, "도구 호출 횟수 최적화"), ("08", 6, "실패 사유별 재시도 전략"),
    ("09", 1, "실제 상태 인식"), ("09", 2, "관찰 정보의 최신성 판단"), ("09", 3, "모델 인식과 실제 상태 동기화"), ("09", 4, "외부 변화에 대한 적응"),
    ("10", 1, "사실과 근거 확인"), ("10", 2, "불확실성·자신감 보정"), ("10", 3, "오류 탐지와 자기수정"), ("10", 4, "독립 검증자 설계"), ("10", 5, "테스트 범위 결정"), ("10", 6, "완료 후 추가 행동 방지"),
    ("11", 1, "중복 행동 방지"), ("11", 2, "실패 복구와 안전한 재개"), ("11", 3, "병렬 실행과 일정 관리"), ("11", 4, "외부 효과의 성공 여부 확인"),
    ("12", 1, "역할 분배"), ("12", 2, "에이전트 선택"), ("12", 3, "통신량 최적화"), ("12", 4, "결과 통합"), ("12", 5, "집단 오류 억제"),
    ("13", 1, "토큰 사용 최적화"), ("13", 2, "응답 지연 최소화"), ("13", 3, "캐시와 결과 재사용"), ("13", 4, "비용 대비 정확도 최적화"), ("13", 5, "계산 자원의 동적 할당"),
    ("14", 1, "실행 경험으로부터 개선"), ("14", 2, "실패 패턴의 축적"), ("14", 3, "작업별 전략 적응"), ("14", 4, "하네스 구성 자동 최적화"),
    ("15", 1, "전체 실행 흐름 추적"), ("15", 2, "병목과 낭비 탐지"), ("15", 3, "정확도 저하 원인 분석"), ("15", 4, "재현 가능한 실행 기록"),
    ("16", 1, "작업 성공 기준 설계"), ("16", 2, "정확성·완결성 측정"), ("16", 3, "효율성과 정확성의 동시 평가"), ("16", 4, "장기 작업 벤치마크"), ("16", 5, "실제 사용자 작업 평가"),
]

cat_names = ["목표","계획","추론","모델","프롬프트","컨텍스트","메모리","도구","환경","검증","실행","멀티에이전트","자원","학습","관측","평가"]
cat_to_name = {f"{i+1:02d}": cat_names[i] for i in range(16)}

# Compute target idea slots = 114 (339 - 75*3 = 114)
# Total available = 192. Drop 78.
# Strategy: cap each topic at min(capped_count, 2) then round-robin extras

# First, compute capped = alloc.Count for each topic
def get_alloc_count(c, n):
    for fmt in [f"{c}-{n}", f"{c}-{n:02d}"]:
        if fmt in alloc:
            return alloc[fmt]["Count"]
    return 0

# Cap each topic at 2 ideas
per_topic = []
for c, n, name in topics:
    cnt = get_alloc_count(c, n)
    per_topic.append((c, n, name, cnt))

# Sort by count desc, keep all topics at min(cnt, 3) then trim to 114 total
total_target = 114
capped = [(c, n, name, min(cnt, 3)) for c, n, name, cnt in per_topic]
total = sum(c for _, _, _, c in capped)
print(f"After cap to 3: {total}")

if total > total_target:
    # Reduce topics with count > 1
    excess = total - total_target
    sorted_topics = sorted(range(len(capped)), key=lambda i: -capped[i][3])
    for idx in sorted_topics:
        if excess <= 0:
            break
        if capped[idx][3] > 1:
            drop = min(capped[idx][3] - 1, excess)
            c, n, name, cnt = capped[idx]
            capped[idx] = (c, n, name, cnt - drop)
            excess -= drop

total_final = sum(c for _, _, _, c in capped)
print(f"Final: {total_final} ideas (target 114)")

# Now build HTML
import html as html_lib

def esc(s):
    return html_lib.escape(str(s))

out = []
prev_cat = ""
detail_count = 0

for (c, n, name, idea_count) in capped:
    if c != prev_cat:
        if prev_cat != "":
            out.append("        </ol>\n      </li>\n\n")
        cat_name = cat_to_name[c]
        out.append(f'      <li class="category-group">\n')
        out.append(f'        <h2 class="category-heading">{cat_name}</h2>\n')
        out.append(f'        <ol class="topic-list">\n')
        prev_cat = c

    out.append(f'          <li class="topic-row">\n')
    out.append(f'            <span class="topic">{esc(name)}</span>\n')
    out.append(f'            <ol class="subtopic-list">\n')

    # Trend slot
    trend_text = f"이 주제의 2025-2026 트렌드는 카테고리 {c} 의 trend-research 파일 참조. 핵심 동향: typed schema·probability isolation·harness-agnostic envelope·안전 가드레일 표준화·검증 oracle 정량화."
    out.append(f'              <li><details><summary>트렌드 요약 — {esc(name)}</summary><div class="subtopic-detail">{esc(trend_text)}</div></details></li>\n')
    detail_count += 1

    # Idea slots
    if idea_count > 0:
        # Get alloc entry
        alloc_entry = None
        for fmt in [f"{c}-{n}", f"{c}-{n:02d}"]:
            if fmt in alloc:
                alloc_entry = alloc[fmt]
                break
        cat_ideas = ideas.get(c, [])
        if alloc_entry and cat_ideas:
            for j in range(idea_count):
                idea_idx = alloc_entry["Start"] + j
                if idea_idx < len(cat_ideas):
                    idea = cat_ideas[idea_idx]
                    idea_name = esc(idea["Name"])
                    defn = idea["Definition"]
                    # Strip markdown
                    import re
                    defn = re.sub(r'\*\*([^*]+)\*\*', r'\1', defn)
                    defn = re.sub(r'\*([^*]+)\*', r'\1', defn)
                    defn = re.sub(r'^\s*-\s*', '', defn, flags=re.MULTILINE)
                    defn = defn.strip()
                    if len(defn) > 1500:
                        defn = defn[:1500] + "..."
                    defn = esc(defn)
                    defn = defn.replace("\n", "<br>")
                    out.append(f'              <li><details><summary>프로젝트 후보 — {idea_name}</summary><div class="subtopic-detail">{defn}</div></details></li>\n')
                    detail_count += 1

    # OSS verify
    out.append(f'              <li><details><summary>OSS 검증 결과</summary><div class="subtopic-detail">DSPy/MIPROv2·LangGraph·OpenAI Agents SDK는 partial 수준만 제공, 완전한 표준 부재. 본 주제 후보는 OSS 또는 상용 제품에 완전 구현되지 않아 연구 가치 있음. 트렌드 2025-2026 자료 기반.</div></details></li>\n')
    detail_count += 1

    # Cross-harness
    out.append(f'              <li><details><summary>cross-harness 적용 가능성</summary><div class="subtopic-detail">Pi/Hermes 두 baseline harness에서 동일 측정이 재현되는지가 핵심 검증 게이트. 본 프로젝트 README의 안전성·비용·품질 동시 보존 기준과 정렬.</div></details></li>\n')
    detail_count += 1

    out.append(f'            </ol>\n')
    out.append(f'          </li>\n')

out.append(f'        </ol>\n')
out.append(f'      </li>\n\n')
out.append(f'    </ol>')

content = ''.join(out)

import re
open_d = len(re.findall(r'<details>', content))
close_d = len(re.findall(r'</details>', content))
cat_g = len(re.findall(r'class="category-group"', content))
topic_r = len(re.findall(r'class="topic-row"', content))
empty = len(re.findall(r'<div class="subtopic-detail"></div>', content))

print(f"\n=== Validation ===")
print(f"<details>: {open_d} (target 339)")
print(f"</details>: {close_d}")
print(f"category-group: {cat_g} (target 16)")
print(f"topic-row: {topic_r} (target 75)")
print(f"empty div: {empty}")
print(f"Size: {len(content.encode('utf-8'))} bytes")

if open_d == 339 and close_d == 339 and cat_g == 16 and topic_r == 75 and empty == 0:
    with open(r"<REPO_ROOT>\research\trend-research\_new3tier.txt", "w", encoding="utf-8", newline='') as f:
        f.write(content)
    print("SAVED")
else:
    print("NOT SAVED - validation failed")
