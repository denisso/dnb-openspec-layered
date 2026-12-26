# Design

## Context

The repo is the default Vite + React + TypeScript template (see `src/App.tsx`,
`src/App.css`, `src/assets/*`, `public/icons.svg`). The OpenSpec config and
the ESLint boundary rules in `eslint.config.js` are already in place. The
game's later changes expect a clean `src/` split into `domain/`, `hooks/`,
`components/` plus a working `npm test` and Tailwind styling. This change only
prepares that scaffold; it does not add game behavior.

## Goals / Non-Goals

**Goals:**

- Keep `src/App.tsx` as a minimal placeholder; remove the rest of the demo
  scaffold (`App.css`, `assets/*`, `icons.svg`, demo markup in `index.css`).
- Make Tailwind CSS 4 available through the Vite plugin.
- Make `npm test` run the suite exactly once (no watch mode) and pass even
  with no tests (`--passWithNoTests`).
- Configure Vitest in `vite.config.ts` (no separate `vitest.config.ts`); the
  default environment is `node`, and DOM tests opt in per-file with
  `// @vitest-environment jsdom`.
- Create the layer folders so later changes can add modules without
  reorganizing.
- Configure `base` so the build is deployable to GitHub Pages under
  `/dnb-openspec-layered/`.

**Non-Goals:**

- Game logic, components, hooks, or any runtime behavior.
- The GitHub Actions / deployment workflow (a later change).
- Migrating the existing CSS to Tailwind components (only the framework is
  added; styling of the game comes later).

## Decisions

- **Tailwind via `@tailwindcss/vite` (Vite plugin), not PostCSS.** Vite 8
  already uses the plugin-based pipeline; the `@tailwindcss/vite` plugin is
  the documented Tailwind CSS 4 path and needs no PostCSS config. Alternative
  considered: PostCSS plugin — rejected because it adds a config file the
  plugin mode makes unnecessary.
- **`base: '/dnb-openspec-layered/'` in `vite.config.ts`.** GitHub Pages
  serves the site from a subpath (`/<repo>/`), so asset URLs and the script
  tag in `index.html` must be prefixed. Setting `base` makes Vite rewrite
  them at build time. Alternative considered: a `homepage` field in
  `package.json` — Vite ignores it, so `base` is the correct lever.
- **Vitest config lives in `vite.config.ts`, not a separate `vitest.config.ts`.**
  One config file means one source of truth for the Vite + Vitest pipeline.
  `defineConfig` is imported from `vitest/config` (not `vite`) so the `test`
  block is typed. Alternative considered: a separate `vitest.config.ts` —
  rejected to avoid splitting config across files.
- **Default test environment `node`; DOM tests opt in.** Hooks and
  components need a DOM, but the domain layer (and the empty scaffold) has no
  DOM tests. Defaulting to `node` keeps non-DOM tests fast and explicit; a
  DOM test opts in with the `// @vitest-environment jsdom` directive comment
  at the top of its file. Alternative considered: default `jsdom` for all
  tests — rejected because it would run plain domain tests in a DOM
  environment for no benefit.
- **`test` script is `vitest run --passWithNoTests`.** `vitest run` (not
  `vitest`) guarantees `npm test` executes once and exits, as the OpenSpec
  config requires; `--passWithNoTests` makes the empty scaffold pass before
  any test files exist.
- **Drop `@testing-library/jest-dom`.** Custom matchers are not needed for
  the scaffold; Testing Library queries alone are enough, and adding the
  matcher package would be an unused dependency.
- **Empty folders committed with `.gitkeep`.** Git does not track empty
  directories; a `.gitkeep` in each of `src/domain`, `src/hooks`,
  `src/components` keeps the layer structure visible and enforced by the
  boundary rules in `eslint.config.js` from day one.
- **Demo assets removed, `App.tsx` kept as a placeholder.** `src/App.css`,
  `src/assets/*`, `public/icons.svg` are deleted; `src/App.tsx` is reduced to
  a minimal placeholder so the app still renders and the file keeps its
  place for the later UI change.

## Risks / Trade-offs

- [Risk] Keeping `App.tsx` as a placeholder while removing `App.css` leaves a
  near-empty page. → Mitigation: the placeholder renders a simple element so
  the app still builds and renders; the blank state is expected and
  temporary.
- [Risk] `base` set for GitHub Pages breaks local `npm run dev` asset paths
  if misconfigured. → Mitigation: Vite handles `base` for both dev and build;
  verified by running `npm run build` in the last task.
- [Risk] Default `node` environment could surprise a future DOM test that
  forgets the opt-in directive. → Mitigation: the directive is cheap and
  explicit; the design doc and tasks state it, and the first component test
  will use it.
- [Risk] Adding dev dependencies could drift from the versions listed in
  `openspec/config.yaml`. → Mitigation: pin the same major versions and run
  `npm run lint` and `npm run build` to confirm the toolchain works.

## Migration Plan

This is a greenfield scaffold; there is no existing production behavior to
migrate. Steps: install dependencies, add the `test` script and the Vitest
block in `vite.config.ts`, remove demo files (keeping `App.tsx` as a
placeholder), add the config, create the layer folders, then run
`npm run lint`, `npm test`, `npm run build` to verify. Rollback is
`git revert` of the change commit.

## Open Questions

None. The scope is fully determined by the request and the existing
`openspec/config.yaml` stack list.