---
url: https://docs.langchain.com/langsmith/log-llm-trace
title: Log LLM calls (LangSmith)
fetched_at: 2026-08-31
source_type: docs
relevance: reproducible-traces
authors: LangChain
year: 2026
venue: LangChain Docs
---

# Log LLM calls

When you call an LLM directly, outside of LangChain or a LangSmith supported integration, you need to provide specific metadata so that LangSmith can display token counts, calculate costs, and let you open the run in the Playground with the correct provider and model.

## Four requirements for a fully functional LLM trace

1. Set run_type="llm": Pass run_type="llm" to @traceable. Enables LLM-specific rendering, token/cost display.
2. Format inputs/outputs: Use OpenAI, Anthropic, or LangChain message format. Enables structured message rendering, Playground support.
3. Set ls_provider and ls_model_name: Pass both in metadata. Enables cost tracking, Playground model selection.
4. Provide token counts: Set usage_metadata on the run. Enables token counts and cost calculation.

## Messages format

When tracing a custom model or a custom input/output format, it must either follow the LangChain format, OpenAI completions format or Anthropic messages format.

The LangChain format is a list of messages containing the content of the conversation. Each message has a role (system, reasoning, user, assistant, tool) and content (list of typed dictionaries with type=text|image|file|audio|video|tool_call|server_tool_call|server_tool_result, etc.).

Examples for text/reasoning, tool calls, multimodal, server-side tool calls.

## Convert custom I/O formats into LangSmith compatible formats

If you're using a custom input or output format, you can convert it to a LangSmith compatible format using process_inputs/processInputs and process_outputs/processOutputs functions on the @traceable decorator or traceable function.

## Identify a custom model in traces

When using a custom model, set ls_provider (provider name like "openai", "anthropic") and ls_model_name (e.g., "gpt-5.4-mini", "claude-opus-4-8").

For custom streaming chat_model, you can reduce the outputs into the same format as the non-streaming version.

## Provide token and cost information

Token counts enable cost calculation, which LangSmith displays in the Tracing Projects UI. There are two ways to provide them:

- Set usage_metadata on the run tree: call get_current_run_tree() / getCurrentRunTree() inside your @traceable function and set the usage_metadata field.
- Return usage_metadata in the output: include usage_metadata as a top-level key in the dictionary your function returns.

Supported usage_metadata fields: input_tokens, output_tokens, total_tokens, input_token_details (cache_read, cache_creation, etc.), output_token_details (reasoning, audio, text, image). To send costs directly, include input_cost, output_cost, total_cost.

## Time-to-first-token

If you are using traceable or one of the SDK wrappers, LangSmith will automatically populate time-to-first-token for streaming LLM runs. However, if you are using the RunTree API directly, you will need to add a new_token event to the run tree.

## Related

- Custom instrumentation: core @traceable and RunTree patterns.
- Access the current run (span) within a traced function.
- Trace OpenAI applications.
- Trace Anthropic applications.
- Integrations overview.

## 출처가 "재현 가능한 실행 기록"과 관련된 이유

LangSmith의 trace는 (1) run_type/ls_provider/ls_model_name/usage_metadata·usage_metadata.token·usage_metadata.cost·usage_metadata.first_token_seconds·messages 구조화 입력, (2) @traceable decorator, trace context manager, RunTree API 세 가지 계측 경로, (3) process_inputs/process_outputs로 커스텀 포맷을 LangChain/OpenAI/Anthropic 형식으로 정규화한다. 이는 "동일한 메타데이터와 메시지 포맷으로 호출하면 동일한 trace가 재생된다"는 재현 가능 실행 기록의 본질을 명시한 사양이다.