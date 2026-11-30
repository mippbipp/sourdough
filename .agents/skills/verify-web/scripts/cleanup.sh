#!/usr/bin/env bash
set -uo pipefail

root="$(git -C "$(dirname "$0")" rev-parse --show-toplevel)"
state="$root/.scratch/verify-web"
sid="$(cat "$state/stack.sid" 2>/dev/null || true)"

stack_pids() {
  ps -eo pid=,ppid=,sid= | awk -v sid="$sid" '
    { parent[$1] = $2; session[$1] = $3 }
    END {
      for (pid in parent) {
        for (p = pid; p > 1; p = parent[p]) {
          if (session[p] == sid) { print pid; break }
        }
      }
    }'
}

if [[ -n "$sid" ]]; then
  pids="$(stack_pids | paste -sd, -)"
  if [[ -n "$pids" ]]; then
    kill -TERM ${pids//,/ } 2>/dev/null
    for _ in $(seq 1 20); do
      ps -o pid= -p "$pids" >/dev/null 2>&1 || break
      sleep 0.5
    done
    ps -o pid= -p "$pids" >/dev/null 2>&1 && kill -KILL ${pids//,/ } 2>/dev/null
  fi
  rm -f "$state/stack.sid"
  echo "Stopped session $sid"
else
  echo "No stack recorded in $state/stack.sid"
fi

cd "$root"
PORTLESS_PORT=1355 PORTLESS_HTTPS=0 bunx portless proxy stop 2>&1 | tail -1
bunx portless prune 2>&1 | tail -1
echo "Evidence kept in $state/evidence/"
