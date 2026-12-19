# Raw snapshot — Hugging Face tokenizers library

- URL: https://github.com/huggingface/tokenizers
- fetched_at: 2026-08-25
- source_type: oss-repo
- recency: 2026 (11k stars, 2,012 commits)
- license: Apache 2.0

## Headline

"Fast State-of-the-Art Tokenizers optimized for Research and Production"

## Main features

- Train new vocabularies and tokenize (BPE, WordPiece, Unigram)
- "Extremely fast (both training and tokenization), thanks to the Rust implementation. Takes less than **20 seconds to tokenize a GB of text on a server's CPU**."
- Versatile, designed for research + production
- Normalization with alignment tracking (original text spans ↔ tokens)
- Truncate, pad, add special tokens

## Bindings

- Rust (native)
- Python (`pip install tokenizers`)
- Node.js
- Ruby (`ankane/tokenizers-ruby`)

## Quick example

```python
from tokenizers import Tokenizer
from tokenizers.models import BPE
from tokenizers.pre_tokenizers import Whitespace
from tokenizers.trainers import BpeTrainer

tokenizer = Tokenizer(BPE())
tokenizer.pre_tokenizer = Whitespace()
trainer = BpeTrainer(special_tokens=["[UNK]", "[CLS]", "[SEP]", "[PAD]", "[MASK]"])
tokenizer.train(files=[...], trainer=trainer)
output = tokenizer.encode("Hello, y'all!")
```

## Relation to tiktoken

- HF tokenizers: more general, supports many tokenizer types (BPE, WordPiece, Unigram), training pipeline, alignment tracking
- tiktoken: OpenAI-specific, fixed to OpenAI's BPE vocabularies, faster per-call but no training

## Project relevance

- Used by HuggingFace transformers, Sentence Transformers, most OSS model serving stacks
- Faster than tiktoken for batch tokenization across many models in a single process
- `tokenizers==0.13.2` is the comparison baseline in tiktoken's "3-6× faster" benchmark