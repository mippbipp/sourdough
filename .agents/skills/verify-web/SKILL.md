---
name: verify-web
description: "Drive sourdough's web app in a real browser with agent-browser against a local Convex backend, and capture proof. Use to verify a change a user can see in apps/web, or to reproduce a web bug."
---

# Verify web

Launch the whole dev stack against a local, anonymous Convex backend, drive `apps/web` with `agent-browser`, and keep the evidence. All paths are relative to the repository root. Run each step from this skill's folder, or give the scripts their full path.

One stack runs per checkout, because the local Convex backend always takes ports 3210 and 3211. A second checkout or worktree waits until the first stops.

## Launch

1. Run `scripts/doctor.sh`. When it reports a port in use by a stack this skill didn't start, stop and ask the user: the stack belongs to someone else.
2. Start the stack in the background with `scripts/launch.sh`. It runs the root `bun run dev` with these settings:
   - `PORTLESS_PORT=1355` and `PORTLESS_HTTPS=0`, so the URL is plain HTTP on a port no other server holds.
   - `CONVEX_AGENT_MODE=anonymous`, so `convex dev` runs a local backend with no Convex account. The first run downloads the backend binary into `~/.cache/convex/` and writes `packages/backend/.env.local`, which git ignores. `.env.development` points the app at that backend.

   It writes the log to `.scratch/verify-web/stack.log` and the process session id to `.scratch/verify-web/stack.sid`.
3. The stack is ready when `scripts/doctor.sh` passes. That means the log shows `Convex functions ready`, `healthCheck:get` returns `OK` from the local backend, and `http://sourdough.localhost:1355/` answers 200.

## Doctor

`scripts/doctor.sh` only reads. It checks that:
- the session in `stack.sid` is alive;
- the local backend on 3210, and the app server portless routes `sourdough.localhost` to, both descend from that session;
- the local backend answers `healthCheck:get`;
- the web URL answers.

Run it first whenever something looks off.

## Drive

Get the browser session once with `agent-browser session id --scope worktree --prefix verify-web`, and pass it as `--session <name>` on every call.

- The app is at `http://sourdough.localhost:1355`. The header links are `Home`, `Todos` and, in dev only, `Lab`.
- Find elements by role and accessible name, either from `snapshot -i` refs or with `find role <role> click --name "<name>"`.
- Wait for text that proves the state, with `wait --text "<text>"`. `networkidle` never settles here, because the Convex WebSocket stays open.
- Read stored data from a second view with `bunx convex run <module>:<function>` in `packages/backend`, which targets the local backend while the stack is up.
- For motion, overlays, images, theming or layout shift, also apply `agent-browser skills get modern-web-guidance`. Where ui-sdk ships the component, keep ui-sdk's implementation and take only that guide's browser checks.

The features and their recipes are in `features/README.md`.

## Evidence

Save proof under `.scratch/verify-web/evidence/<run-id>/`, which survives cleanup.

- Capture the action and the state after it: an ARIA snapshot (`snapshot -i > <file>.aria.txt`) after each step, and a screenshot for a visible state with `screenshot <absolute path>.png`. Without a path, the screenshot lands in `~/.agent-browser/tmp/`.
- Prove every mutation from a second view: the stored row from `bunx convex run`, or the page after a reload.
- Drive the real user path. Calling a mutation with `convex run` sets up data or reads it back; it never proves a user path.
- Record the feature id and the entry point beside each artifact.

## Cleanup

1. Close the browser with `agent-browser --session <name> close`.
2. Delete the data the run created through the app, as the feature recipe says.
3. Run `scripts/cleanup.sh`. It stops the session in `stack.sid` and every process descended from it, including the app servers portless starts in their own sessions. Then it stops the portless proxy on 1355 and prunes stale routes. The local backend's data in `packages/backend/.convex/` stays for the next run, and the evidence directory stays too.
