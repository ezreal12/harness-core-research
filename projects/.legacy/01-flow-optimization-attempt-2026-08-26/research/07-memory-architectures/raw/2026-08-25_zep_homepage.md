# Raw snapshot: Zep homepage
- URL: https://www.getzep.com/
- Fetched: 2026-08-25
- Format: vendor-docs
- License: © Zep Software, Inc.

# Agent memory, at enterprise scale.

Memory of users, the business, and work done. Managed, governed, and served at scale.

## Memory Built on Context Graphs

Zep constructs the graph. Retrieve relevant, token-efficient context.

Any Source → Chat History, Business Data, User Interactions

People, things, and how they change. Context Lake: 1,402,891 active graphs. Types: USER, ORG, AGENT, DOMAIN.

## Introducing the Context Lake

Millions of context graphs, governed and served as one system. The data-lake pattern, applied to agent context. Powered by Zep's proprietary Context Graph Engine.

### Sub-200ms retrieval
- 10K graphs: p95 = 148ms
- 100K: 152ms
- 1M: 156ms
- 10M: 161ms
- 100M: 168ms

### Governed at the substrate
Authorization, retention, audit at substrate level.

### Provenance preserving
Every fact in the graph traces back to the source episode that produced it.

## Memory that understands when things change

When new information contradicts what's in the graph, Zep invalidates the old fact. Old facts stay as history. "Ask what's true now, or what was true on any past date."

## Memory patterns become Observations

Zep analyses the structure of the graph to surface Observations: patterns, recurrences, co-occurrences.

## Three Lines of Code

```python
# Add messages and get context in one call
response = client.thread.add_messages(
    thread_id=thread_id,
    messages=[Message(name="Jane", role="user", content="I'd like to upgrade my plan...")],
    return_context=True,
)

# Add business data to the user's graph
client.graph.add(
    user_id=user_id,
    type="json",
    data=json.dumps({"event": "plan_upgrade", "to": "pro", "mrr": 49}),
)

# Get relevant context
user_context = client.thread.get_user_context(thread_id=thread_id)
```

## Governance

- Attribute-based access control
- Retention policies (e.g., 30d window, legal hold)
- Audit and API logs

## Benchmark Results

| Benchmark | Accuracy | Retrieval latency | Context size |
| --- | --- | --- | --- |
| LoCoMo | 94.7% | 155 ms | 5,760 tokens |
| LongMemEval | 90.2% | 162 ms | 4,408 tokens |

## Deployment

- Cloud (SOC 2 Type II, HIPAA BAA)
- Cloud + Your Own Keys (BYOK)
- Bring Your Own Cloud (BYOC)

## Recognition

S&P Global Market Intelligence, April 2026: "We can easily see Zep becoming a de facto partner in this layer of the enterprise agent stack."