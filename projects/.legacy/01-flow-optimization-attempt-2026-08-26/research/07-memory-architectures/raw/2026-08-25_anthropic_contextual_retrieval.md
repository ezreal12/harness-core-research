# Raw snapshot: Anthropic — Introducing Contextual Retrieval
- URL: https://www.anthropic.com/news/contextual-retrieval
- Fetched: 2026-08-25
- Format: blog (vendor)
- License: © Anthropic
- Published: 2024-09-19

# Introducing Contextual Retrieval

For an AI model to be useful in specific contexts, it often needs access to background knowledge. Developers typically enhance an AI model's knowledge using Retrieval-Augmented Generation (RAG). The problem is that traditional RAG solutions remove context when encoding information, which often results in the system failing to retrieve the relevant information from the knowledge base.

We outline a method that dramatically improves the retrieval step in RAG. The method is called **"Contextual Retrieval"** and uses two sub-techniques: **Contextual Embeddings and Contextual BM25**. This method can **reduce the number of failed retrievals by 49% and, when combined with reranking, by 67%**.

## A primer on RAG

For larger knowledge bases that don't fit within the context window, RAG is the typical solution:
1. Break down knowledge base into chunks (a few hundred tokens)
2. Embed chunks via embedding model
3. Store embeddings in vector DB
4. At runtime, find relevant chunks, add to prompt

BM25 (Best Matching 25) uses lexical matching — precise word/phrase matches. RAG combines embeddings + BM25 via rank fusion.

## The context conundrum in traditional RAG

Documents split into chunks for efficient retrieval — but individual chunks can lack sufficient context. Example: a chunk containing "The company's revenue grew by 3% over the previous quarter" without specifying which company or which quarter.

## Introducing Contextual Retrieval

Contextual Retrieval solves this problem by **prepending chunk-specific explanatory context to each chunk before embedding ("Contextual Embeddings") and creating the BM25 index ("Contextual BM25")**.

The contextual text, usually 50-100 tokens, is prepended to the chunk before embedding it and before creating the BM25 index.

## Performance results

- Contextual Embeddings reduced the top-20-chunk retrieval failure rate by **35%** (5.7% → 3.7%)
- Combining Contextual Embeddings and Contextual BM25 reduced the top-20-chunk retrieval failure rate by **49%** (5.7% → 2.9%)
- Adding reranking (Cohere): **67%** reduction (5.7% → 1.9%)

## Implementation prompt (Claude 3 Haiku)

```
<document>
{{WHOLE_DOCUMENT}}
</document>
Here is the chunk we want to situate within the whole document
<chunk>
{{CHUNK_CONTENT}}
</chunk>
Please give a short succinct context to situate this chunk within the overall document for the purposes of improving search retrieval of the chunk. Answer only with the succinct context and nothing else.
```

## Reranking

1. Initial retrieval to get top potentially relevant chunks (we used top 150)
2. Pass top-N through reranker
3. Select top-K (we used top 20)
4. Pass top-K into model as context

## Cost

Using prompt caching: **the one-time cost to generate contextualized chunks is $1.02 per million document tokens** (assuming 800-token chunks, 8k-token documents, 50-token context instructions, 100 tokens of context per chunk).