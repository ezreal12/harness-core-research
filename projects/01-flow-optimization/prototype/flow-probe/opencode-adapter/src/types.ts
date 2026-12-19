/*
 * opencode-adapter/src/types.ts — internal types mirroring OpenCode's plugin SDK.
 *
 * OpenCode's `@opencode-ai/plugin` ships its own `Hooks` interface. This file
 * defines the same shapes locally so the adapter does not depend on
 * installing that npm package (constraint: no extra npm packages).
 *
 * Field shapes are sourced from
 *   https://github.com/anomalyco/opencode/blob/dev/packages/plugin/src/index.ts
 * and only include the hooks the FlowProbe adapter observes.
 */

export interface OpenCodeBunShell {
  (...strings: TemplateStringsArray): Promise<unknown>;
}

export interface OpenCodeProject {
  id: string;
  name?: string;
  [k: string]: unknown;
}

export interface OpenCodePluginInput {
  client: unknown;
  project: OpenCodeProject;
  directory: string;
  worktree: string;
  $: OpenCodeBunShell;
  experimental_workspace?: unknown;
  serverUrl?: URL;
}

export interface OpenCodeModel {
  providerID: string;
  modelID: string;
}

export type OpenCodeProviderSource = "env" | "config" | "custom" | "api";

export interface OpenCodeProviderContext {
  source: OpenCodeProviderSource;
  info: Record<string, unknown>;
  options: Record<string, unknown>;
}

export interface OpenCodePart {
  type: string;
  text?: string;
  [k: string]: unknown;
}

export interface OpenCodeUserMessage {
  id?: string;
  sessionID: string;
  role: "user";
  parts?: OpenCodePart[];
  [k: string]: unknown;
}

export interface OpenCodeMessageInfo {
  role: string;
  [k: string]: unknown;
}

export interface OpenCodeChatMessageInput {
  sessionID: string;
  agent?: string;
  model?: OpenCodeModel;
  messageID?: string;
  variant?: string;
}

export interface OpenCodeChatMessageOutput {
  message: OpenCodeUserMessage;
  parts: OpenCodePart[];
}

export interface OpenCodeChatParamsInput {
  sessionID: string;
  agent: string;
  model: OpenCodeModel;
  provider: OpenCodeProviderContext;
  message: OpenCodeUserMessage;
}

export interface OpenCodeChatParamsOutput {
  temperature: number;
  topP: number;
  topK: number;
  maxOutputTokens: number | undefined;
  options: Record<string, unknown>;
}

export interface OpenCodeChatHeadersInput {
  sessionID: string;
  agent: string;
  model: OpenCodeModel;
  provider: OpenCodeProviderContext;
  message: OpenCodeUserMessage;
}

export interface OpenCodeChatHeadersOutput {
  headers: Record<string, string>;
}

export interface OpenCodeToolBeforeInput {
  tool: string;
  sessionID: string;
  callID: string;
}

export interface OpenCodeToolBeforeOutput {
  args: unknown;
}

export interface OpenCodeToolAfterInput {
  tool: string;
  sessionID: string;
  callID: string;
  args: unknown;
}

export interface OpenCodeToolAfterOutput {
  title: string;
  output: string;
  metadata: unknown;
}

export interface OpenCodeMessagesTransformOutput {
  messages: Array<{
    info: OpenCodeMessageInfo;
    parts: OpenCodePart[];
  }>;
}

export interface OpenCodeSystemTransformInput {
  sessionID?: string;
  model: OpenCodeModel;
}

export interface OpenCodeSystemTransformOutput {
  system: string[];
}

export type OpenCodeRiskClass =
  | "read"
  | "write"
  | "send"
  | "purchase"
  | "delete"
  | "execute"
  | "network_egress";

export interface OpenCodeToolCallShape {
  id: string;
  name: string;
  args: unknown;
}

export type OpenCodeHookName =
  | "auth"
  | "chat.message"
  | "chat.params"
  | "chat.headers"
  | "tool.execute.before"
  | "tool.execute.after"
  | "experimental.chat.messages.transform"
  | "experimental.chat.system.transform";
