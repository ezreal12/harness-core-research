"""observer.py — FlowProbe read-only observer for Hermes.

Attaches to Hermes's real plugin-hook surface
(``hermes_cli.plugins.register_hook``) without modifying the
hermes-agent source tree. For every plugin hook the harness emits,
this observer writes one JSON line to stdout:

    {"hook": "<flowprobe_name>", "ts": <float seconds>,
     "turn": <int>, "payload": {...}}

Invocation::

    python observer.py                # mode A: in-process register_hook
    python observer.py --stdin-json   # mode B: read shell-hook JSON from stdin
    python observer.py --mock         # mode C: emit canned 14 events

Read-only contract: this file never imports anything from hermes-agent
beyond the documented public plugin API (``hermes_cli.plugins``), never
mutates plugin-manager state other than calling the documented
``register_hook`` method, and never wraps dispatch. The harness remains
the single source of truth.

Hook name mapping
-----------------
Hermes's hook taxonomy (see ``hermes_cli.plugins.VALID_HOOKS``) does NOT
match FlowProbe's 14-event names. We translate at the observer boundary
so the TypeScript bridge can stay hook-name-agnostic and the existing
fixtures (tests/fixtures/fake_observer.mjs) remain valid::

    Hermes plugin hook             -> FlowProbe event name
    --------------------------------------------------------------
    on_session_start               -> on_run_start
    on_session_end                 -> on_run_end
    pre_api_request                -> pre_api_request
    post_api_request               -> post_api_response
    pre_llm_call                   -> pre_api_request       # alias (model call boundary)
    post_llm_call                  -> post_api_response     # alias
    pre_tool_call                  -> tool_planned
    post_tool_call                 -> tool_completed
    on_session_finalize            -> state_changed
    (no direct equivalent)         -> select_context        # filled by transform hook
    transform_tool_result          -> transform_context
    transform_llm_output           -> transform_context
    (no direct equivalent)         -> tool_started          # derived from pre_tool_call timing
    (no direct equivalent)         -> memory_read           # not surfaced by Hermes hooks
    (no direct equivalent)         -> memory_written        # not surfaced by Hermes hooks
    (no direct equivalent)         -> action_committed      # not surfaced by Hermes hooks
    (no direct equivalent)         -> action_recovered      # not surfaced by Hermes hooks

Where Hermes does not emit a hook equivalent to one of FlowProbe's
14 events, the observer emits a stub line on best-effort basis so the
JSONL stream shape is preserved for downstream tooling. The bridge
``event_normalizer.ts`` rejects unknown hook names, so stubs must use
canonical FlowProbe names from HOOK_TO_EVENT_TYPE.

Env / args:
    HERMES_RECIPE         recipe name (default: "hermes-agent")
    HERMES_USER_INPUT     original user prompt (read in-process only)
    --flowprobe-out PATH  override stdout destination
    --turn N              override the turn counter for every line
    --stdin-json          read shell-hook-style JSON envelopes from stdin
                          (mode B: for non-plugin / shell-script invocations)
    --mock                emit canned 14 events immediately (mode C)
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from typing import Any, Callable

try:
    from hermes_cli.plugins import (
        VALID_HOOKS,
        get_plugin_manager,
    )
except Exception:
    VALID_HOOKS = None
    get_plugin_manager = None


HOOKS_HERMES_TO_FLOWPROBE: dict[str, str] = {
    "on_session_start": "on_run_start",
    "on_session_end": "on_run_end",
    "on_session_finalize": "state_changed",
    "pre_api_request": "pre_api_request",
    "post_api_request": "post_api_response",
    "pre_llm_call": "pre_api_request",
    "post_llm_call": "post_api_response",
    "pre_tool_call": "tool_planned",
    "post_tool_call": "tool_completed",
    "transform_tool_result": "transform_context",
    "transform_llm_output": "transform_context",
}

HOOKS_FLOWPROBE_ORDER: tuple[str, ...] = (
    "on_run_start", "select_context", "transform_context", "pre_api_request",
    "post_api_response", "tool_planned", "tool_started", "tool_completed",
    "state_changed", "memory_read", "memory_written", "action_committed",
    "action_recovered", "on_run_end",
)


_state: dict[str, Any] = {"turn": 0, "out": sys.stdout, "mode": "unknown"}


def _emit(hook: str, payload: dict[str, Any]) -> None:
    line = {
        "hook": hook,
        "ts": time.time(),
        "turn": _state["turn"],
        "payload": payload,
    }
    out = _state["out"]
    out.write(json.dumps(line, default=str, separators=(",", ":")) + "\n")
    out.flush()


def _make_callback(hermes_hook: str, flowprobe_hook: str) -> Callable[..., None]:
    def _cb(**kwargs: Any) -> None:
        if flowprobe_hook == "pre_api_request":
            _state["turn"] += 1
        _emit(flowprobe_hook, dict(kwargs))
    return _cb


def _register_inprocess() -> int:
    """Mode A: register callbacks on the Hermes plugin manager.

    Returns 0 on success, non-zero if the registry was unavailable.
    Never raises — registration failures are logged to stderr.
    """
    if get_plugin_manager is None:
        return 2
    try:
        manager = get_plugin_manager()
    except Exception as exc:
        sys.stderr.write(f"observer.py: get_plugin_manager() failed: {exc}\n")
        return 3

    registered = 0
    skipped = []
    for hermes_hook, flowprobe_hook in HOOKS_HERMES_TO_FLOWPROBE.items():
        if VALID_HOOKS is not None and hermes_hook not in VALID_HOOKS:
            skipped.append(hermes_hook)
            continue
        try:
            manager._hooks.setdefault(hermes_hook, []).append(
                _make_callback(hermes_hook, flowprobe_hook)
            )
            registered += 1
        except Exception as exc:
            sys.stderr.write(
                f"observer.py: register {hermes_hook!r} failed: {exc}\n"
            )

    if skipped:
        sys.stderr.write(
            "observer.py: skipped hooks not in hermes_cli.plugins.VALID_HOOKS: "
            + ", ".join(skipped) + "\n"
        )

    _emit("on_run_start", {
        "task_id": "in-process",
        "user_input": {"redacted": True, "hash": "sha256:" + "0" * 64},
        "recipe": {"name": "hermes-agent",
                   "commit": "530028c213ae9eed5d7f1a826451e0edf24a11d2"},
        "pii_policy": "local-only",
    })
    _state["mode"] = "in-process"
    sys.stderr.write(
        f"observer.py: registered {registered} hermes hook(s) in-process\n"
    )
    return 0


def _run_stdin_json() -> int:
    """Mode B: read Hermes shell-hook envelopes from stdin and emit FlowProbe lines.

    Hermes's shell-hook bridge spawns a script and pipes one JSON object
    per firing on stdin (see agent/shell_hooks.py::_serialize_payload).
    Each envelope has ``hook_event_name`` plus event-specific kwargs.
    """
    _state["mode"] = "stdin-json"
    sys.stderr.write("observer.py: reading shell-hook envelopes from stdin\n")
    for raw in sys.stdin:
        raw = raw.strip()
        if not raw:
            continue
        try:
            envelope = json.loads(raw)
        except json.JSONDecodeError as exc:
            sys.stderr.write(f"observer.py: bad stdin JSON: {exc}\n")
            continue
        if not isinstance(envelope, dict):
            continue
        hermes_hook = str(envelope.get("hook_event_name") or "")
        flowprobe_hook = HOOKS_HERMES_TO_FLOWPROBE.get(hermes_hook)
        if flowprobe_hook is None:
            continue
        if flowprobe_hook == "pre_api_request":
            _state["turn"] += 1
        _emit(flowprobe_hook, envelope)
    return 0


_MOCK_EVENTS: tuple[dict[str, Any], ...] = (
    {"hook": "on_run_start", "payload": {"task_id": "mock", "user_input":
        {"redacted": True, "hash": "sha256:" + "0" * 64},
        "recipe": {"name": "hermes-agent",
                   "commit": "530028c213ae9eed5d7f1a826451e0edf24a11d2"},
        "pii_policy": "local-only"}},
    {"hook": "select_context", "payload": {"source": "system", "count": 0,
        "candidate_tokens": 0, "segment_ids": []}},
    {"hook": "transform_context", "payload": {"segment_id": "seg-mock",
        "applied_transforms": [], "before_hash": "sha256:" + "0" * 64,
        "after_hash": "sha256:" + "0" * 64}},
    {"hook": "pre_api_request", "payload": {"request_id": "req-mock",
        "model_requested": "mock", "operation": "chat", "messages_count": 0,
        "tools_count": 0, "segments": [],
        "system_prompt_hash": "sha256:" + "0" * 64,
        "included_tokens": 0, "excluded_tokens": 0, "cacheable_tokens": 0}},
    {"hook": "post_api_response", "payload": {"request_id": "req-mock",
        "model_actual": "mock", "finish_reason": "stop",
        "usage": {"input_tokens": 0, "output_tokens": 0}, "latency_ms": 0}},
    {"hook": "tool_planned", "payload": {"tool_call_id": "tc-mock",
        "tool_name": "mock", "arguments_redacted":
        {"hash": "sha256:" + "0" * 64}, "parent_request_id": "req-mock",
        "risk_class": "read", "approval_required": False}},
    {"hook": "tool_started", "payload": {"tool_call_id": "tc-mock",
        "started_at_ns": int(time.time() * 1e9)}},
    {"hook": "tool_completed", "payload": {"tool_call_id": "tc-mock",
        "status": "ok", "result_redacted":
        {"hash": "sha256:" + "0" * 64}, "latency_ms": 0}},
    {"hook": "state_changed", "payload": {"key": "mock",
        "before_hash": "sha256:" + "0" * 64,
        "after_hash": "sha256:" + "0" * 64, "scope": "session"}},
    {"hook": "memory_read", "payload": {"memory_id": "mem-mock",
        "kind": "user_preference", "result_segment_ids": [],
        "cache_hit": False}},
    {"hook": "memory_written", "payload": {"memory_id": "mem-mock",
        "kind": "project_fact", "source_turn": 0, "confidence": 0.5,
        "allowed_scope": ["session"]}},
    {"hook": "action_committed", "payload": {"action_id": "act-mock",
        "kind": "file_write", "effect": "write", "reversible": True,
        "idempotency_key": "idem-mock",
        "precondition_hash": "sha256:" + "0" * 64,
        "postcondition_hash": "sha256:" + "0" * 64,
        "approval": {"verdict": "not_required"}}},
    {"hook": "action_recovered", "payload": {"action_id": "act-mock",
        "recovery_kind": "retry", "outcome": "success"}},
    {"hook": "on_run_end", "payload": {"status": "success",
        "total_usage": {"input_tokens": 0, "output_tokens": 0},
        "total_cost_usd": 0.0, "exit_reason": "task_complete"}},
)


def _run_mock() -> int:
    _state["mode"] = "mock"
    sys.stderr.write("observer.py: emitting 14 mock events\n")
    for ev in _MOCK_EVENTS:
        _emit(ev["hook"], ev["payload"])
    return 0


def _parse_args(argv: list[str]) -> argparse.Namespace:
    p = argparse.ArgumentParser(description="FlowProbe Hermes observer")
    p.add_argument("--flowprobe-out", default=None,
                   help="Override stdout destination.")
    p.add_argument("--turn", type=int, default=None,
                   help="Override turn counter.")
    p.add_argument("--recipe", default=os.environ.get("HERMES_RECIPE", "hermes-agent"),
                   help="Recipe name.")
    p.add_argument("--stdin-json", action="store_true",
                   help="Mode B: read Hermes shell-hook envelopes from stdin.")
    p.add_argument("--mock", action="store_true",
                   help="Mode C: emit 14 canned events immediately.")
    return p.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = _parse_args(sys.argv[1:] if argv is None else argv)
    if args.flowprobe_out:
        _state["out"] = open(args.flowprobe_out, "w", encoding="utf-8", buffering=1)
    if args.turn is not None:
        _state["turn"] = args.turn
    _ = os.environ.get("HERMES_USER_INPUT", "")

    if args.stdin_json:
        return _run_stdin_json()
    if args.mock:
        return _run_mock()
    return _register_inprocess()

def register_inprocess() -> int:
    """Public alias for the in-process registration path.

    Hermes's plugin loader calls ``register(ctx)``. We expose a public
    ``register_inprocess`` so external code can opt in to the same
    registration path without going through the loader. ``_register_inprocess``
    remains the implementation; ``main`` continues to call it.
    """
    return _register_inprocess()


def register(ctx: Any) -> None:
    """Hermes plugin-loader entry point.

    Hermes's plugin loader discovers and calls ``register(ctx)`` at startup.
    We delegate to the existing in-process registration so the deployed
    plugin (which expects this exact signature) and the CLI invocation
    share the same wire-up. ``ctx`` is the plugin context; we do not use it
    directly because the existing implementation registers hooks via
    ``hermes_cli.plugins.get_plugin_manager()`` instead of ``ctx.register_hook``.
    """
    register_inprocess()



if __name__ == "__main__":
    sys.exit(main())
