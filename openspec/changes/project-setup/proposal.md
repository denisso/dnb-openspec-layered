# Proposal

## Why

The repo is a fresh Vite scaffold: it still contains the demo code (App.tsx
counter, hero images, `icons.svg`), has no styling framework, no test runner,
and no `src` layer folders. The game cannot be built or tested until the
scaffold is cleaned up and the tooling (Tailwind, Vitest, Testing Library,
jsdom) is wired in. This change turns the generated template into the empty
project structure the later game changes assume.

## What Changes

- Keep `src/App.tsx` as a minimal placeholder; strip the demo markup from it
  (do not delete the file).
- Remove the rest of the Vite demo code and unused assets: `src/App.css`,
  `src/assets/*`, `public/icons.svg`, the demo markup in `src/index.css`.
- Add Tailwind CSS 4 via the `@tailwindcss/vite` plugin and `lucide-react`
  for icons.
- Add Vitest, `@testing-library/react` and `jsdom` as dev dependencies
  (`@testing-library/jest-dom` is not used); add a `test` script
  `vitest run --passWithNoTests`.
- Put the Vitest test block in `vite.config.ts` using `defineConfig` from
  `vitest/config`; default test environment is `node`, with no separate
  `vitest.config.ts`. DOM tests opt in per-file with the
  `// @vitest-environment jsdom` directive comment.
- Add the empty layer folders `src/domain`, `src/hooks`, `src/components`
  (with `.gitkeep` so the empty dirs are tracked).
- Set Vite `base` to `/dnb-openspec-layered/` for GitHub Pages deployment.
- Keep the ESLint layer-boundary rules in `eslint.config.js` unchanged.

Out of scope: game logic, game UI, the deployment workflow.

## Capabilities

### New Capabilities

None. This is a tooling/scaffold change; it introduces no runtime behavior.

### Modified Capabilities

None. No existing spec's requirements change.

## Impact

- `package.json`: new dev dependencies (`@tailwindcss/vite`, `tailwindcss`,
  `lucide-react`, `vitest`, `@testing-library/react`, `jsdom`), the
  `lucide-react` runtime dependency, and a `test` script
  (`vitest run --passWithNoTests`). No `@testing-library/jest-dom`.
- `vite.config.ts`: adds the Tailwind plugin, `base`, and the Vitest test
  block (`defineConfig` from `vitest/config`, default environment `node`).
  No `vitest.config.ts` is created.
- `src/`: `App.tsx` becomes a minimal placeholder; `App.css`, `src/assets/*`,
  `public/icons.svg` removed; `index.css` trimmed to the Tailwind import;
  `main.tsx` renders the placeholder `App`.
- `src/domain/`, `src/hooks/`, `src/components/`: new empty folders with
  `.gitkeep`.
- `eslint.config.js`: unchanged (the boundary rules in `eslint.config.js`
  are preserved as-is).