---
id: src-001
fetched_at: 2026-08-24T11:05:00Z
url: https://arxiv.org/abs/2307.03172
canonical_url: https://aclanthology.org/2024.tacl-1.9/
source_type: paper
title: Lost in the Middle: How Language Models Use Long Contexts
authors: ["Nelson F. Liu", "Kevin Lin", "John Hewitt", "Ashwin Paranjape", "Michele Bevilacqua", "Fabio Petroni", "Percy Liang"]
organization: Stanford University / Samaya AI
published_or_released: 2023-07-06 (arXiv); 2024 (TACL)
relevance_axes: ["12"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "Fetched arxiv abstract + GitHub README via WebFetch; full PDF not opened. arxiv:2307.03172"
---

# 원문 발췌 / 본문

## 핵심 발견 (WebFetch 발췌)
- **U자형 성능 곡선 — 관련 정보가 컨텍스트의 시작 또는 끝에 있을 때 성능이 가장 높고, 중간에 있을 때 큰 폭으로 저하된다.**
- **위치 편향(Position bias): 모델이 긴 컨텍스트 전체를 견고하게 사용하지 못한다. 관련 콘텐츠의 위치만 바꿔도 측정 가능한 성능 저하가 발생**하며, 이는 장문 특화 모델에서도 마찬가지다.
- **평가 방법론**: 두 가지 과제로 모델을 평가했다.
  - **다중 문서 질의응답(Multi-document QA)**
  - **키-값 검색(Key-value retrieval)**
- 관련 정보의 위치를 입력 내 다른 위치로 옮기며 성능을 측정.
- 표준 모델과 long-context 변형 모델을 모두 분석 (Stanford + Samaya AI).

## GitHub 코드 (WebFetch 발췌)
- 저장소: https://github.com/nelson-liu/lost-in-the-middle (391 stars, MIT)
- 데이터:
  - `qa_data/`: NaturalQuestions + Contriever 검색된 distractors. 1, 10, 20, 30 문서 설정.
  - `kv_retrieval_data/`: `[key, value]` 페어 리스트와 target key. oracle/10/20/30 records.
- 스크립트:
  - `make_qa_data_from_retrieval_results.py`: gold 문서를 위치(0, 4, 9, 14, 19 등)에 배치하여 QA 예제 생성.
  - `make_kv_retrieval_data.py`: `--num-keys`, `--num-examples` 인자.

## 인용 (BibTeX)
```
@misc{liu-etal:2023:arxiv,
  author    = {Nelson F. Liu and Kevin Lin and John Hewitt and Ashwin Paranjape and Michele Bevilacqua and Fabio Petroni and Percy Liang},
  title     = {Lost in the Middle: How Language Models Use Long Contexts},
  note      = {arXiv:2307.03172},
  year      = {2023}
}
```

# 우리 프로젝트와의 연결

이 자료는 LANDSCAPE_AND_SOURCES.md의 6개 공백 중 **(2) 컨텍스트 조각이 원본에서 요약·재작성·도구 변환을 거쳐 모델 입력에 도달한 경로** 및 **(3) 포함·제외 이유의 기록**과 직접 연결된다.
압축 알고리즘(SWCC, MESA, RSER, ATB 등)이 컨텍스트를 잘라낼 때 "중간에 있던 중요한 정보"를 잃는 메커니즘을 명시적으로 보여주는 가장 표준적인 실패 분석. 압축 비율·윈도우 크기·재정렬 정책을 평가할 때 "중간 위치 정보를 보존했는가"를 1차 지표로 채택해야 함을 정당화한다.

# 추후 검증 필요

- 실제 평가된 모델 목록과 정량 결과(정답률 곡선)는 PDF 본문 직접 확인 필요 (현재 WebFetch로 미확보).
- TACL 2024 최종본과 arXiv v3의 수치 차이 유무 확인 필요.