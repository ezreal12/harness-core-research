# Anthropic — "Contextual Retrieval" (RAG-flavored compaction)

- URL: https://www.anthropic.com/news/contextual-retrieval
- fetched_at: 2026-08-25
- source_type: blog (vendor engineering)
- recency: 2024-09
- license: © Anthropic
- axis: 04 (compression-of-chunks as a preprocessing step) and 08 (retrieval)

## Key claims
- "Contextual Retrieval" prepends chunk-specific explanatory context (50–100 tokens) to each chunk before embedding or BM25 indexing.
- Reduces top-20 retrieval failure rate by 49% (Contextual Embeddings + Contextual BM25), by 67% with reranking.
- "Sometimes the simplest solution is the best. If your knowledge base is smaller than 200,000 tokens (about 500 pages of material), you can just include the entire knowledge base in the prompt that you give the model, with no need for RAG or similar methods."
- Uses Claude 3 Haiku as the contextualizer (a small model to generate the prepend).
- Cost: $1.02 per million document tokens (with prompt caching) to generate contextualized chunks.

## For axis 04
- Demonstrates a *retrieval-time* compression: 50–100 tokens of LLM-generated context are prepended to each chunk, expanding the indexed form (and increasing storage/index size) but reducing downstream token count by improving retrieval precision.
- Cross-axis: this is the "RAG flavor" of compaction — relevant to axis 08 but is also a form of compression because the model only sees fewer chunks (top-20 with high precision instead of top-150).

## Verbatim method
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
