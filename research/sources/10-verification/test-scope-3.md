---
url: https://aclanthology.org/2025.findings-naacl.197/
title: TestEval: Benchmarking Large Language Models for Test Case Generation
fetched_at: 2026-08-31
source_type: paper
relevance: test-scope
authors: Wenhan Wang, Chenyuan Yang, Zhijie Wang, Yuheng Huang, Zhaoyang Chu, Da Song, Lingming Zhang, An Ran Chen, Lei Ma
year: 2025
venue: Findings of the Association for Computational Linguistics: NAACL 2025
---

# TestEval: Benchmarking Large Language Models for Test Case Generation

## Abstract

For program languages, testing plays a crucial role in the software development cycle, enabling the detection of bugs, vulnerabilities, and other undesirable behaviors. To perform software testing, testers need to write code snippets that execute the program under test. Recently, researchers have recognized the potential of large language models (LLMs) in software testing. However, there remains a lack of fair comparisons between different LLMs in terms of test case generation capabilities. In this paper, we propose TestEval, a novel benchmark for test case generation with LLMs. We collect 210 Python programs from an online programming platform, LeetCode, and design three different tasks: overall coverage, targeted line/branch coverage, and targeted path coverage. We further evaluate 17 popular LLMs, including both commercial and open-source ones, on TestEval. We find that generating test cases to cover specific program lines/branches/paths is still challenging for current LLMs, indicating a lack of ability to comprehend program logic and execution paths.

## Comments

Pages: 3547–3562, Albuquerque, New Mexico. Association for Computational Linguistics.

## Subjects

Software Engineering; LLM Evaluation; Test Generation

## DOI

https://doi.org/10.18653/v1/2025.findings-naacl.197

## BibTeX

@inproceedings{wang-etal-2025-testeval,
    title = "{TestEval}: Benchmarking Large Language Models for Test Case Generation",
    author = "Wang, Wenhan and Yang, Chenyuan and Wang, Zhijie and Huang, Yuheng and Chu, Zhaoyang and Song, Da and Zhang, Lingming and Chen, An Ran and Ma, Lei",
    editor = "Chiruzzo, Luis and Ritter, Alan and Wang, Lu",
    booktitle = "Findings of the Association for Computational Linguistics: NAACL 2025",
    month = apr,
    year = "2025",
    pages = "3547--3562"
}

## 이 출처가 "테스트 범위 결정"과 관련된 이유
210개의 LeetCode Python 프로그램에 대해 3가지 작업(전체 커버리지, 특정 line/branch 커버리지, 특정 path 커버리지)으로 LLM의 테스트 생성 능력을 평가하는 TestEval 벤치마크를 제시. 테스트 범위가 "어디까지 깊게" 결정되어야 하는지(전체 vs line vs branch vs path)에 따른 LLM 능력 차이가 정량적으로 측정되며, "에이전트 테스트는 어떤 깊이까지 자동화할 수 있는가"를 결정할 때 직접 활용 가능한 표준 평가 도구다.
