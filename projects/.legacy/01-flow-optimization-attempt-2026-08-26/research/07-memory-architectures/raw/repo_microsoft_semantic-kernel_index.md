# Raw snapshot: microsoft/semantic-kernel (OSS repo)
- URL: https://github.com/microsoft/semantic-kernel
- Fetched: 2026-08-25
- Format: oss-repo
- License: MIT
- Stars: 28.5k, Forks: 4.7k

# Semantic Kernel

> **Semantic Kernel is now Microsoft Agent Framework!** Microsoft Agent Framework (MAF) is the enterprise‑ready successor to Semantic Kernel. Microsoft Agent Framework is now available at version 1.0 as a production-ready release.

Semantic Kernel is a model-agnostic SDK that empowers developers to build, orchestrate, and deploy AI agents and multi-agent systems. Whether you're building a simple chatbot or a complex multi-agent workflow, Semantic Kernel provides the tools you need with enterprise-grade reliability and flexibility.

## Key Features

- Model Flexibility: Connect to any LLM with built-in support for OpenAI, Azure OpenAI, Hugging Face, NVidia
- Agent Framework: Build modular AI agents with access to tools/plugins, **memory**, and planning capabilities
- Multi-Agent Systems: Orchestrate complex workflows with collaborating specialist agents
- Plugin Ecosystem: Extend with native code functions, prompt templates, OpenAPI specs, or Model Context Protocol (MCP)
- Vector DB Support: Azure AI Search, Elasticsearch, Chroma
- Multimodal Support: text, vision, audio
- Local Deployment: Ollama, LMStudio, ONNX
- Process Framework: structured workflow approach
- Enterprise Ready: built for observability, security, stable APIs

## Quickstart example — Python

```python
from semantic_kernel.agents import ChatCompletionAgent
from semantic_kernel.connectors.ai.open_ai import AzureChatCompletion

agent = ChatCompletionAgent(
    service=AzureChatCompletion(),
    name="SK-Assistant",
    instructions="You are a helpful assistant.",
)

response = await agent.get_response(messages="Write a haiku about Semantic Kernel.")
```

## Multi-agent example — Python

```python
billing_agent = ChatCompletionAgent(service=AzureChatCompletion(), name="BillingAgent", ...)
refund_agent = ChatCompletionAgent(service=AzureChatCompletion(), name="RefundAgent", ...)
triage_agent = ChatCompletionAgent(
    service=OpenAIChatCompletion(),
    name="TriageAgent",
    instructions="Evaluate user requests and forward them ...",
    plugins=[billing_agent, refund_agent],
)
```

## Migration

Semantic Kernel → Microsoft Agent Framework. Migration guide: https://learn.microsoft.com/en-us/agent-framework/migration-guide/from-semantic-kernel

## Note on Memory

Semantic Kernel historically exposed memory abstractions via `KernelMemory` / `VolatileMemoryStore` connectors. As of the 1.0 successor (Microsoft Agent Framework), the memory surface has been reworked. **First-party concept page for memory was not accessible via webfetch (404)** — see "unverified" notes.