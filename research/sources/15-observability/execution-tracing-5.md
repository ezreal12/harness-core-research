---
url: https://docs.arize.com/phoenix/tracing/llm-traces
title: Overview: Tracing (Arize Phoenix)
fetched_at: 2026-08-31
source_type: docs
relevance: execution-tracing
authors: Arize AI
year: 2026
venue: Arize Phoenix Docs
---

# Overview: Tracing

Phoenix traces AI applications via OpenTelemetry and has first-class integrations with LlamaIndex, LangChain, OpenAI, and others.

LLM tracing records the paths taken by requests as they propagate through multiple steps or components of an LLM application. For example, when a user interacts with an LLM application, tracing can capture the sequence of operations, such as document retrieval, embedding generation, language model invocation, and response generation to provide a detailed timeline of the request's execution.

Tracing is a helpful tool for understanding how your LLM application works. Phoenix offers comprehensive tracing capabilities that are not tied to any specific LLM vendor or framework. Phoenix accepts traces over the OpenTelemetry protocol (OTLP) and supports first-class instrumentation for a variety of frameworks (LlamaIndex, LangChain, DSPy), SDKs (OpenAI, Bedrock, Mistral, Vertex), and languages (Python, TypeScript, etc.).

Using Phoenix's tracing capabilities can provide important insights into the inner workings of your LLM application. By analyzing the collected trace data, you can identify and address various performance and operational issues and improve the overall reliability and efficiency of your system.

## Capabilities exposed via traces

- Application Latency: Identify and address slow invocations of LLMs, Retrievers, and other components within your application, enabling you to optimize performance and responsiveness.
- Token Usage: Gain a detailed breakdown of token usage for your LLM calls, allowing you to identify and optimize the most expensive LLM invocations.
- Runtime Exceptions: Capture and inspect critical runtime exceptions, such as rate-limiting events, that can help you proactively address and mitigate potential issues.
- Retrieved Documents: Inspect the documents retrieved during a Retriever call, including the score and order in which they were returned to provide insight into the retrieval process.
- Embeddings: Examine the embedding text used for retrieval and the underlying embedding model to allow you to validate and refine your embedding strategies.
- LLM Parameters: Inspect the parameters used when calling an LLM, such as temperature and system prompts, to ensure optimal configuration and debugging.
- Prompt Templates: Understand the prompt templates used during the prompting step and the variables that were applied, allowing you to fine-tune and improve your prompting strategies.
- Tool Descriptions: View the descriptions and function signatures of the tools your LLM has been given access to in order to better understand and control your LLM's capabilities.
- LLM Function Calls: For LLMs with function call capabilities (e.g., OpenAI), you can inspect the function selection and function messages in the input to the LLM, further improving your ability to debug and optimize your application.

## Features

- Projects: Organize traces into separate projects for different applications.
- Sessions: Group related traces into conversations and user sessions.
- Annotations: Add feedback, labels, and scores to your traces.
- Metrics: Monitor latency, token usage, and error rates.

## Next steps

- Quickstart: Send your first traces to Phoenix.
- Concepts: Learn how traces and spans work.
- How-To Guides: Step-by-step tutorials for common tasks.
- Add Metadata & Tags: Enrich traces with custom attributes for filtering and analysis.
- Integrations: Connect LangChain, LlamaIndex, Anthropic, and 20+ frameworks.
- Manual Instrumentation: Add custom spans with decorators and wrappers.
- Run Evaluations: Score your traces with LLM-as-a-judge evaluators.
- Advanced Setup: Configure batching, gRPC, headers, and more.

## 출처가 "전체 실행 흐름 추적"과 관련된 이유

Arize Phoenix는 OpenTelemetry(OTLP) 기반의 오픈소스 트레이싱 백엔드로, LangChain/LlamaIndex/DSPy/OpenAI/Bedrock/Mistral/Vertex 등 20+ 프레임워크 자동 계측과 Python/TypeScript SDK를 제공한다. 단순 트레이싱에 더해 sessions, annotations, metrics, evaluations를 결합해 "에이전트 한 번 실행의 흐름"을 latency·token·retrieved docs·embedding·prompt templates·tool definitions·function call 단위로 분해할 수 있다. open-source로 자체 호스팅 가능한 OpenTelemetry 호환 트레이서이기 때문에 vendor-neutral 트레이싱 설계의 기준으로 인용하기 적합하다.