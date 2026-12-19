# AlpacaEval — raw snapshot

- URL: https://github.com/tatsu-lab/alpaca_eval
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2024 (LC AlpacaEval paper arXiv:2404.04475)
- license: Apache-2.0 (code); CC BY NC 4.0 (data)
- axis: 10

## Key facts
- "**AlpacaEval 2.0 with length-controlled win-rates** has a spearman correlation of **0.98** with ChatBot Arena while costing less than $10 of OpenAI credits run and running in less than 3 minutes."
- Paper: arXiv:2404.04475 (Length-Controlled AlpacaEval)

## Three evaluation metrics per annotator
- **Human agreement** (%): leave-one-out cross-annotation accuracy on 650 instructions × 4 humans
- **Price** ($/1000 examples)
- **Time** (seconds/1000 examples)
- **Spearman / Pearson correlation** with overall human-ranked leaderboard
- **Bias**: agreement between most-likely human label and most-likely auto label (after taking mode of 4 samples)
- **Variance**: leave-one-out agreement of one annotation against mode of 3 others (within auto)
- **Proba. prefer longer**: probability the annotator prefers the longer output (>30 char diff)

## Annotator comparison table (key rows)
| Annotator | Human agreement | Price ($/1k) | Time (s/1k) | Spearman | Pearson | Bias | Variance | Pref. longer |
|---|---|---|---|---|---|---|---|---|
| alpaca_eval_gpt4 | 69.2 | 13.6 | 1455 | 0.97 | 0.93 | 28.4 | 14.6 | 0.68 |
| alpaca_eval_gpt4_turbo_fn | 68.1 | 5.5 | 864 | 0.93 | 0.82 | 30.2 | 15.6 | 0.65 |
| alpaca_eval_llama3_70b_fn | 67.5 | 0.4 | 209 | 0.90 | 0.86 | 32.3 | 8.2 | 0.79 |
| gpt4 (raw) | 66.9 | 12.5 | 1037 | 0.88 | 0.87 | 31.5 | 14.6 | 0.65 |
| humans | 65.7 | 300.0 | 36800 | 1.00 | 1.00 | 0.0 | 34.3 | 0.64 |
| longest (degenerate) | 62.2 | 0.0 | 0 | 0.27 | 0.56 | 37.8 | 0.0 | 1.00 |

## Key observations from the table
- Human annotators agree with each other only ~66% — establishes a ceiling for any auto-evaluator
- Length-control raises Spearman from 0.93 → 0.98 with Chatbot Arena
- Adding `gpt-4-turbo` as judge (vs. `gpt-4`) halves price; slightly lowers human agreement but improves cost-quality ratio
- Llama-3-70B as judge is the cheapest at $0.4/1k examples; ~67.5% human agreement — viable budget option
- "longest" baseline scores 62.2% — proves length bias is a measurable confounder
- 2k stars, 596 commits

## Length-control mechanism
- LC win rate: when converting a preference to win rate, subtract the contribution from length differential (logistic regression on length)
- "significantly decreasing length gameability"

## Win Rate definition
- "the win rate measures the fraction of time the model's output is preferred over the reference's outputs (test-davinci-003 for AlpacaEval and gpt4_turbo for AlpacaEval 2.0)"
- Pairwise comparison, with **output order randomization** to remove position bias
- If tied, both get 0.5
