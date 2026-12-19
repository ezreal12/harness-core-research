# ToolBench / ToolLLM — raw snapshot

- URL: https://github.com/OpenBMB/ToolBench
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2023-2024 (ICLR'24 spotlight, StableToolBench 2024-03)
- license: Apache-2.0
- axis: 10

## Key facts
- Paper: ToolLLM (arXiv:2307.16789), ICLR'24 spotlight; StableToolBench (arXiv:2403.07714, March 2024)
- 3,451 tools / 16,464 APIs / 126,486 instances / 469,585 real API calls; avg 4.0 reasoning traces per instance
- Annotation method: **DFSDT (Depth-First Search Decision Tree)** — improves over CoT/ReACT on complex multi-tool instructions
- Models released: ToolLLaMA-2-7b-v2 (fine-tuned from LLaMA-2-7b)

## ToolEval (the actual benchmark component)
- "Following AlpacaEval to develop an efficient machine evaluator **ToolEval**, which incorporates two evaluation metrics:"
  - **Pass Rate**: "Calculates the proportion of successfully completing an instruction within limited OpenAI API calls."
  - **Win Rate (Preference)**: "Measured by comparing two answers (action sequences) for a given instruction. We pre-define a set of criteria for a better answer, which are organized as prompts for ChatGPT. We provide the test instruction and two candidate answers to the evaluator and obtain its preference."
- "To validate the reliability of ChatGPT evaluator in both pass rate and win rate, we sample among four different methods... to obtain solution pairs for 300 test instructions for each method. Then we engage humans to annotate..."
- **Human-auto agreement**: "Our ChatGPT evaluator demonstrates a high agreement of **87.1% in pass rate** and **80.3% in win rate** with human annotators."

## Unit of evaluation
- Per test instance (~200 sampled from each test set in {G1_instruction, G1_tool, G1_category, G2_category, G2_instruction, G3_instruction})
- Action sequence (list of tool calls + reasoning steps) is the artifact being judged

## Importance
- ToolEval was the **first widely-cited tool-use LLM-as-judge** evaluation
- Established template that subsequent work (MT-Bench, AlpacaEval 2.0) refined
- Demonstrates explicit human-vs-auto correlation reporting (a practice other benchmarks should adopt)

## Pass Rate sample results
| Method | Model | I1-Inst. | I1-Tool | I1-Cate. | I2-Inst. | I2-Cate. | I3-Inst. | Average |
|---|---|---|---|---|---|---|---|---|
| ReACT | ChatGPT | 41.5 | 44 | 44.5 | 42.5 | 46.5 | 22 | 40.2 |
| DFSDT | ChatGPT | 54.5 | 65 | 60.5 | 75 | 71.5 | 62 | 64.8 |
| DFSDT | ToolLLaMA-Retriever | 64 | 64 | 60.5 | 81.5 | 68.5 | 65 | 67.3 |
| DFSDT | GPT4 | 60 | 71.5 | 67 | 79.5 | 77.5 | 71 | 71.1 |
