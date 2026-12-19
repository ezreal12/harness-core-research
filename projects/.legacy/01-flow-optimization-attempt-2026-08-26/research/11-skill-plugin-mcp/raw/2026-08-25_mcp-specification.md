# MCP Specification (modelcontextprotocol.io/specification)
URL: https://modelcontextprotocol.io/specification/2025-06-18
fetched: 2026-08-25
source_type: oss-spec / official

> Fetched via webfetch (markdown). Spec revision 2025-06-18.

## Overview

MCP provides a standardized way for applications to:
* Share contextual information with language models
* Expose tools and capabilities to AI systems
* Build composable integrations and workflows

The protocol uses JSON-RPC 2.0 messages to establish communication between:
* Hosts: LLM applications that initiate connections
* Clients: Connectors within the host application
* Servers: Services that provide context and capabilities

MCP takes some inspiration from the Language Server Protocol (LSP), which standardizes how to add support for programming languages across a whole ecosystem of development tools. In a similar way, MCP standardizes how to integrate additional context and tools into the ecosystem of AI applications.

## Base Protocol

* JSON-RPC message format
* Stateful connections
* Server and client capability negotiation

## Features

Servers offer any of the following features to clients:
* Resources: Context and data, for the user or the AI model to use
* Prompts: Templated messages and workflows for users
* Tools: Functions for the AI model to execute

Clients may offer the following features to servers:
* Sampling: Server-initiated agentic behaviors and recursive LLM interactions
* Roots: Server-initiated inquiries into uri or filesystem boundaries to operate in
* Elicitation: Server-initiated requests for additional information from users

## Additional Utilities

* Configuration
* Progress tracking
* Cancellation
* Error reporting
* Logging

## Security and Trust & Safety (key principles)

1. User Consent and Control — explicit consent before data access / operations
2. Data Privacy — explicit consent before exposing user data to servers
3. Tool Safety — descriptions of tool behavior considered untrusted unless from trusted server; explicit user consent before invoking
4. LLM Sampling Controls — explicit user approval for any sampling request

## Implementation Guidelines

Implementors SHOULD:
1. Build robust consent and authorization flows
2. Provide clear documentation of security implications
3. Implement appropriate access controls and data protections
4. Follow security best practices
5. Consider privacy implications in their feature designs