# Proposal

## Why

The game shell renders its header inline: the "Dual N-Back" title, the
N-back level selector, the stimulus interval selector, the trial counter
and the settings entry. The reference app keeps these as a dedicated
presentational header whose level and speed lists come from the domain
constants, whose current selection is pressed, whose buttons are disabled
while a block runs, and whose trial counter shows the trial number as
given. This change extracts the header as a small presentational
component with behavior spec'd from the reference (class names reused to
match the look; logic, structure and tests written from scratch). It also
widens the component boundary so components can import domain constants
(the level and speed lists) as well as types.

## What Changes

- Add a presentational header component: the title "Dual N-Back" as a
  level-1 heading with decorative icons; a group named "N-back level"
  with buttons "1-back".."4-back" from the domain level list; a group
  named "Stimulus interval" with buttons "2.5 s", "2.0 s", "1.5 s" from
  the domain speed list in this order; a counter reading
  "Trial {trialNumber} / {sessionLength}"; an "Open settings" button.
- Only the current level and speed buttons are pressed (`aria-pressed`);
  a click reports the chosen value through the matching callback, also
  for the already pressed button; the other two callbacks are not
  invoked.
- While running, all seven level and speed buttons are disabled,
  including the pressed one, and their clicks report nothing; the
  settings button reports a click both while running and not running.
- (boundary): components may import domain constants as well as types.
  Only `domain/constants` may be imported as values; the rest of domain
  stays type-only. ARCHITECTURE.md dependency table and the components
  no-restricted-imports rule for `domain` (currently type imports only)
  are updated in this change.

## Capabilities

### New Capabilities

- `header`: rendering the game header — title, level and interval
  selectors, trial counter and settings entry — with pressed and
  disabled behavior driven by props, and the level and speed lists taken
  from the domain constants.

### Modified Capabilities

- (none)

## Out of Scope

- Wiring the header into `App.tsx` (props from game state, dispatch
  mapping) — a later change.
- The settings panel, its contents and how it is opened beyond the
  "Open settings" button reporting a click.
- Game rules, the reducer, hooks, sequence and scoring.
- Keyboard handling and key routing.
- Speech, the stimulus grid and the rest of the UI.
- Styling beyond reusing reference class names and theme token values to
  match the look; tests assert roles, labels, `aria-pressed`, disabled
  and text, not class names.
- Copying the reference's logic, structure or tests; class names and
  token values may be reused, the code is written new.

## Impact

- New files: `src/components/Header.tsx` and the colocated
  `src/components/Header.test.tsx` (jsdom, Testing Library, per
  ARCHITECTURE.md).
- ARCHITECTURE.md: the components row of the dependency table allows
  domain constants as well as types.
- eslint.config.js: the components no-restricted-imports pattern for
  `domain` is narrowed to `(^|/)domain(?!/constants$)(/|$)` with
  `allowTypeImports: true` kept, so value imports from `domain/constants`
  pass and value imports from any other domain module fail.
- No new dependencies; no existing module changes beyond the boundary
  rule and its documentation.
