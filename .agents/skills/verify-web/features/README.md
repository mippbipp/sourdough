# Sourdough web verification map

This directory is the maintained source for verifying what a user sees in `apps/web`. Read this index before driving the app, then use the matching feature file as the recipe.

## Baseline preconditions

- The stack is up from `scripts/launch.sh`, and `scripts/doctor.sh` passes.
- The app is at `http://sourdough.localhost:1355`, backed by the local Convex deployment at `http://127.0.0.1:3210`.
- Each run uses its own `agent-browser` session from `agent-browser session id --scope worktree --prefix verify-web`.
- Never drive a stack this run didn't start or doesn't find in `.scratch/verify-web/stack.sid`.

## Driving conventions

- Start each recipe from its preconditions.
- Find elements by ARIA role and accessible name.
- Name test data `verify <run-id>`, so a leftover row is easy to spot and nothing collides with the user's data.
- Remove the data a recipe created, through the app, before the run ends.

## Proof and skip reporting

- Capture the user action and the state after it, not only the final screen.
- UI proof is an ARIA snapshot, plus a screenshot for a visible state.
- Mutation proof is a second, read-only view of the stored value: `bunx convex run <module>:<function>` in `packages/backend`, or the page after a reload.
- Record the feature id and the entry point with every artifact.
- Report an unreachable path with the command you tried and the precondition that failed. A path you skipped is never reported as verified through another one.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph on the behavior a user sees. Then come four H2 sections, in this order:

1. `Sub-features`: short ids, one line each.
2. `How to get to it (user POV)`: every entry point a user has.
3. `Driving it with agent-browser`: starts with `Preconditions:`, then labeled bullets pairing each user action with the exact command and the result to observe.
4. `Gotchas`: traps that waste or invalidate a run.

Name only user paths, stable handles, required state, commands and proof. Keep implementation details out.

## Features

- [API status](./api-status.md) covers the home page's backend health indicator.
- [Todos](./todos.md) covers adding, completing and deleting a task, with stored-state proof.
- [Motion lab](./motion-lab.md) covers the dev-only lab page and the invite card's copy action.
