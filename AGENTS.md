# AGENTS.md

Dual N-Back game: a client-only React + TypeScript + Vite app.
Read [ARCHITECTURE.md](ARCHITECTURE.md) before adding or moving code.

## Commands
- `npm run dev`: dev server
- `npm run lint`: ESLint, including layer boundaries
- `npm run build`: type check and production build
- `npm test`: single test run (available after the `project-setup` change)
- `npm run format:check`: check formatting with prettier

## Layers
- `src/domain/`: pure logic; imports only from domain; no React, browser APIs, randomness or clock
- `src/hooks/`: side effects; may import domain; no game rules
- `src/components/`: presentational; only `import type` from domain
- `src/App.tsx`: composition only

## Language
Code, comments, tests, commit messages and OpenSpec artifacts are in English.

## Documentation
- Exported functions and classes have a short JSDoc describing the
  contract: rules, edge cases, side effects. No types in JSDoc, no
  restating the name. Inline comments explain why.

## Boundaries
- Always: run lint, build, tests and format:check (when available) before finishing.
- Ask first: adding a dependency not listed in `openspec/config.yaml`.
- Never: disable lint rules or weaken tests to make checks pass; commit secrets; copy source code from the reference app.
- Comments explain why, not what.

## OpenSpec workflow
Code changes go through OpenSpec, except trivial fixes the user asks to make directly.

- Use the OpenSpec skills: `openspec-explore`, `openspec-propose`,
  `openspec-apply-change`, `openspec-archive-change`.
- Get instructions from the CLI, do not invent the format:
  `openspec instructions <artifact> --change <name>`,
  `openspec instructions apply --change <name>`.
- Create changes with `openspec new change <name>`, never by creating folders manually.
- Check progress with `openspec status --change <name>`.
- Run `openspec validate <name> --strict` after writing or editing artifacts.
- Do not edit `openspec/specs/` directly; it is updated by sync/archive.
- After `propose`, stop and wait for approval before `apply`.
- Do not archive until the user confirms.
- If a command fails, report the error instead of working around it.
