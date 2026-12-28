# Design

## Context

The reference app (denisso/dual-and-back-stitch) shows the stimulus grid
inline in its App component: a bordered 3 by 3 container with gaps between
square cells, one cell painted with the primary color when active, hit/miss
feedback painted with the success/error color tokens on the answered cell,
an extra ring on the lit cell when `visualHints` is set, and a hint `<p>`
under the grid in the body font at 13px/18px whose four texts depend on
phase and n-level. The reference theme lives in `src/index.css` (`@theme`
tokens plus a `@layer base` reduced-motion rule). This change adds the grid
to this project as a standalone presentational component, written from
scratch. Class names and theme token values from the reference may be
reused to match its look; logic, structure and tests are written from
scratch. The four hint texts are taken verbatim from the reference, as the
change requires. See `proposal.md` — Why.

## Goals / Non-Goals

Goals: a labeled 3 by 3 grid whose nine cells expose `data-state`
(idle/lit/hit/miss), `aria-selected` true only on the lit cell (never on a
feedback cell), the feedback cell showing its hit or miss kind and always
winning over the lit state on the same cell (for either kind, never
selected and never hint-marked), the active cell lit only when it is not
the feedback cell, a `data-hint` marker only on a lit cell when
`visualHints` is set (a feedback cell never carries it even when it is the
active cell; a lit cell elsewhere keeps it), the four verbatim hint texts
per phase/n-level, cell styling and `data-state` derived from one computed
state value, and the reference theme tokens plus the reduced-motion rule
in `src/index.css` (verified by the built CSS containing the primary,
success and error color declarations).
Non-Goals: game wiring (the reducer's feedback carries only the kind, so
the cell index arrives as a separate prop value — App composition stays a
separate change), keyboard handling (the `keyboard` change owns key
routing), the rest of the UI, animations beyond the reduced-motion rule.

## Decisions

- **Layer**: components. ARCHITECTURE.md: components are presentational,
  data in via props and events out via callbacks, and import only types
  from domain (`CellFeedback`, `GamePhase`, `NLevel`). The grid holds no
  game rules.
- **Visual design (reference look, written new)**: a bordered, rounded
  container holding a square 3 by 3 layout with gaps; distinct idle, lit,
  hit and miss cell styles built from the theme color tokens (primary for
  lit, success for hit, error for miss, surface/outline tokens for idle);
  when `visualHints` is on, the lit cell additionally gets the extra ring
  (and only that cell — the `data-hint` marker rides on the same computed
  state so the ring and the marker cannot disagree); the hint line uses the
  body font token at the reference 13px/18px typography. The rules are
  written fresh; class names and theme token values from the reference may
  be reused to match its look. The three grid rows are fixed to equal
  height (`grid-rows-3`) so a state change — the 2px borders on hit, miss
  and lit-with-hints cells — never shifts a cell; this intentionally
  deviates from the reference, whose implicit rows size from content.
- **One computed state per cell**: each cell's presentation
  (`data-state`, `aria-selected`, styling, hint marker) is derived from a
  single per-cell state value ("idle" | "lit" | "hit" | "miss") computed
  once from `activeCell` and `feedback` (feedback first, then the active
  cell), so style and attribute cannot disagree. Tests assert data
  attributes and roles only; class names are not asserted by the tests, so
  styling may change freely as long as the attribute contract holds.
- **DOM contract (behavior surface)**:
  - container: `role="grid"` with `aria-label="3 by 3 stimulus grid"`;
  - nine `role="gridcell"` children in DOM order 0 to 8, each with
    `data-state` in {"idle","lit","hit","miss"} and `aria-selected` true
    or false;
  - `data-hint` present only when the per-cell state is "lit" and hints
    are on — so a feedback cell (state "hit"/"miss") never carries it even
    when it is the active cell, while a lit cell elsewhere does; absent
    on every cell otherwise — absence means the attribute is not on the
    element;
  - one hint `<p>` under the grid carrying the phase/n-level text.
- **Precedence**: the feedback cell (either kind) always wins over the lit
  state on the same cell: it shows its kind, `aria-selected` false and no
  hint marker; the active cell is lit only when it is not the feedback
  cell.
