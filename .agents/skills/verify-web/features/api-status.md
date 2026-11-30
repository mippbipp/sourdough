# API status

The home page shows whether the web app can reach its Convex backend. A green dot and `Connected` mean a live query round-trip succeeded.

## Sub-features

- `status-connected` shows `Connected` once the health query answers.
- `status-checking` shows `Checking...` while the query is in flight.
- `status-error` shows `Error` when the query answers with anything but `OK`.

## How to get to it (user POV)

- Open `http://sourdough.localhost:1355/`.
- Choose the `Home` link in the header from any page.

## Driving it with agent-browser

Preconditions:

- `scripts/doctor.sh` passes.

- **Open home.** Run `agent-browser --session <name> open http://sourdough.localhost:1355/`. The page title is `My App`, and a heading named `API Status` is present.
- **Wait for the round-trip.** Run `agent-browser --session <name> wait --text "Connected"`. It returns within 20 seconds.
- **Proof.** Run `agent-browser --session <name> get text section` and save the output. It reads `API Status` and `Connected`.

## Gotchas

- `Checking...` that never changes means the browser can't reach the backend. Check that `bunx dotenvx get VITE_CONVEX_URL -f .env.development` prints `http://127.0.0.1:3210`, and read the console with `agent-browser --session <name> console`. A loop of `WebSocket reconnected` lines means the URL points at a deployment that doesn't exist.
- `status-error` can't be reached without breaking the backend. Report it as not driven.
