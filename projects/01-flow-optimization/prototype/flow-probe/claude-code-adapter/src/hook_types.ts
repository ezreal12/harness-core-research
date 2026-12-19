/*
 * hook_types.ts — TypeScript types for Claude Code hook payloads.
 *
 * Claude Code's CLI exposes its agent loop to third-party scripts via the
 * `~/.claude/settings.json` (or `<workspace>/.claude/settings.json`)
 * `hooks` configuration documented at:
 *   https://code.claude.com/docs/en/hooks
 *
 * Each hook receives a JSON object on stdin describing the event. The
 * script must exit 0 to allow the action (or print JSON to stdout on
 * `PreToolUse` / `UserPromptSubmit` to inject context / block).
 *
 * For FlowProbe purposes we are STRICTLY OBSERVATIONAL: we ignore any
 * stdout the hook emits. The adapter exits 0 unconditionally and never
 * sends `continue: false` / `decision: "block"` back to Claude Code.
 *
 * Every payload carries a COMMON BASE block:
 *   session_id, transcript_path, cwd, permission_mode, hook_event_name
 * plus optional context (env vars etc.). The hook-specific shapes below
 * mirror the public Claude Code docs as of 2026-08 and are kept
 * structurally loose (additional fields allowed) so minor upstream
 * additions do not break the adapter.
 */

export type SessionStartSource =
  | "startup"
  | "resume"
  | "clear"
  | "compact"
  | "fork";

export interface SessionStartInput {
  session_id: string;
  transcript_path: string;
  cwd: string;
  permission_mode: string;
  hook_event_name: "SessionStart";
  source: SessionStartSource;
  model?: string;
  agent_type?: string;
  env?: Record<string, string>;
}

export interface UserPromptSubmitInput {
  session_id: string;
  transcript_path: string;
  cwd: string;
  permission_mode: string;
  hook_event_name: "UserPromptSubmit";
  prompt: string;
  attachments?: unknown[];
  env?: Record<string, string>;
}

export interface PreToolUseInput {
  session_id: string;
  transcript_path: string;
  cwd: string;
  permission_mode: string;
  hook_event_name: "PreToolUse";
  tool_name: string;
  tool_input?: Record<string, unknown>;
  tool_call_id?: string;
  env?: Record<string, string>;
}

export interface PostToolUseInput {
  session_id: string;
  transcript_path: string;
  cwd: string;
  permission_mode: string;
  hook_event_name: "PostToolUse";
  tool_name: string;
  tool_input?: Record<string, unknown>;
  tool_response?: unknown;
  tool_call_id?: string;
  env?: Record<string, string>;
}

export interface PostToolUseFailureInput {
  session_id: string;
  transcript_path: string;
  cwd: string;
  permission_mode: string;
  hook_event_name: "PostToolUseFailure";
  tool_name: string;
  tool_input?: Record<string, unknown>;
  error?: string;
  is_interrupt?: boolean;
  tool_call_id?: string;
  env?: Record<string, string>;
}

export interface PreCompactInput {
  session_id: string;
  transcript_path: string;
  cwd: string;
  permission_mode: string;
  hook_event_name: "PreCompact";
  trigger: "manual" | "auto";
  custom_instructions?: string;
  env?: Record<string, string>;
}

export interface SessionEndInput {
  session_id: string;
  transcript_path: string;
  cwd: string;
  permission_mode: string;
  hook_event_name: "SessionEnd";
  reason: "clear" | "logout" | "prompt_input_exit" | "other";
  env?: Record<string, string>;
}

export interface NotificationInput {
  session_id: string;
  transcript_path: string;
  cwd: string;
  permission_mode: string;
  hook_event_name: "Notification";
  notification_type?: string;
  title?: string;
  message?: string;
  env?: Record<string, string>;
}

export interface StopInput {
  session_id: string;
  transcript_path: string;
  cwd: string;
  permission_mode: string;
  hook_event_name: "Stop";
  env?: Record<string, string>;
}

export interface SubagentStopInput {
  session_id: string;
  transcript_path: string;
  cwd: string;
  permission_mode: string;
  hook_event_name: "SubagentStop";
  agent_id: string;
  agent_type: string;
  agent_transcript_path?: string;
  env?: Record<string, string>;
}

export type ClaudeCodeHookInput =
  | SessionStartInput
  | UserPromptSubmitInput
  | PreToolUseInput
  | PostToolUseInput
  | PostToolUseFailureInput
  | PreCompactInput
  | SessionEndInput
  | NotificationInput
  | StopInput
  | SubagentStopInput;

/**
 * The closed set of hook names this adapter understands. Anything outside
 * this set is logged as a warning and dropped (the adapter never refuses
 * to process — it is strictly read-only and must not break Claude Code).
 */
export const SUPPORTED_HOOKS = [
  "SessionStart",
  "UserPromptSubmit",
  "PreToolUse",
  "PostToolUse",
  "PostToolUseFailure",
  "PreCompact",
  "SessionEnd",
  "Notification",
  "Stop",
  "SubagentStop",
] as const;

export type SupportedHookName = (typeof SUPPORTED_HOOKS)[number];

export function isSupportedHookName(name: unknown): name is SupportedHookName {
  return (
    typeof name === "string" &&
    (SUPPORTED_HOOKS as readonly string[]).includes(name)
  );
}
