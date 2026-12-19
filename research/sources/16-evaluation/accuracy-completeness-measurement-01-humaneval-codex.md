---
url: https://arxiv.org/abs/2107.03374
title: "Evaluating Large Language Models Trained on Code"
fetched_at: 2026-08-31
source_type: arxiv
relevance: accuracy-completeness-measurement
authors: Mark Chen, Jerry Tworek, Heewoo Jun, Qiming Yuan, Henrique Ponde de Oliveira Pinto, Jared Kaplan, Harri Edwards, Yuri Burda, Nicholas Joseph, Greg Brockman, Alex Ray, Raul Puri, Gretchen Krueger, Michael Petrov, Heidy Khlaaf, Girish Sastry, Pamela Mishkin, Brooke Chan, Scott Gray, Nick Ryder, Mikhail Pavlov, Alethea Power, Lukasz Kaiser, Mohammad Bavarian, Clemens Winter, Philippe Tillet, Felipe Petroski Such, Dave Cummings, Matthias Plappert, Fotios Chantzis, Elizabeth Barnes, Ariel Herbert-Voss, William Hebgen Guss, Alex Nichol, Alex Paino, Nikolas Tezak, Jie Tang, Igor Babuschkin, Suchir Balaji, Shantanu Jain, William Saunders, Christopher Hesse, Andrew N. Carr, Jan Leike, Josh Achiam, Vedant Misra, Evan Morikawa, Alec Radford, Matthew Knight, Miles Brundage, Mira Murati, Katie Mayer, Peter Welinder, Bob McGrew, Dario Amodei, Sam McCandlish, Ilya Sutskever, Wojciech Zaremba
year: 2021
venue: arXiv (now widely cited)
---

# Evaluating Large Language Models Trained on Code

**arXiv:2107.03374** (cs.LG) — 2021-07-07 제출, v2 2021-07-14

## Codex와 HumanEval의 소개

저자들은 공개 GitHub 코드에서 미세 조정된 GPT 언어 모델인 Codex를 소개하고 그 Python 코드 작성 능력을 연구한다. 별도의 프로덕션 버전의 Codex가 GitHub Copilot을 구동한다.

### HumanEval
저자들이 출시한 새로운 평가 세트로, docstring에서 프로그램을 합성하는 **기능적 정확성**을 측정한다.
- 164개의 손으로 작성된 프로그래밍 문제
- 각 문제에는 docstring(함수 시그니처, docstring, 본문, 유닛 테스트)이 포함된다
- 모델이 docstring을 보고 함수 본문을 생성하면, 사전 정의된 유닛 테스트가 통과하는지 확인

### 주요 결과
- Codex는 HumanEval 문제의 **28.8%**를 해결
- GPT-3는 **0%**, GPT-J는 **11.4%**를 해결
- **반복 샘플링**이 놀라울 정도로 효과적: 100개 샘플 per 문제로 **70.2%** 해결

## 정확성 측정 방법론의 핵심 개념

### pass@k 메트릭
- 모델이 k개의 코드 샘플을 생성하고 그 중 하나라도 통과하면 성공으로 간주
- 단일 샘플의 정확성을 넘어 **"여러 번 시도 중 적어도 한 번 맞출 확률"**을 측정
- 이는 모델의 잠재적 능력을 더 잘 포착한다
- 함수 본문 생성과 같이 출력이 다변량인 작업에서 특히 유용

### 신뢰성 있는 측정의 중요성
저자들은 모델의 한계를 주의 깊게 조사했다:
- 긴 연산 체인을 설명하는 docstring의 어려움
- 변수에 연산 바인딩의 어려움

### 코드 생성 모델의 영향
- GitHub Copilot의 기반 기술
- 안전한 코드 생성을 위한 보안, 경제적 영향 논의

## 측정 도구로서의 HumanEval의 의의

- **기능적 정확성** 측정: 단순히 출력이 그럴듯한지(perplexity)가 아니라 실제로 실행했을 때 옳은 동작을 하는지를 측정
- **밀폐된 평가**: 외부 라이브러리 없이 표준 라이브러리만으로 해결 가능하도록 설계
- **휴먼 큐레이션**: 연구자가 직접 작성하고 검증하여 품질 보장

## 이 출처가 "정확성·완결성 측정"과 관련된 이유

이 논문은 pass@k 메트릭을 코드 생성 평가의 표준으로 확립했다. 정확성을 측정할 때 단순한 정답/오답 이분법이 아니라, **다중 샘플을 통한 잠재적 능력의 측정**이라는 새로운 패러다임을 제시했다. 이는 후에 SWE-bench, tau-bench 등의 평가에서도 채택된 핵심 측정 방법론이다. 또한 HumanEval은 LLM의 코드 생성 능력을 측정하는 가장 널리 쓰이는 벤치마크 중 하나가 되었으며, 이후 BigCodeBench, LiveCodeBench 등으로 확장되었다.

## 인용

BibTeX:
```
@article{chen2021codex,
  title={Evaluating Large Language Models Trained on Code},
  author={Chen, Mark and Tworek, Jerry and Jun, Heewoo and others},
  journal={arXiv preprint arXiv:2107.03374},
  year={2021}
}
```
