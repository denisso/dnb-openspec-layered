# Tasks

## 1. Stimulus grid component and test

- [x] 1.1 Create `src/components/StimulusGrid.tsx` — presentational, types
  only from domain — `StimulusGrid({ activeCell, feedback, visualHints,
  phase, nLevel })` where `activeCell: number | null` (0..8), `feedback:
  { cell: number; kind: CellFeedback } | null`, and the colocated
  `src/components/StimulusGrid.test.tsx` in the same task. Follow the
  reference look, written new: a bordered container with a square 3 by 3
  layout and gaps, fixed equal-height rows (`grid-rows-3`, so the 2px
  borders on hit, miss and lit-with-hints cells never shift a cell — an
  intentional deviation from the reference); distinct idle, lit, hit and
  miss cell styles from the theme color tokens; the extra ring on the lit
  cell only when hints are on; hint line typography from the body font
  token. Each cell's styling and `data-state` derive from one computed
  state value ("idle" | "lit" | "hit" | "miss", feedback first, then the
  active cell) so the two cannot disagree; class names are not asserted
  by the tests. The test file: one test per spec scenario, named exactly
  like the spec scenario; every scenario asserts all nine cells (expected
  `data-state`, `aria-selected`, `data-hint` per index); non-default
  indices (3, 5, 6, 7 — never 0 or 4), n-level 3 or 4; hint texts
  matched exactly, not as substrings; "no hint marker" asserted as the
  attribute being absent. Verify: `npm test` runs the new tests green,
  `npm run lint` and `npm run format:check` pass on the new files.

## 2. Theme tokens

- [x] 2.1 Add the reference color, font and radius tokens and the
  reduced-motion rule to `src/index.css` inside `@theme static` (Tailwind
  drops unused variables by default and its scanner also picks class
  names out of openspec markdown; `static` keeps the declarations):
  primary `--color-primary: #00652C`, success `--color-success: #006E2D`,
  error `--color-error: #BF0715` with their on/container pairs, the
  background/surface and outline sets, `--font-display`/`--font-headline`/
  `--font-title`/`--font-body`/`--font-label`/`--font-mono` stacks and
  `--radius-sm` (6px), `--radius-md`/`--radius-lg` (16px), `--radius-xl`
  (20px), plus the `@layer base` `prefers-reduced-motion: reduce` rule.
  Verify: `npm run build` writes CSS in `dist/assets/*.css` containing the
  declarations `--color-primary: #00652c`, `--color-success: #006e2d` and
  `--color-error: #bf0715`, matched case-insensitively and ignoring
  whitespace (the minifier lowercases hex digits and collapses spaces).

## 3. Mutations (apply phase)

Each task applies exactly one mutation to `src/components/StimulusGrid.tsx`,
runs `npm test`, records the failing test names in the task result, then
reverts the mutation. No other code changes. Every mutation is run and
reported with the failing test names; a surviving mutant means the test is
fixed, not the mutation.

- [x] 3.1 Lit wins over feedback (compute the active cell before the
  feedback cell). Verify: `npm test` fails; record the failing test names.
  Failing tests: feedback on the active cell shows its kind and is not
  selected; miss feedback on the active cell shows its kind and is not
  selected; hints on with feedback on the active cell marks no cell.
- [x] 3.2 Swap hit and miss in the state mapping (the hit kind yields
  "miss" and the miss kind yields "hit"; swap the state, not the
  classes). Verify: `npm test` fails; record the failing test names.
  Failing tests: a hit feedback cell shows its kind and is not selected;
  a miss feedback cell shows its kind and is not selected; feedback on
  the active cell shows its kind and is not selected; miss feedback on
  the active cell shows its kind and is not selected; feedback and an
  active cell on different cells; hints on with feedback on the active
  cell marks no cell; hints on with feedback and active on different
  cells marks only the lit cell.
- [x] 3.3 Expose the hint marker on every cell. Verify: `npm test` fails;
  record the failing test names.
  Failing tests: hints on with feedback on the active cell marks no cell;
  hints on with feedback and active on different cells marks only the lit
  cell; hints on marks only the lit cell; hints on with no active cell
  marks no cell.
- [x] 3.4 Expose the hint marker even when `visualHints` is off. Verify:
  `npm test` fails; record the failing test names.
  Failing tests: an active cell lights only itself; feedback and an
  active cell on different cells; an active cell is selected and the
  others are not; hints off marks no cell; the running phase shows the
  matching hint with n-level 4; the running phase shows the matching
  hint with n-level 3.
- [x] 3.5 Set `aria-selected` on the feedback cell. Verify: `npm test`
  fails; record the failing test names.
  Failing tests: a hit feedback cell shows its kind and is not selected;
  a miss feedback cell shows its kind and is not selected; feedback on
  the active cell shows its kind and is not selected; miss feedback on
  the active cell shows its kind and is not selected; feedback and an
  active cell on different cells; hints on with feedback on the active
  cell marks no cell; hints on with feedback and active on different
  cells marks only the lit cell.
- [x] 3.6 Render the hint text with a fixed n-level in the idle text.
  Verify: `npm test` fails; record the failing test names.
  Failing tests: the idle phase with n-level 3 shows the start hint; the
  idle phase with n-level 4 shows the start hint.
- [x] 3.7 Render the hint text with a fixed n-level in the running text.
  Verify: `npm test` fails; record the failing test names.
  Failing tests: the running phase shows the matching hint with n-level
  4; the running phase shows the matching hint with n-level 3.
- [x] 3.8 Render the hint text with a fixed n-level in the stopped text.
  Verify: `npm test` fails; record the failing test names.
  Failing tests: the stopped phase shows the stopped hint with n-level 3;
  the stopped phase shows the stopped hint with n-level 4.
- [x] 3.9 Drop the running phase case so it falls through to the idle
  text. Verify: `npm test` fails; record the failing test names.
  Failing tests: the running phase shows the matching hint with n-level
  4; the running phase shows the matching hint with n-level 3.
- [x] 3.10 Drop the stopped phase case so it falls through to the idle
  text. Verify: `npm test` fails; record the failing test names.
  Failing tests: the stopped phase shows the stopped hint with n-level 3;
  the stopped phase shows the stopped hint with n-level 4.
- [x] 3.11 Drop the complete phase case so it falls through to the idle
  text. Verify: `npm test` fails; record the failing test names.
  Failing tests: the complete phase shows the complete hint.
- [x] 3.12 The hint marker follows the active cell and ignores feedback
  on it. Verify: `npm test` fails; record the failing test names.
  Failing tests: hints on with feedback on the active cell marks no cell.
- [x] 3.13 Any feedback hides the hint marker on all cells. Verify:
  `npm test` fails; record the failing test names.
  Failing tests: hints on with feedback and active on different cells
  marks only the lit cell.
- [x] 3.14 Feedback overrides the active cell only for hit, not for miss
  (the feedback cell is ignored only when its kind is "miss" and it is
  the active cell). Verify: `npm test` fails; record the failing test
  names.
  Failing tests: miss feedback on the active cell shows its kind and is
  not selected; hints on with feedback on the active cell marks no cell.

## 4. Verification

- [x] 4.1 Run `npm run format:check`, `npm run lint`, `npm test`, `npm run
  build` and `openspec validate stimulus-grid --strict` from the project
  root; all pass.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
