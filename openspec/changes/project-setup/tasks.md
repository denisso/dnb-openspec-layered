# Tasks

## 1. Install dependencies and add the test script

- [x] 1.1 Add `@tailwindcss/vite`, `tailwindcss` and `lucide-react` (runtime dependency) to `package.json` and run `npm install`; verify `node_modules` resolves the new packages.
- [x] 1.2 Add `vitest`, `@testing-library/react`, `@testing-library/dom` (peer of `@testing-library/react`) and `jsdom` to `package.json` (do not add `@testing-library/jest-dom`) and run `npm install`; verify `npx vitest --version` resolves.
- [x] 1.3 Add the `test` script `"vitest run --passWithNoTests"` to `package.json`; verify `npm test` is recognized as a script and the `vitest` binary resolves. This task runs before any task that calls `npm test`.

## 2. Configure Vite and Vitest

- [x] 2.1 Add the `@tailwindcss/vite` plugin to `vite.config.ts` and set `base: '/dnb-openspec-layered/'`; verify `npm run build` completes without config errors.
- [x] 2.2 Switch `vite.config.ts` to `defineConfig` imported from `vitest/config` and add a `test` block with `environment: 'node'`; verify `npm test` runs once and exits. No `vitest.config.ts` is created.

## 3. Clean the demo scaffold (keep App.tsx)

- [x] 3.1 Reduce `src/App.tsx` to a minimal placeholder (keep the file); remove `src/App.css`, `src/assets/*` and `public/icons.svg`; verify `git status` shows the deletions and `tsc -b` no longer references them.
- [x] 3.2 Trim `src/index.css` to the Tailwind import and keep `src/main.tsx` rendering the placeholder `App`; verify `npm run build` succeeds.

## 4. Create the layer folders

- [x] 4.1 Add `src/domain/`, `src/hooks/`, `src/components/` each with a `.gitkeep`; verify the three folders exist and are tracked by git.

## 5. Verify the boundary rules still hold

- [x] 5.1 Confirm the layer-boundary rules in `eslint.config.js` (the `src/domain` no-restricted-imports/no-restricted-globals/no-restricted-properties block and the `src/components` no-restricted-imports block) are unchanged and still apply; verify `npm run lint` passes on the cleaned scaffold.

## 6. Integration checks

- [x] 6.1 Run `npm run lint`, `npm test` and `npm run build` in order; verify all three pass on the empty scaffold.