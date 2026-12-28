# Design

## Layer

The header is a presentational component in `src/components/` (per
ARCHITECTURE.md: data in via props, events out via callbacks, jsdom and
Testing Library for tests). The level and speed lists come from the
domain constants `N_LEVELS` and `SPEED_OPTIONS` in `src/domain/constants.ts`,
so this change widens the component boundary: components may import values
from `domain/constants` as well as types. The rest of `domain` stays
type-only. ARCHITECTURE.md and the components no-restricted-imports rule
for `domain` are updated accordingly: keep `allowTypeImports: true` and
narrow the pattern to `(^|/)domain(?!/constants$)(/|$)` so a value import
of `domain/constants` passes and a value import from any other domain
module (e.g. `domain/gameReducer`) fails.

## Props

`Header({ nLevel, intervalMs, trialNumber, sessionLength, running,
onSelectLevel, onSelectSpeed, onOpenSettings })`:

- `nLevel`: current level; exactly one level button is pressed.
- `intervalMs`: current speed; exactly one speed button is pressed.
- `trialNumber`: shown as given (0 outside a block, 1..N during one).
- `sessionLength`: shown as given in the counter.
- `running`: disables all seven level and speed buttons (including the
  pressed ones) and suppresses their clicks; the settings button stays
  enabled and reports a click.
- `onSelectLevel(level)`, `onSelectSpeed(speed)`, `onOpenSettings()`:
  callbacks. A click reports the chosen value, also for the already
  pressed button. While running, level and speed clicks report nothing.

## Structure and behavior

- Level-1 heading "Dual N-Back"; icons marked decorative
  (`aria-hidden="true"`).
- `role="group"` "N-back level": buttons "{level}-back" for the domain
  levels 1, 2, 3, 4 in order; `aria-pressed` true only on the current
  level; `disabled` while running.
- `role="group"` "Stimulus interval": buttons "{seconds} s" for the
  domain speeds 2500, 2000, 1500 in this order; `aria-pressed` true only
  on the current speed; `disabled` while running.
- Counter: a `role="group"` named "Trial counter" whose text is
  "Trial {trialNumber} / {sessionLength}" (the space between "Trial" and
  the number is real text).
- "Open settings" button: enabled always; reports a click while running
  and not running; its icon is decorative (hidden from assistive
  technology), as is the title icon. The header has exactly these two
  icons.

Reference class names and theme token values may be reused to match the
look; the logic, structure and tests are written from scratch. Tests
assert roles, accessible names, `aria-pressed`, `disabled` and text —
not class names.

## How the test finds the counter

The counter is a `role="group"` element with the constant accessible name
"Trial counter" (set with `aria-label`). The test locates it with
`getByRole("group", { name: "Trial counter" })` — never by its own text —
and compares the element's `textContent` exactly with "Trial {trialNumber}
/ {sessionLength}" (a whole-text match, not a substring). The single space
between "Trial" and the number is real text in the rendered output (a text
node, not padding or a line break), so the exact `textContent` comparison
fails if the space is missing, doubled, or replaced by a non-breaking
space.

## Decisions

- The level and speed lists are read once from the domain constants, so
  the rendered order can never drift from the domain lists.
- `aria-pressed` (not a class) carries the pressed state; tests assert
  it, so a "pressed state fixed to one level/speed" mutation fails.
- Click suppression while running comes from the native `disabled`
  attribute: the level/speed buttons are disabled from the `running`
  prop and disabled buttons do not fire click, so their handlers have no
  `running` guard.
- The component is fully controlled: pressed state, disabled state and
  counter are recomputed from props on every render, so new props move the
  selection, toggle the level/speed buttons' disabled state with running
  and re-render the counter.
- The counter formats both numbers as given; it never clamps or defaults
  them.

## Open Questions

None.
