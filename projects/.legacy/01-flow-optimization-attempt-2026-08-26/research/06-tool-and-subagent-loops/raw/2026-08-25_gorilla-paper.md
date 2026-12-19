# Raw snapshot — Gorilla (Patil et al. 2023)

- URL: https://arxiv.org/abs/2305.15334
- Fetched: 2026-08-25
- Source type: paper
- License: CC BY 4.0 (arXiv)

## Bibliographic info
- arXiv:2305.15334 (cs.CL)
- Submitted: 24 May 2023 (v1)
- Authors: Shishir G. Patil, Tianjun Zhang, Xin Wang, Joseph E. Gonzalez
- Project: https://gorilla.cs.berkeley.edu

## Abstract (verbatim)
"Large Language Models (LLMs) have seen an impressive wave of advances recently, with models now excelling in a variety of tasks, such as mathematical reasoning and program synthesis. However, their potential to effectively use tools via API calls remains unfulfilled. This is a challenging task even for today's state-of-the-art LLMs such as GPT-4, largely due to their inability to generate accurate input arguments and their tendency to hallucinate the wrong usage of an API call. We release Gorilla, a finetuned LLaMA-based model that surpasses the performance of GPT-4 on writing API calls. When combined with a document retriever, Gorilla demonstrates a strong capability to adapt to test-time document changes, enabling flexible user updates or version changes. It also substantially mitigates the issue of hallucination, commonly encountered when prompting LLMs directly. To evaluate the model's ability, we introduce APIBench, a comprehensive dataset consisting of HuggingFace, TorchHub, and TensorHub APIs. The successful integration of the retrieval system with Gorilla demonstrates the potential for LLMs to use tools more accurately, keep up with frequently updated documentation, and consequently increase the reliability and applicability of their outputs."

## Key claim for axis 06
Gorilla positions tool specs as retrieved context — the model consumes documentation retrieved from a vector store and emits an API call as a structured program (typically Python). It is the canonical reference for "tool spec as retrieval result rather than system message" — relevant to MCP and tool search patterns.