# OpenAI — Conversation state

- URL: https://platform.openai.com/docs/guides/conversation-state
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025
- license: © OpenAI
- axis: 02 (also relevant to axes 04, 07, 12)

## Key claims

### Manually manage conversation state

> While each text generation request is independent and stateless, you can still implement multi-turn conversations by providing additional messages as parameters to your text generation request.

By using alternating `user` and `assistant` messages, you capture the previous state of a conversation in one request to the model.

### OpenAI APIs for conversation state

**Conversations API** — works with Responses API to persist conversation state as a long-running object with its own durable identifier. After creating a conversation object, you can keep using it across sessions, devices, or jobs.

> Conversations store items, which can be messages, tool calls, tool outputs, and other data.

**`previous_response_id`** — chains responses and creates a threaded conversation.

### Data retention

> Response objects are saved for 30 days by default. ... Conversation objects and items in them are not subject to the 30 day TTL.

### Managing the context window

> The context window is the maximum number of tokens that can be used in a single request. This max tokens number includes input, output, and reasoning tokens.

> For `/responses` with `context_management` and `compact_threshold`, see Server-side compaction. For explicit compaction control, see Standalone compact endpoint.

### Key context-engineering insight

The OpenAI platform now treats the conversation object as the unit of context persistence and the compaction item as the unit of cross-window continuity. The application is responsible for assembling the input items into each `/responses` call and for choosing manual vs server-side compaction.
