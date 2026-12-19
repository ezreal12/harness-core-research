# LiveCodeBench — raw snapshot

- URL: https://livecodebench.github.io/
- fetched_at: 2026-08-25
- source_type: project-page
- recency: 2024 (March 2024 paper, ongoing updates)
- license: unknown
- axis: 10

## Key facts
- Paper: arXiv:2403.07974
- Authors: Naman Jain et al. (UC Berkeley, MIT, Cornell)
- Repo: github.com/LiveCodeBench/LiveCodeBench
- Data: huggingface.co/livecodebench

## Quotes
- "LiveCodeBench is a holistic and contamination-free evaluation benchmark of LLMs for code that continuously collects new problems over time."
- "Currently, LiveCodeBench hosts over three hundred high-quality coding problems published between May 2023 and February 2024."
- "LiveCodeBench annotates problems with release dates, and thus allows evaluating models on problems released during a specific time period."

## Four scenarios (per text on page)
- Code generation
- Self-repair (iterative fixing after seeing test errors)
- Test output prediction
- Code execution

## Key finding for this axis
- "We also find that models that perform well on HumanEval might be **overfitting on the benchmark**. Particularly, the models are separated into two clusters..."
- "models that perform well on HumanEval but lag behind on LCB-Easy. ... these are mostly fine-tuned variants of open access models."
- "We find that DeepSeek models exhibit a stark drop in performance on LeetCode problems released since September 2023, its release date, indicating that the earlier problems might be contaminated."

## Why important for evaluation methodology
- Adds **release-date filtering** to combat contamination — model only evaluated on problems released after its training cutoff
- Self-repair scenario adds a **multi-turn dimension** to code benchmarks (akin to MT-bench)
- Demonstrates that **benchmark results need temporal versioning** to remain valid
- Directly recommends cross-benchmarking: "we recommend the following leaderboards for measuring code LM ability on various coding tasks: EvalPlus, CruxEval, Chatbot Arena, BigCode Models, InfiCoder-Eval, TabbyML"
