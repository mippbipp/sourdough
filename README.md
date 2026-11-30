# sourdough

sourdough is starter turborepo template. React + TanStack Start frontend, Convex backend, Vercel hosting, Rust Cargo workspace for shared crates.

## Features

- **TypeScript** - For type safety and improved developer experience
- **TanStack Start** - SSR framework with TanStack Router
- **TailwindCSS** - Utility-first CSS for rapid UI development
- **Shared UI package** - shadcn/ui primitives live in `packages/ui`
- **Convex** - Reactive backend-as-a-service platform
- **Turborepo** - Optimized monorepo build system
- **Rust workspace** - Shared crates in `crates/*`, discovered by Turborepo as the `sourdough-rust` package

## Getting started

- Nix users: run `direnv allow` once so `.envrc` loads the flake toolchain and sets `VERCEL_ENV=development`.
- Everyone else: install [Bun](https://bun.com) 1.4 or later.
- The flake also provides the Rust toolchain (stable via rust-overlay, plus `cargo-edit`), so `cargo` and `rustc` are on `PATH` with no extra step.

```bash
bun install
```

## Environment setup

Shared env vars live in dotenvx-encrypted `.env.development` / `.env.production`
at the repo root. They are safe to commit; private keys stay in `.env.keys`
(gitignored — share it with collaborators out of band, once).

```bash
# point dev at a Convex dev deployment (defaults to the local backend)
bunx dotenvx set VITE_CONVEX_URL <dev-url> -f .env.development
# point prod at your Convex prod deployment
bunx dotenvx set VITE_CONVEX_URL <prod-url> -f .env.production
```

`VERCEL_ENV` selects the file (defaults to `development` via `.envrc`);
prefix any command with `bun run with-env` to inject decrypted values.

## Convex setup

The dev stack runs Convex locally, with no account. Start it with:

```bash
bun run dev
```

This starts the web app, the server and `convex dev` together. `convex dev` runs
a local backend at `http://127.0.0.1:3210`, which `.env.development` points the
app at, and keeps its data in `packages/backend/.convex/`. On a fresh clone it
creates that backend on the first run, with no Convex account; set
`CONVEX_AGENT_MODE=anonymous` if it asks you to log in. The web app is at
`https://sourdough.localhost:1355`: `.envrc` sets `PORTLESS_PORT=1355`, so the
portless proxy needs no sudo.

To use a Convex cloud dev deployment instead, run
`bun run --filter @sourdough/backend dev:setup`, then set `VITE_CONVEX_URL` in
`.env.development` to that deployment's URL.

## UI customization

React web apps in this stack share shadcn/ui primitives through `packages/ui`.

- Change design tokens and global styles in `packages/ui/src/styles/globals.css`
- Update shared primitives in `packages/ui/src/components/*`
- Adjust shadcn aliases or style config in `packages/ui/components.json` and `apps/web/components.json`

### Add more shared components

Run this from the project root to add more primitives to the shared UI package:

```bash
npx shadcn@latest add accordion dialog popover sheet table -c packages/ui
```

Import shared components like this:

```tsx
import { Button } from "@sourdough/ui/components/button";
```

### Add app-specific blocks

If you want to add app-specific blocks instead of shared primitives, run the shadcn CLI from `apps/web`.

### Tuning motion with DialKit

`bun run dev` serves a motion lab at `/lab`, linked from the header. It renders `InviteCard` next to a [DialKit](https://dialkit.dev) panel so you can tune its animation by eye. Production builds return 404 for `/lab` and leave DialKit and the lab page out of the bundle.

- `apps/web/src/components/invite-card-motion.ts` holds the shipped values. The panel's defaults come from it.
- `apps/web/src/lab/motion-lab.tsx` holds the panel and feeds live values to the component through its `motionValues` prop. The component never imports DialKit.

The loop: play the animation, adjust it in the panel, save a version per candidate, press Copy in the panel, and paste the result to your agent. The agent writes the values into `invite-card-motion.ts`. Press **Reset to code values** afterwards to check the panel matches the code. The panel persists to `localStorage` under `dialkit:invite-card`, so tuning survives reloads.

To tune another component, copy the pattern: a values module, an override prop, and a panel in the lab. The `dialkit` agent skill has the full workflow.

## Rust workspace

The repo root holds a virtual Cargo workspace. `Cargo.toml` sets `[workspace.metadata] name = "sourdough-rust"`. That name is the identity Turborepo uses in its package graph. This follows the upstream [Turborepo Rust guide](https://turborepo.dev/docs/guides/tools/rust). `turbo.jsonc` opts in with `experimentalCargoWorkspaces` and `experimentalTaskCommand`, so each crate shows up as a filterable package alongside the JS ones.

To add a crate, create `crates/<name>/Cargo.toml`, add shared deps to `[workspace.dependencies]` if other crates need them. Turborepo picks up the new crate with no `turbo.jsonc` change unless it needs custom inputs or outputs.

## Deployment

### Vercel services

- Target: web
- Config: `apps/web/vercel.ts` (typed IaC; edit here, not the dashboard)
- Runtime: Vercel Functions run on Bun (`bunVersion: "1.4.x"`). Nitro reads that setting and emits a `bun1.4.x` function.
- First CLI deploy only: `vercel link` (one-time, links this repo to the Vercel project)
- Preview deploy: `bun run deploy` (syncs `.env.development` to the Preview env, then deploys)
- Production deploy: `bun run deploy:prod` (syncs `.env.production` to the Production env, then deploys)

## Project structure

```txt
sourdough/
├── apps/
│   ├── web/         # Frontend application (React + TanStack Start)
├── packages/
│   ├── ui/          # Shared shadcn/ui components and styles
│   ├── backend/     # Convex backend functions and schema
│   ├── env/         # Shared environment-variable schemas
│   ├── config/      # Shared tsconfig.base.json
├── crates/
│   ├── macros/        # Proc-macro derives (DomainError)
│   ├── layered-error/ # LayeredError<D> domain vs system errors
├── tools/
│   ├── scripts/     # Repo tooling
```

## Available scripts

- `bun run dev`: Start all applications in development mode (env via dotenvx)
- `bun run build`: Build all applications
- `bun run ox` / `bun run ox:fix`: Lint + format check / autofix across JS (oxlint, oxfmt) and Rust (clippy, rustfmt) via Turbo
- `bun run clean`: Workspace `clean` tasks plus `git clean` of `node_modules`, `.turbo`, and Rust `target/`
- `bun run with-env`: Run a command with decrypted dotenvx env, e.g. `bun run with-env <cmd>`
- `bun run deploy`: Sync preview env, then create a Vercel preview deployment
- `bun run deploy:prod`: Sync production env, then deploy to Vercel production (the Vercel build pushes Convex functions)
