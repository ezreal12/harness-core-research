# Langfuse — Sessions (vendor docs)
- fetched_at: 2026-08-25
- source_type: vendor-docs
- url: https://langfuse.com/docs/observability/features/sessions
- recency: 2026

## Sessions in Langfuse
"Many interactions with LLM applications span multiple traces and observations. `Sessions` in Langfuse are a special way to group these observations across traces together and see a simple **session replay** of the entire interaction."

## Mechanism
- Propagate a `sessionId` attribute across observations that span multiple traces.
- sessionId can be any US-ASCII string < 200 chars.
- All observations with the same sessionId will be grouped together including their enclosing traces.

## SDK pattern
```python
from langfuse import observe, propagate_attributes

@observe()
def process_request():
    with propagate_attributes(session_id="your-session-id"):
        result = process_chat_message()
        return result
```

## Session replay features
- "Publish a session to share with others as a public link"
- "Bookmark a session to easily find it later"
- "Annotate sessions by adding `scores` via the Langfuse UI"
- "Add `session-level` scores programmatically via SDK or API"

## Notes for axis 03
- Replay = "session replay" of entire interaction across traces.
- Sub-agent: cross-trace via sessionId — multi-agent orchestration is naturally captured.
- This is one of the few tools with explicit replay feature.
