# Motion lab

The motion lab is a dev-only page for tuning the invite card's motion with a DialKit panel. The invite card on it copies an invite link and swaps its label to `Copied`.

## Sub-features

- `lab-dev-only` shows the `Lab` link and page only in dev. Production returns 404.
- `lab-copy` copies the invite link and swaps the button label to `Copied`.
- `lab-replay` replays the card's entrance from the panel's `Replay entrance` button.

## How to get to it (user POV)

- Choose the `Lab` link in the header, in dev.
- Open `http://sourdough.localhost:1355/lab`.

## Driving it with agent-browser

Preconditions:

- `scripts/doctor.sh` passes.

- **Open the lab.** Run `agent-browser --session <name> open http://sourdough.localhost:1355/lab` and `wait --text "Motion lab"`. A heading named `Motion lab` and a button named `Copy invite link` are present.
- **Copy the link.** Run `find role button click --name "Copy invite link"`, then `wait --text "Copied"`. The button's text changes from `Copy link` to `Copied`, then back after a moment.
- **Replay the entrance.** Run `find role button click --name "Replay entrance"`. The card remounts. Record it with `agent-browser --session <name> record start` and `record stop` when the motion itself is under test, and check it per `agent-browser skills get modern-web-guidance`.

## Gotchas

- `clipboard read` fails with `NotAllowedError` in a fresh session, so the copied text can't be read back. Prove `lab-copy` by the `Copied` label alone, and say the clipboard contents weren't checked.
- `click` with a `role=button[name=...]` selector doesn't find the button. Use `find role button click --name ...` or a snapshot ref.
- `lab-dev-only` needs a production build to check the 404. The dev stack can't prove it.
