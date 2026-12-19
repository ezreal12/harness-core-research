# Helicone Sessions (session replay tooling)

- URL: https://docs.helicone.ai/features/sessions
- fetched_at: 2026-08-25
- source_type: vendor-docs
- recency: 2025-2026
- license: unknown (Helicone)
- axis: 12 — session-state-management

## Key passages for axis 12

### Sessions as replay grouping
> "When building AI agents or complex workflows, your application often makes multiple LLM calls, vector database queries, and tool calls to complete a single task. Sessions group these related requests together, letting you trace the entire agent flow from initial user input to final response in one unified view."

### Three required headers = session metadata
```
Helicone-Session-Id:   unique-session-id   // = thread_id analog
Helicone-Session-Path: /trace-path          // = hierarchical path, /parent/child/grandchild
Helicone-Session-Name: Session Name         // = human-readable grouping
```

### Path semantics: function not chronology
> "Think of session paths as conceptual groupings rather than chronological order. Requests with the same path represent the same 'type' of work, even if they happen at different times.
>
> Example: In a code review agent, all 'security check' requests get the same path (/review/security) whether they happen early or late in the analysis."

### Hierarchy
```
"/conversation"                    // Root level
"/conversation/initial_question"   // Child of conversation  
"/conversation/followup"          // Another child of conversation
"/conversation/followup/clarify"  // Child of followup
```

### Path design patterns
```typescript
// Workflow pattern - good for AI agents
"/task"  "/task/research"  "/task/research/web_search"  "/task/generate"

// Conversation pattern - good for chatbots
"/session" "/session/question_1" "/session/answer_1" "/session/question_2"

// Pipeline pattern - good for data processing
"/process" "/process/extract" "/process/transform" "/process/load"
```

### What Sessions can track
> "Sessions can group together all types of requests in your AI workflow:
> - LLM calls - OpenAI, Anthropic, and other model requests
> - Vector database queries - Embeddings, similarity searches, and retrievals
> - Tool calls - Function executions, API calls, and custom tools
> - Any logged request - Anything sent through Helicone's logging"

### Session ID guidelines
> "UUIDs (recommended). Why it matters: Same ID = requests get grouped together in the dashboard. Different IDs = separate sessions, even if they're related."
