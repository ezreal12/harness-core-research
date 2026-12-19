# Anthropic — Define success criteria and build evaluations

- URL: https://platform.claude.com/docs/en/test-and-evaluate/develop-tests
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-2026 (Anthropic Claude platform)
- license: unknown
- axis: 10

## Key concepts
- Anthropic's official guidance positions eval as **a prerequisite for prompt iteration** — "Building a successful LLM-based application starts with clearly defining your success criteria and then designing evaluations to measure performance against them."

## SMART success criteria
- Specific
- Measurable (quantitative metrics: F1, BLEU, perplexity, accuracy, precision, recall; operational: response time, uptime; qualitative: Likert, expert rubrics)
- Achievable (target calibrated to frontier capability)
- Relevant (aligned to user's actual needs)
- Eight categories Anthropic lists: task fidelity, consistency, relevance/coherence, tone/style, privacy preservation, **context utilization**, latency, price

## Eval design principles
1. **Be task-specific**: design evals that mirror your real-world task distribution
2. **Automate when possible**: multiple-choice, string match, code-graded, LLM-graded
3. **Prioritize volume over quality**: "More questions with slightly lower signal automated grading is better than fewer questions with high-quality human hand-graded evals."

## Example evaluation recipes (with code)
- **Task fidelity (sentiment analysis)** — exact match against labeled 1,000 tweets
- **Consistency (FAQ bot)** — Sentence-BERT cosine similarity of paraphrased-question outputs
- **Relevance/coherence (summarization)** — ROUGE-L F1 against reference summaries
- **Tone and style (customer service)** — LLM-as-judge on a 1–5 Likert scale (best practice: "use a different model to evaluate than the model used to generate the evaluated output")

## Why this matters for our axis
- Anthropic (as a vendor) **explicitly enumerates "context utilization" as a separate evaluation criterion** from relevance/coherence — this maps directly to the "context quality vs answer quality" question
- Anthropic acknowledges that **LLM-graded evals are subject to biases** and prescribes using a different model family as the grader (echoing Zheng et al.'s self-enhancement bias mitigation)
- The "volume over quality" principle is a direct counter to small curated eval sets and aligns with how NIAH/RULER work (synthetic, scaled)
