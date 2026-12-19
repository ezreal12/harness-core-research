#!/usr/bin/env bash
# 완전 격리 샌드박스. 전역 설정(omO/에이전트/권한/MCP)을 전부 차단한다.
# 사용: source tests/sandbox.sh && sb_new <이름>   ->  $SB_HOME, $SB_PROJ, oc() 제공
SB_ROOT="${SB_ROOT:-<HOME>/AppData/Local/Temp/rl-sandbox}"
sb_new () {
  local name="${1:-default}"
  SB_HOME="$SB_ROOT/$name/home"; SB_PROJ="$SB_ROOT/$name/proj"
  rm -rf "$SB_ROOT/$name"; mkdir -p "$SB_HOME/.config/opencode" "$SB_PROJ/.opencode/agent"
  cat > "$SB_HOME/.config/opencode/opencode.json" <<'EOF'
{
  "$schema": "https://opencode.ai/config.json",
  "model": "MiniMax/MiniMax-M3",
  "small_model": "MiniMax/MiniMax-M3",
  "provider": {
    "MiniMax": {
      "npm": "@ai-sdk/anthropic",
      "name": "MiniMax",
      "options": { "baseURL": "https://api.minimax.io/anthropic/v1", "apiKey": "{env:MINIMAX_API_KEY}" },
      "models": { "MiniMax-M3": { "name": "MiniMax M3", "limit": { "context": 1000000, "output": 524288 } } }
    }
  }
}
EOF
  printf '{ "$schema": "https://opencode.ai/config.json", "model": "MiniMax/MiniMax-M3" }\n' > "$SB_PROJ/opencode.jsonc"
  export SB_HOME SB_PROJ
}
oc () { ( cd "$SB_PROJ" && HOME="$SB_HOME" USERPROFILE="$SB_HOME" opencode "$@" ); }
sb_assert_clean () {
  local n
  n=$(oc debug config 2>&1 | python -c "
import sys,json;raw=sys.stdin.read();i=raw.find('{')
c=json.loads(raw[i:])
print(len(c.get('agent') or {}), len(c.get('plugin') or []), len(c.get('mcp') or {}))" 2>/dev/null)
  echo "$n"
}