- **Hint texts**, verbatim, interpolated with the n-level, matched exactly
  (not as substrings) by the tests:
  - idle/default: "Press Start to begin a {n}-back block. Match Position (A) or Sound (L)."
  - running: "Matching {n} steps back. Stay focused on the grid."
  - stopped: "Block stopped. Press Start to begin a {n}-back block."
  - complete: "Block complete. Review your channel scores below."
  The switch covers "idle", "running", "stopped" and "complete" with no
  fall-through other than idle; dropping any one case (mutations 3.9–3.11)
  must fail that phase's scenario. A fixed n-level in any of the three
  interpolated texts (mutations 3.6–3.8) must fail the non-default n-level
  scenarios.
- **Theme tokens** (`src/index.css`): a `@theme static` block. Tailwind v4
  drops unused CSS variables by default, and its scanner also picks class
  names out of openspec markdown; `static` keeps the declarations. Tokens:
  color sets for primary (`--color-primary: #00652C`), success
  (`--color-success: #006E2D`) and error (`--color-error: #BF0715`) with
  their on/container pairs, the background/surface set, the outline set,
  the font stacks (`--font-display`, `--font-headline`, `--font-title`,
  `--font-body`, `--font-label`, `--font-mono`) and the radii
  (`--radius-sm` 6px, `--radius-md`/`--radius-lg` 16px, `--radius-xl`
  20px), plus a `@layer base` `prefers-reduced-motion: reduce` rule
  (0.01ms animation/transition durations, single iteration on `*`,
  `*::before`, `*::after`). Values match the reference stylesheet; the
  rules are written fresh.
- **Theme verification (apply phase)**: after writing `src/index.css`, run
  `npm run build` and assert the built CSS in `dist/assets/*.css` contains
  the declarations `--color-primary: #00652c`, `--color-success: #006e2d`
  and `--color-error: #bf0715`, matched case-insensitively and ignoring
  whitespace (the minifier lowercases hex digits and collapses spaces).
- **Tests** (apply phase): jsdom (file-level `@vitest-environment jsdom`
  override, like the hook tests), Testing Library `render` +
  `getByRole`/`getAllByRole`, one test per spec scenario named exactly like
  the spec scenario, all nine cells asserted per scenario (expected
  `data-state`/`aria-selected`/`data-hint` list per index), non-default
  indices (3, 5, 6, 7 — never 0 or 4), n-level 3 or 4. Mutations 3.1–3.14
  each change one branch of `src/components/StimulusGrid.tsx`, run
  `npm test`, record the failing test names and revert; a surviving mutant
  means the test is fixed, not the mutation.
- **No new dependencies**; TS strict, `export function`, JSDoc per
  AGENTS.md; Prettier on `src`.

## Risks / Trade-offs

- [Risk] jsdom ARIA: `role="grid"` name matching and nine
  `role="gridcell"` children depend on jsdom's ARIA support. → Mitigation:
  the nothing-active scenario asserts the grid name and every cell's
  `data-state`/`aria-selected` explicitly; every scenario covers all nine
  cells.
- [Risk] Verbatim hint texts drifting from the reference. → Mitigation:
  the seven phase scenarios assert the exact strings with n-level 3 or 4,
  and mutations 3.6–3.8 (fixed n-level) are killed by them; exact match
  (not substring) is asserted so a partial match cannot pass.
- [Risk] A default branch could swallow a phase silently. → Mitigation:
  mutations 3.9–3.11 drop the running/stopped/complete cases and must fail
  those phase scenarios.
- [Risk] Styling and attributes drifting apart. → Mitigation: one computed
  state value drives both; tests assert the attribute side (`data-state`,
  `data-hint`, `aria-selected`), not class names, so style refactors stay
  free.

## Migration Plan

None: new files only (`src/components/StimulusGrid.tsx`,
`src/components/StimulusGrid.test.tsx`, `src/index.css` token block). No
existing module changes.

## Open Questions

None that change the specs. App wiring (which phase, feedback and active
values reach the grid) belongs to a later change.
