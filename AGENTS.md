# AGENTS.md

Dual N-Back game: a client-only React + TypeScript + Vite app.
Read [ARCHITECTURE.md](ARCHITECTURE.md) before adding or moving code.

## Commands
- `npm run dev`: dev server
- `npm run lint`: ESLint, including layer boundaries
- `npm run build`: type check and production build (the root tsconfig has no files, so `tsc --noEmit` checks nothing here; type-check with `npm run build`)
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
- Exported functions and classes have JSDoc: a summary of 1-3 sentences,
  then contract notes only if not obvious from the code.
- Document every parameter with @param, and a non-void result with
  @returns. No types in JSDoc.
- Do not use "Rules:" or "Edge cases:" blocks and do not retell the
  implementation.

## Code style

- Exported functions and classes are declared with `export function` /
  `export class`, not `export const`. Non-exported helpers may be plain
  `const`.
- Comments explain why, not what.

## Boundaries
- Always: run lint, build, tests and format:check (when available) before finishing.
- Ask first: adding a dependency not listed in `openspec/config.yaml`.
- Never: disable lint rules or weaken tests to make checks pass; commit secrets; copy logic, structure or tests from the reference app. Class names and theme token values from the reference may be reused to match its look.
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

## Commits

Use Conventional Commits 1.0.0: `<type>(<scope>): <description>`

- type: feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert.
- scope: optional; the OpenSpec change name (e.g. `keyboard`) when the commit
  belongs to a change.
- description: English, imperative mood, lowercase first letter, no period,
  header up to 72 characters.
- body: optional, after a blank line; explain why, not what.
- breaking change: `!` after the type/scope and a `BREAKING CHANGE:` footer.
- One logical change per commit.

Examples:
- `feat(keyboard): add useKeyboard hook`
- `test(keyboard): cover all modifier and key pairs`
- `docs: move keyboard change to archive`
