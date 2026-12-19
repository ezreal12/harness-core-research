# OpenAI OpenAPI spec repo
URL: https://github.com/openai/openai-openapi
fetched: 2026-08-25
source_type: oss-repo

## Repo summary

- Machine-readable OpenAPI 3.1 spec for the OpenAI REST API
- License: MIT
- Stars: ~2.5k, Forks: ~525
- Used to generate all official OpenAI SDKs (Python, TypeScript, .NET, Go, Java, Ruby)

## Why this matters for axis 11

The OpenAPI spec includes the `tools` parameter shape on the Responses API and Chat Completions API. The tool schema (`type: function`, `parameters: { type: object, properties, required }`) is what function-calling libraries parse.

→ This is the canonical schema source for OpenAI's tool descriptions. Any change in tool spec format shows up here.