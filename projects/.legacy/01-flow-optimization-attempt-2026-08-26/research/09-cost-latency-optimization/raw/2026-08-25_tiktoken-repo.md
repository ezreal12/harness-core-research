# Raw snapshot — tiktoken (OpenAI BPE tokenizer)

- URL: https://github.com/openai/tiktoken
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026 (maintained, 19.1k stars, 79 commits visible)
- license: MIT

## Headline

"tiktoken is a fast **BPE** tokeniser for use with OpenAI's models."

## Public API

```python
import tiktoken
enc = tiktoken.get_encoding("o200k_base")
# or per model:
enc = tiktoken.encoding_for_model("gpt-4o")
```

## Encodings currently shipped

- `o200k_base` — current generation (GPT-4o, GPT-5)
- `cl100k_base` — GPT-4 / GPT-3.5-turbo
- `p50k_base` — Codex models
- `r50k_base` — GPT-3 (davinci)

## Performance claim

> "tiktoken is between **3-6× faster** than a comparable open source tokeniser"

(Benchmark: 1GB text, GPT-2 tokeniser, `tokenizers==0.13.2`, `transformers==4.24.0`, `tiktoken==0.2.0`.)

## Properties of BPE for the project

1. Reversible and lossless (text → tokens → text round-trip identity)
2. Works on arbitrary text (not restricted to training vocabulary)
3. Token sequence is shorter than the byte sequence (compression ratio ~4 bytes/token on average)
4. Common subwords (e.g., "ing") get their own tokens

## Extensibility

Two extension paths:
- Create an `Encoding` object directly and pass it around
- Use the `tiktoken_ext` plugin namespace (`ENCODING_CONSTRUCTORS` dict) to register with `tiktoken.get_encoding`

## Relevant to cost measurement

Vendor APIs (OpenAI, Anthropic) charge per input/output tokens. Token counting is necessary to:
- Predict cost before submission (no API call required)
- Attribute cost per message in a multi-turn trace
- Compare different encodings (different tokenizers count different costs for the same text)

## Cookbook reference

"Example code using `tiktoken` can be found in the OpenAI Cookbook: `How_to_count_tokens_with_tiktoken.ipynb`."