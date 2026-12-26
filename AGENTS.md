# AGENTS.md

Dual N-Back game: a client-only React + TypeScript + Vite app.
Read [ARCHITECTURE.md](ARCHITECTURE.md) before adding or moving code.

## Commands
- `npm run dev`: dev server
- `npm run lint`: ESLint, including layer boundaries
- `npm run build`: type check and production build
- `npm test`: single test run (available after the `project-setup` change)

## Layers
- `src/domain/`: pure logic; imports only from domain; no React, browser APIs, randomness or clock
- `src/hooks/`: side effects; may import domain; no game rules
- `src/components/`: presentational; only `import type` from domain
- `src/App.tsx`: composition only

## Language
Code, comments, tests, commit messages and OpenSpec artifacts are in English.

## Boundaries
- Always: run lint, build and tests (when available) before finishing.
- Ask first: adding a dependency not listed in `openspec/config.yaml`.
- Never: disable lint rules or weaken tests to make checks pass; commit secrets; copy source code from the reference app.
