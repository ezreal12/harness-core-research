# LongBench v1 + v2 — raw snapshot

- URL: https://github.com/THUDM/LongBench
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2024-2025 (LongBench ACL 2024, LongBench v2 Dec 2024 / ACL 2025)
- license: MIT
- axis: 10

## Key facts
- LongBench v2: arXiv:2412.15204 (ACL 2025); LongBench v1: arXiv:2308.14508 (ACL 2024)
- "LongBench v2 is designed to assess the ability of LLMs to handle long-context problems requiring deep understanding and reasoning across real-world multitasks."
- **Format**: 503 challenging **multiple-choice** questions across six task categories: single-doc QA, multi-doc QA, long in-context learning, long-dialogue history, code repo understanding, long structured data
- **Length**: 8k to 2M words (majority under 128k)
- **Difficulty**: Even human experts with search tools reach only 53.7% under 15-min time constraint
- "All in a multiple-choice question format for **reliable evaluation**" — explicit choice of MCQ to avoid free-form answer scoring variance
- Best direct-answer model: 50.1%; o1-preview with longer reasoning: 57.7%
- v2 supports `--cot` (chain-of-thought), `--no_context` (pure memorization), `--rag N` (RAG with top-N) — three evaluation modes that isolate context contribution
- 1.2k stars

## Quotes
- "All in a multiple-choice question format for reliable evaluation."
- "We employ both automated and manual review processes to maintain high quality and difficulty, resulting in human experts achieving only 53.7% accuracy under a 15-minute time constraint."
- "the best-performing model, when directly answers the questions, achieves only 50.1% accuracy. In contrast, the o1-preview model, which includes longer reasoning, achieves 57.7%, surpassing the human baseline by 4%."
- "These results highlight the importance of enhanced reasoning ability and scaling inference-time compute to tackle the long-context challenges in LongBench v2."

## Evaluation modes worth noting
- `--no_context` measures parametric knowledge — isolates context dependency
- `--rag N` measures retrieval effect — measures whether RAG can recover degraded long-context performance
- `--cot` measures reasoning effect on top of context retrieval
