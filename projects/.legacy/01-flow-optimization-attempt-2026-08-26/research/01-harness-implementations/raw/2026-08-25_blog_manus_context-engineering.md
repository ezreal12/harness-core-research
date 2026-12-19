# Manus — "Context Engineering for AI Agents: Lessons from Building Manus" (Yichao 'Peak' Ji, 2025-07-18)

- URL: https://manus.im/blog/Context-Engineering-for-AI-Agents-Lessons-from-Building-Manus
- fetched_at: 2026-08-25
- source_type: blog
- recency: 2025
- license: unknown (Manus proprietary)
- axis: 01-harness-implementations

## Key claims (verbatim where possible — this is the canonical axis-01 source)

Manus bet on **context engineering** rather than fine-tuning. They rewrote their framework four times.

### Principle 1: **Design around the KV-cache**

"If I had to choose just one metric, I'd argue that the **KV-cache hit rate is the single most important metric** for a production-stage AI agent. It directly affects both latency and cost."

Three practices:
1. Keep prompt prefix stable (no second-precision timestamps in system prompt).
2. Make context append-only (avoid modifying prior actions/observations; ensure deterministic JSON serialization).
3. Mark cache breakpoints explicitly.

Manus's input/output token ratio is **~100:1** (vs chat, which is closer to balanced). So prefilling cost dominates.

With Claude Sonnet: cached input = $0.30/MTok, uncached = $3/MTok — a 10x difference.

### Principle 2: **Mask, Don't Remove** (tool/action space)

MCP adds many tools, which explodes the action space. Don't dynamically add/remove tools mid-iteration because:
1. Tool definitions live near the front of the context → any change invalidates the KV-cache for all subsequent actions and observations.
2. Previous actions that referenced removed tools confuse the model.

Manus's fix: a **state machine** that masks token logits during decoding to constrain action selection, without modifying the tool definitions. Tool names have consistent prefixes (e.g., `browser_*`, `shell_*`) to enable group-based masking.

### Principle 3: **Use the File System as Context**

The file system is "unlimited in size, persistent by nature, and directly operable by the agent itself. The model learns to write to and read from files on demand — using the file system not just as storage, but as structured, externalized memory."

Compression is always **restorable**: web page content can be dropped as long as the URL is preserved; a document's contents can be omitted if its path remains.

### Principle 4: **Manipulate Attention Through Recitation**

Manus writes a `todo.md` file and constantly rewrites it. By reciting objectives into the end of the context, it pushes the global plan into the model's recent attention span, avoiding "lost-in-the-middle."

A typical Manus task requires ~50 tool calls.

### Principle 5: **Keep the Wrong Stuff In**

"Don't clean up failed actions. Leave the wrong turns in the context." Without evidence of failure, the model can't update its beliefs and will repeat mistakes.

### Principle 6: **Don't Get Few-Shotted**

If the context is full of similar action-observation pairs, the model mimics the pattern even when suboptimal. Manus introduces structured variation (different serialization templates, alternate phrasing, minor noise) to break the pattern.

## Architecture significance

This is the **single most-cited blog post** for the context-engineering movement. It establishes:
- KV-cache hit rate as the dominant metric for production harnesses.
- File system as externalized memory (the Letta/MemGPT idea, but operationalized).
- Append-only context as a cache stability requirement.
- Logit masking for action space control without invalidating cache.

## Notable for axis 01

This single post answers almost every axis-01 question with empirical detail. **Highest-priority source** for the project.