#!/usr/bin/env bash
set -euo pipefail

root="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
state="$root/.scratch/verify-web"
mkdir -p "$state"

if [[ -f "$state/stack.sid" ]] && ps -o sid= -s "$(cat "$state/stack.sid")" >/dev/null 2>&1; then
  echo "A stack is already running (session $(cat "$state/stack.sid")). Run cleanup.sh first." >&2
  exit 1
fi

cd "$root"
VERCEL_ENV=development \
  PORTLESS_PORT=1355 \
  PORTLESS_HTTPS=0 \
  CONVEX_AGENT_MODE=anonymous \
  setsid bun run dev --ui=stream >"$state/stack.log" 2>&1 </dev/null &

echo "$!" >"$state/stack.sid"
echo "Started session $! — log: $state/stack.log"
