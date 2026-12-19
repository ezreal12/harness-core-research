# Lost in the Middle: How Language Models Use Long Contexts

- URL: https://arxiv.org/abs/2307.03172
- fetched_at: 2026-08-25
- source_type: paper
- recency: 2023 (pre-2024 but foundational — included as canonical reference)
- license: unknown (arXiv standard)
- axis: 02

## Key claims

**Authors: Nelson F. Liu, Kevin Lin, John Hewitt, Ashwin Paranjape, Michele Bevilacqua, Fabio Petroni, Percy Liang. arXiv:2307.03172. TACL 2023.**

### Abstract

> While recent language models have the ability to take long contexts as input, relatively little is known about how well they use longer context. We analyze the performance of language models on two tasks that require identifying relevant information in their input contexts: multi-document question answering and key-value retrieval. We find that performance can degrade significantly when changing the position of relevant information, indicating that current language models do not robustly make use of information in long input contexts. In particular, we observe that performance is often highest when relevant information occurs at the beginning or end of the input context, and significantly degrades when models must access relevant information in the middle of long contexts, even for explicitly long-context models.

### Key takeaways for context engineering

- Position of relevant information matters: beginning/end > middle (U-shaped curve)
- Affects both QA and key-value retrieval
- Holds for "explicitly long-context models"
- Motivates "putting the most important context at the edges" rather than in the middle

This paper is the canonical citation for the lost-in-the-middle phenomenon, repeatedly referenced by every subsequent long-context work.
