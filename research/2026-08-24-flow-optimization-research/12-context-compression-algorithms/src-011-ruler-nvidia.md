---
id: src-011
fetched_at: 2026-08-24T11:18:00Z
url: https://arxiv.org/abs/2404.06654
canonical_url: https://github.com/NVIDIA/RULER
source_type: benchmark
title: RULER: What's the Real Context Size of Your Long-Context Language Models?
authors: ["Cheng-Peng Hsieh", "Simeng Sun", "Samuel Kriman", "Shanya Bhagia", "Derya Ataalla", "Dian Wu", "Hritik Rathee", "Nikolas Petiak", "Zhilin Wang", "Vladimir Lipkin", "Baber Khalid", "Chun-Liang Li", "Genglin Liu", "Rachel Roberts", "Tomas Pfister", "Chen-Yu Lee"]
organization: NVIDIA
published_or_released: 2024-04-09 (v1); 2024-08-06 (v3)
relevance_axes: ["12"]
already_in_landscape: no
duplicate_of: ""
reliability: primary
access_notes: "WebSearch로 summary 확보. arxiv 본문 직접 발췌는 미수행."
---

# 원문 발췌 / 본문

## 동기
- 광고된 최대 컨텍스트 길이가 모델의 실제 long-context 능력을 반영하지 않을 수 있음.
- vanilla Needle-in-a-Haystack(NIAH) 테스트는 거의 모든 모델이 만점에 가까운데, 더 복잡한 작업에서는 무너짐.

## RULER 정의
- **17개의 long-context LM**을 **13개 대표 작업**, **4개 작업 카테고리**에서 평가.
- 검색(retrieval) 작업을 포함한 다양한 작업 카테고리.

## 코드 / 인프라
- GitHub: https://github.com/NVIDIA/RULER
- NVIDIA 공식 benchmark.

## 후속 / 인용 연구
- **OneRuler** (다국어 확장): https://arxiv.org/abs/2503.01996
- **Bootstrap Your Own Context Length** (RULER 사용): https://arxiv.org/html/2412.18860v1
- **The RULER Gap** 분석 블로그: https://getnadir.com/blog/ruler-gap-context-window-advertised-effective/

## 핵심 발견 (정량)
- 광고된 윈도우 크기 대비 실제 작업에서의 effective context 크기가 작음.
- 단순 NIAH로는 모델 간 차이가 드러나지 않음.

# 우리 프로젝트와의 연결

LANDSCAPE_AND_SOURCES.md의 **(5) 다중 메트릭 + (6) 블랙박스 관측 프로토콜**과 직접 연결된다.
RULER는 **13개 작업, 4개 카테고리**라는 다중 메트릭 표준을 제공한다. 본 프로젝트가 압축 알고리즘을 평가할 때, "광고 윈도우 vs RULER 점수" 분리를 그대로 채택 가능.
또한 **17개 모델**에 대한 공개 결과가 있으므로, 압축 알고리즘을 적용한 vs 적용하지 않은 차이를 RULER 점수로 측정하는 평가 프로토콜을 본 프로젝트의 baseline으로 삼을 수 있다.
NVIDIA가 관리하므로 OSS 라이센스 + 재현 가능성도 확보.

# 추후 검증 필요

- 17개 모델의 정확한 이름과 13개 작업의 카테고리별 분포 (PDF 본문).
- 각 작업별 점수 표 (본 프로젝트의 reference score).
- 압축 알고리즘 적용 시 RULER의 NIAH 변형 작업들이 압축 후에도 meaningful한지 자체 검토 필요.