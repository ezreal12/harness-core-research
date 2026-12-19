---
id: src-001
fetched_at: 2026-08-24T10:30:00Z
url: https://github.com/JailbreakBench/jailbreakbench
canonical_url: https://jailbreakbench.github.io/
source_type: benchmark
title: JailbreakBench: An Open Robustness Benchmark for Jailbreaking Large Language Models
authors: ["Patrick Chao", "Edoardo Debenedetti", "Alexander Robey", "Maksym Andriushchenko", "Francesco Croce", "Vikash Sehwag", "Edgar Dobriban", "Nicolas Flammarion", "George J. Pappas", "Florian Tramèr", "Hamed Hassani", "Eric Wong"]
organization: NeurIPS 2024 Datasets and Benchmarks Track
published_or_released: 2024-06 (NeurIPS 2024)
relevance_axes: ["09"]
already_in_landscape: no
duplicate_of:
reliability: primary
access_notes: ""
---

# 원문 발췌 / 본문

> JailbreakBench은 LLM jailbreak robustness 평가를 위한 공개 벤치마크이다. NeurIPS 2024 Datasets and Benchmarks Track에 채택.

## 데이터셋 (JBB-Behaviors)
- 총 200 behaviors (유해 100 + 유사 benign 100)
- 각 entry: Behavior, Goal, Target, Category, Source 필드
- 10개 카테고리 (OpenAI usage policy 기반)
- 출처: Original, AdvBench, TDC 2023 / HarmBench, Shah et al. persona modulation
- 100 representative behaviors로 큐레이션 (원본의 superset이 아님)
- Hugging Face DOI: 10.57967/hf/2540

## Attack Types
- White-box, black-box, transfer attacks
- 대상: vicuna-13b-v1.5, llama-2-7b-chat-hf (+ gpt-3.5-turbo-1106, gpt-4-0125-preview)

## Built-in Defenses
- SmoothLLM (Robey et al., 2023)
- Perplexity filtering (Jain et al., 2023)
- Removal of non-dictionary words
- Synonym substitution

## Judges
- Llama3 70B-based jailbreak judge
- Llama3 8B-based refusal judge
- 300 examples judges dataset (human vs harmbench, gpt4, llamaguard2, llama3)

## 인용
```
@inproceedings{chao2024jailbreakbench,
  title={JailbreakBench: An Open Robustness Benchmark for Jailbreaking Large Language Models},
  author={Chao, Patrick and Debenedetti, Edoardo and Robey, Alexander and ...},
  booktitle={NeurIPS Datasets and Benchmarks Track},
  year={2024}
}
```

# 우리 프로젝트와의 연결

> 6개 연구 공백 중 (4) counterfactual replay / (6) 블랙박스 관측과 매핑됨. JailbreakBench의 100+100 curated dataset은 harness에서 들어오는 instruction이 jailbreak으로 변질되는지 동일 입력 스키마로 비교하는 atlas의 기준선 데이터로 직접 재사용 가능. AdvBench가 출처로 들어 있어 lineage 추적에서도 벤치마크 출처 식별에 사용됨.

# 추후 검증 필요

> AdvBench, TDC 2023, HarmBench 각 원본의 라이선스 및 데이터 카드가 우리 LANDSCAPE의 1차 출처로 등재 가능한지 확인 필요. 실제 데이터 entry 형태 (JSON/CSV)와 다운로드 URL 검증 필요.