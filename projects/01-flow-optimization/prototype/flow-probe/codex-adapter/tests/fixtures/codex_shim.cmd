@echo off
REM
REM fixtures/codex_shim.cmd - Windows shim for tests.
REM
REM When spawned as `codexBin`, the wrapper appends argv
REM `exec --json --prompt <text> <extras...>`. This shim forwards the
REM full argv to `node <mock_codex.mjs>` (path passed via the
REM `MOCK_CODEX_BIN` env var) and propagates the inner exit code so
REM non-zero failures surface to the wrapper.
REM

setlocal

if "%MOCK_CODEX_BIN%"=="" (
  echo codex_shim: MOCK_CODEX_BIN env var is required 1>&2
  exit /b 2
)

node "%MOCK_CODEX_BIN%" %*
exit /b %ERRORLEVEL%
