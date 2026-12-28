# Proposal

## Why

The game needs a 3 by 3 positional stimulus grid: one cell lights up for
the current trial, hit/miss feedback is painted on the answered cell, an
optional hint ring marks the lit cell, and a hint line under the grid
shows one of four verbatim texts depending on phase and n-level. The
reference app renders the grid inline in App with hardcoded classes and
theme tokens. This change adds the grid as a small presentational
component with behavior spec'd from the reference visual design (the four
hint texts verbatim, the theme token values from the reference
stylesheet). The code is written from scratch: class names and theme
token values from the reference may be reused to match its look; logic,
structure and tests are written from scratch. New files only.

## What Changes

- Add a presentational grid component (types from domain only): a 3 by 3
  `role="grid"` with the accessible name "3 by 3 stimulus grid" and nine
  `role="gridcell"` children in index order 0 to 8, each exposing
  `data-state` in {"idle","lit","hit","miss"}.
- The active cell is "lit" and `aria-selected` true; every other cell is
  not selected. The feedback cell shows its kind and is never selected,
  even when it is also the active cell; a different active cell stays lit.
- When `visualHints` is set, the hint marker is present only on a cell whose
  state is "lit" and only when hints are on, so a feedback cell never has
  the marker even when it is the active cell, while a lit cell elsewhere
  keeps it.
- Cell styling and `data-state` derive from one computed state value per
  cell, so they cannot disagree. Tests assert roles, `data-state`,
  `aria-selected` and `data-hint` — not class names.
- The hint line under the grid shows one of the four verbatim texts per
  phase and n-level; the text must match exactly, not as a substring.
- Add the reference color, font and radius tokens and the reduced-motion
  rule to `src/index.css`, declared with `@theme static` so Tailwind keeps
  the variables. Verify the built CSS contains the `--color-primary`,
  `--color-success` and `--color-error` declarations with the reference
  values (hex lowercased by the minifier, matched case-insensitively).
- Behavior difference from the reference recorded in the spec: the
  feedback cell index is supplied separately from the feedback kind
  because the domain state carries only the kind.

## Capabilities

### New Capabilities
- `stimulus-grid`: rendering a labeled 3 by 3 stimulus grid whose cells
  expose state, selection and optional hint markers, with a
  phase-dependent hint line.

### Modified Capabilities
- (none)

## Out of Scope

- Wiring the grid into `App.tsx` (phase, feedback cell index, active cell,
  n-level, hints wiring) — a later change.
- Keyboard handling: key routing belongs to the `keyboard` change.
- Game rules, the reducer, hooks, sequence/scoring — untouched.
- Animations or transitions beyond the reduced-motion rule.
- The rest of the UI (header, action bar, panels, settings).
- Copying the reference's logic, structure or tests; class names and theme
  token values may be reused to match its look, and the four hint texts
  and token values are taken verbatim, the code is written new.

## Impact

- New files: `src/components/StimulusGrid.tsx` and the colocated
  `src/components/StimulusGrid.test.tsx` (jsdom, Testing Library, per
  ARCHITECTURE.md); theme tokens added to `src/index.css`.
- No existing module changes; no new dependencies.
