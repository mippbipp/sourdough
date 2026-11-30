#!/usr/bin/env bash
set -uo pipefail

root="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
state="$root/.scratch/verify-web"
web_url="http://sourdough.localhost:1355/"
failed=0

check() {
  if eval "$2" >/dev/null 2>&1; then
    echo "ok    $1"
  else
    echo "fail  $1"
    failed=1
  fi
}

port_pid() {
  ss -ltnpH "sport = :$1" 2>/dev/null | grep -oE 'pid=[0-9]+' | head -1 | cut -d= -f2
}

# portless gives each app server its own session, so ownership is ancestry, not session id.
descends_from_session() {
  local pid="$1" sid="$2"
  while [[ -n "$pid" && "$pid" -gt 1 ]]; do
    [[ "$(ps -o sid= -p "$pid" | tr -d ' ')" == "$sid" ]] && return 0
    pid="$(ps -o ppid= -p "$pid" | tr -d ' ')"
  done
  return 1
}

web_app_pid() {
  local port
  port="$(cd "$root" && PORTLESS_PORT=1355 bunx portless list 2>/dev/null |
    grep -oE 'http://sourdough\.localhost:1355 +-> +localhost:[0-9]+' | grep -oE '[0-9]+$')"
  [[ -n "$port" ]] && port_pid "$port"
}

sid="$(cat "$state/stack.sid" 2>/dev/null || true)"
if [[ -z "$sid" ]]; then
  for port in 1355 3210; do
    if [[ -n "$(port_pid "$port")" ]]; then
      echo "fail  port $port is in use by a stack this skill did not start"
      exit 1
    fi
  done
  echo "fail  no stack recorded in $state/stack.sid; run launch.sh"
  exit 1
fi

check "session $sid is alive" "ps -o sid= -s $sid"
check "the backend on port 3210 belongs to session $sid" "descends_from_session \"\$(port_pid 3210)\" $sid"
check "sourdough.localhost routes to an app server from session $sid" "descends_from_session \"\$(web_app_pid)\" $sid"
check "log shows Convex functions ready" "grep -q 'Convex functions ready' '$state/stack.log'"
check "local backend answers healthCheck:get" \
  "curl -sf -X POST http://127.0.0.1:3210/api/query -H 'content-type: application/json' -d '{\"path\":\"healthCheck:get\",\"args\":{},\"format\":\"json\"}' | grep -q '\"value\":\"OK\"'"
check "web app answers at $web_url" "[[ \"\$(curl -s -o /dev/null -w '%{http_code}' $web_url)\" == 200 ]]"

exit "$failed"
