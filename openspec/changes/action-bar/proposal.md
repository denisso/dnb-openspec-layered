# Proposal

## Why

The running game shell composes its controls inline and has no dedicated
control surface for the position toggle, the sound toggle and the
phase-dependent primary command. A small presentational bar owns that
layout: pressed state and disabled state come from props, visible key
hints stay decorative, and each click reports only its own callback. The
reference app keeps these controls as a dedicated presentational bar.

## What Changes

- Add a presentational action bar: a position toggle button ("Position",
  key hint "A"), a sound toggle button ("Sound", key hint "L") and a
  primary command button whose label is "Stop" while running, "Next" when
  complete and "Start" when idle or stopped.
- The two toggles are pressed independently. The sound button is disabled
  only when audio is off; the other buttons stay enabled. Each button
  carries one decorative icon hidden with `aria-hidden`.
- A click reports the chosen control through its callback, also for the
  already pressed button, and the other callbacks are not invoked. A
  disabled sound button reports nothing. Whether a press counts is
  decided by the game rules, not by the bar.
- The bar is fully controlled: pressed state, disabled state and the
  primary label follow props on every render.

## Capabilities

### New Capabilities

- `action-bar`: rendering the game action bar — position and sound
  toggles, the phase-dependent primary command, decorative key-hint
  icons and per-control click reporting, all driven by props.

### Modified Capabilities

- (none)

## Impact

- New files: `src/components/ActionBar.tsx` and the colocated
  `src/components/ActionBar.test.tsx` (jsdom, Testing Library, per
  ARCHITECTURE.md).
- No new dependencies; no existing module changes beyond the new
  component and its test.
- ARCHITECTURE.md dependency table and the components boundary rule are
  unchanged (the bar imports only the `GamePhase` type from domain).
