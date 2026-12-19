# Raw snapshot — Toolformer (Schick et al. 2023)

- URL: https://arxiv.org/abs/2302.04761
- Fetched: 2026-08-25
- Source type: paper
- License: arXiv nonexclusive-distrib 1.0

## Bibliographic info
- arXiv:2302.04761 (cs.CL)
- Submitted: 9 Feb 2023 (v1)
- Authors: Timo Schick, Jane Dwivedi-Yu, Roberto Dessì, Roberta Raileanu, Maria Lomeli, Luke Zettlemoyer, Nicola Cancedda, Thomas Scialom

## Abstract (verbatim)
"Language models (LMs) exhibit remarkable abilities to solve new tasks from just a few examples or textual instructions, especially at scale. They also, paradoxically, struggle with basic functionality, such as arithmetic or factual lookup, where much simpler and smaller models excel. In this paper, we show that LMs can teach themselves to use external tools via simple APIs and achieve the best of both models. We introduce Toolformer, a model trained to decide which APIs to call, when to call them, what arguments to pass, and how to best incorporate the results into future token prediction. This is done in a self-supervised way, requiring nothing more than a handful of demonstrations for each API. We incorporate a range of tools, including a calculator, a Q\\&A system, two different search engines, a translation system, and a calendar. Toolformer achieves substantially improved zero-shot performance across a variety of downstream tasks, often competitive with much larger models, without sacrificing its core language modeling abilities."

## Key claim for axis 06
Toolformer inlines API calls as special tokens inserted into the LM's own text stream, then substitutes the result text into the continuation as ordinary tokens. There is no separate "tool role" — tool results are spliced back into the natural language context as text. This is the opposite design from OpenAI/Anthropic structured tool calls and is one of the two foundational positioning models.