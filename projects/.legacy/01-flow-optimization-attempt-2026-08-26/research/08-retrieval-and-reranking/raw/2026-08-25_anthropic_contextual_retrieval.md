# Anthropic — Contextual Retrieval (Sep 2024)

URL: https://www.anthropic.com/news/contextual-retrieval
published: 2024-09-19
fetched_at: 2026-08-25

## Headline (verbatim)

> Contextual Retrieval uses two sub-techniques: Contextual Embeddings and
> Contextual BM25. This method can reduce the number of failed retrievals
> by 49% and, when combined with reranking, by 67%.

## Mechanism

A small LM (Claude 3 Haiku in their tests) is prompted with the chunk +
the whole document, and asked to produce a 50–100-token context string
describing the chunk. That string is prepended to the chunk **before
embedding** and **before BM25 indexing**.

```python
original_chunk = "The company's revenue grew by 3% over the previous quarter."
contextualized_chunk = "This chunk is from an SEC filing on ACME corp's
performance in Q2 2023; the previous quarter's revenue was $314 million.
The company's revenue grew by 3% over the previous quarter."
```

The Haiku prompt:

```
<document> {{WHOLE_DOCUMENT}} </document>
Here is the chunk we want to situate within the whole document
<chunk> {{CHUNK_CONTENT}} </chunk>
Please give a short succinct context to situate this chunk within the
overall document for the purposes of improving search retrieval of the
chunk. Answer only with the succinct context and nothing else.
```

## Cost

> Assuming 800 token chunks, 8k token documents, 50 token context
> instructions, and 100 tokens of context per chunk, the one-time cost to
> generate contextualized chunks is $1.02 per million document tokens.

The cost is *one-time* because the contextualization is computed at
ingestion, not per query. Anthropic recommends using prompt caching so
the whole document is not re-passed per chunk.

## Quantitative results

- Contextual Embeddings alone: top-20-chunk retrieval failure rate ↓ 35%
  (5.7% → 3.7%).
- Contextual Embeddings + Contextual BM25: ↓ 49% (5.7% → 2.9%).
- Above + Cohere reranker: ↓ 67% (5.7% → 1.9%).

> Embeddings+BM25 is better than embeddings on their own.
> Voyage and Gemini have the best embeddings of the ones we tested.
> Passing the top-20 chunks to the model is more effective than just the
> top-10 or top-5.
> Adding context to chunks improves retrieval accuracy a lot.
> Reranking is better than no reranking.
> All these benefits stack.

## Top-K choice

> Adding more chunks into the context window increases the chances that
> you include the relevant information. However, more information can be
> distracting for models so there's a limit to this. We tried delivering
> 5, 10, and 20 chunks, and found using 20 to be the most performant of
> these options.

## Rerank pipeline

> 1. Perform initial retrieval to get the top potentially relevant chunks
>    (we used the top 150);
> 2. Pass the top-N chunks, along with the user's query, through the
>    reranking model;
> 3. Using a reranking model, give each chunk a score based on its
>    relevance and importance to the prompt, then select the top-K chunks
>    (we used the top 20);
> 4. Pass the top-K chunks into the model as context to generate the
>    final result.

The 150 → 20 ratio is an explicit cap; the model context receives
final `K = 20` chunks.

## Compared approaches considered and rejected

- Generic document summaries per chunk — "very limited gains".
- Hypothetical Document Embedding (HyDE) — referenced.
- Summary-based indexing — "low performance".

## For axis 08 — what to take away

- A clean recipe for what travels into the model context: 20 chunks of
  ~800 tokens, each prefixed with ~100 tokens of contextual
  explanation, retrieved from a hybrid dense+sparse index, reranked
  with a cross-encoder.
- Contextualization is **ingestion-time**, not query-time. This is the
  only way to get the 49%/67% failure-rate drop without paying
  inference cost per turn.
- Top-K=20 is chosen empirically — 5/10 were inferior.