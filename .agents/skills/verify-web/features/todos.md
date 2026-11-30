# Todos

The Todos page lets a user add a task, mark it done, and delete it. Every change is stored in Convex and shows up live.

## Sub-features

- `todos-add` adds a task from the text box.
- `todos-add-empty` keeps `Add` disabled while the text box is empty or only spaces.
- `todos-toggle` marks a task done or not done, and strikes through a done task.
- `todos-delete` removes a task.
- `todos-empty` shows `No todos yet. Add one above!` when there are no tasks.

## How to get to it (user POV)

- Choose the `Todos` link in the header.
- Open `http://sourdough.localhost:1355/todos`.

## Driving it with agent-browser

Preconditions:

- `scripts/doctor.sh` passes.
- No task named `verify <run-id>` exists. Check with `bunx convex run todos:getAll` in `packages/backend`.

- **Open the page.** Run `agent-browser --session <name> open http://sourdough.localhost:1355/todos` and `wait --text "Todo List"`. A textbox named `Add a new task...` and a disabled `Add` button are present.
- **Add a task.** Run `fill <textbox ref> "verify <run-id>"` and `click <Add ref>`, then `wait --text "verify <run-id>"`. A checkbox named `verify <run-id>`, unchecked, and a `Delete todo` button appear, and the text box is empty.
- **Prove it was stored.** Run `bunx convex run todos:getAll` in `packages/backend`. It lists a row with `"text": "verify <run-id>"` and `"completed": false`.
- **Complete it.** Run `click <checkbox ref>`, then `wait --fn 'document.querySelector("[role=checkbox]")?.getAttribute("aria-checked")==="true"'`. The snapshot shows the checkbox `checked=true`, and `todos:getAll` shows `"completed": true`. Save a screenshot with `screenshot <evidence dir>/todos-03-completed.png` as the visible proof of the strike-through.
- **Delete it.** Run `click <Delete todo ref>`, then `wait --text "No todos yet"`. `todos:getAll` no longer lists the row.

## Gotchas

- Other tasks in the local backend change which refs belong to the row under test. Read the checkbox and `Delete todo` refs from the row named `verify <run-id>` in a fresh snapshot.
- The page has no error message when a toggle or delete fails. The UI just keeps the old state, so always confirm with `todos:getAll`.
- `fill` with only spaces leaves `Add` disabled. That is `todos-add-empty` working, not a broken click.
