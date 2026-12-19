---
url: https://arxiv.org/abs/2310.06770
title: "SWE-bench: Can Language Models Resolve Real-World GitHub Issues?"
fetched_at: 2026-08-31
source_type: arxiv
relevance: success-criteria
authors: Carlos E. Jimenez, John Yang, Alexander Wettig, Shunyu Yao, Kexin Pei, Ofir Press, Karthik Narasimhan
year: 2023
venue: arXiv (ICLR 2024)
---

# SWE-bench: Can Language Models Resolve Real-World GitHub Issues?

**arXiv:2310.06770** (cs.CL) — 마지막 갱신 v3 2024-11-11

## Abstract

언어 모델은 이를 효과적으로 평가할 수 있는 능력을 이미 앞질렀지만, 미래 개발을 위해서는 그 능력의 최전선을 연구하는 것이 필수적이다. 저자들은 실제 소프트웨어 엔지니어링이 차세대 언어 모델을 평가하기 위한 풍부하고 지속 가능하며 도전적인 테스트베드라고 본다. 이를 위해 SWE-bench를 도입한다. 이는 12개의 인기 있는 Python 저장소에서 실제 GitHub 이슈와 그에 해당하는 풀 리퀘스트에서 가져온 2,294개의 소프트웨어 엔지니어링 문제로 구성된 평가 프레임워크이다. 코드베이스와 해결해야 할 이슈 설명이 주어지면, 언어 모델은 이슈를 해결하기 위해 코드베이스를 편집하는 작업을 한다. SWE-bench에서 이슈를 해결하는 것은 종종 여러 함수, 클래스, 그리고 파일에 걸친 변경을 동시에 이해하고 조정해야 하며, 실행 환경과의 상호작용, 매우 긴 컨텍스트 처리, 그리고 전통적인 코드 생성을 훨씬 넘어서는 복잡한 추론이 필요하다.

평가 결과, 최첨단 독점 모델과 저자들이 미세 조정한 SWE-Llama 모두 가장 단순한 이슈만 해결할 수 있었다. 최고의 성능을 보인 Claude 2는 단 1.96%의 이슈만 해결할 수 있었다. SWE-bench에서의 진보는 더 실용적이고, 지능적이며, 자율적인 LM으로 향하는 발걸음을 나타낸다.

## 핵심 평가 설계 (성공 기준 측면)

- **데이터 구성**: 12개의 인기 Python 저장소에서 가져온 실제 GitHub 이슈와 PR에서 추출
- **태스크 정의**: 주어진 코드베이스와 이슈 설명을 바탕으로 패치를 생성하여 이슈를 해결하도록 요구
- **성공 판정**: PR에서 추출된 unit test가 통과하는지로 판단
  - **FAIL_TO_PASS 테스트**: 솔루션 적용 후 통과해야 하는 테스트 (이슈가 실제로 해결되었음을 검증)
  - **PASS_TO_PASS 테스트**: PR 적용 전후 모두 통과해야 하는 테스트 (기존 기능이 손상되지 않았음을 검증)
- **주요 메트릭**: "% Resolved" — 이슈를 성공적으로 해결한 인스턴스의 비율

## 관련 데이터

- 데이터, 코드, 리더보드: https://www.swebench.com
- ICLR 2024 채택

## 이 출처가 "작업 성공 기준 설계"와 관련된 이유

SWE-bench는 실제 GitHub 이슈 해결이라는 자율 에이전트의 핵심 작업을 정의하면서, 그 성공을 단위 테스트의 통과 여부로 명확히 정의한다. 즉 이슈가 해결되었는지(FAIL_TO_PASS)와 회귀가 발생하지 않았는지(PASS_TO_PASS)의 두 가지 기준을 동시에 만족해야 성공으로 간주한다. 이는 "어떤 작업이 성공했다고 판단할 것인가"라는 본 주제의 핵심 질문에 대한 가장 유명한 정례 중 하나이다.

## 인용

BibTeX:
```
@inproceedings{jimenez2024swebench,
  title={SWE-bench: Can Language Models Resolve Real-World GitHub Issues?},
  author={Jimenez, Carlos E and Yang, John and Wettig, Alexander and Yao, Shunyu and Pei, Kexin and Press, Ofir and Narasimhan, Karthik},
  booktitle={ICLR},
  year={2024}
}
```
