# Proposal

## Why

The game shell has no surface for showing block results: the level, trial
count, interval, per-channel accuracy, totals and a level meter after a
block finishes. A presentational progress panel owns that layout: the
open state, every value and the callbacks come from props, and it renders
nothing while closed. The reference app keeps these results as a dedicated
presentational panel.

## What Changes

- Add a presentational progress panel in `src/components/`: an `aside`
  (`aria-label="Block progress summary"`, not a dialog) containing an
  `article` with a header ("Block complete" heading, a summary line with
  the level, trial count and interval to one decimal, a "Close summary"
  button with a hidden `X` icon), two channel cards (Position and Sound)
  with their accuracy percentages and hit/miss/false-alarm counts, a
  totals row (Hits, Misses, False alarms) summing both channels, a level
  meter bar (current level wins over cleared; levels up to best cleared
  are cleared; the rest are empty) with a "Best: N-back" label, and a
  "Next block" button with a hidden `ArrowRight` icon. The channel cards
  and the totals row are plain elements without accessible names; tests
  find them by visible text.
- The panel renders nothing while closed. The close button calls only the
  close report; "Next block" calls only the next report.
- When audio is off the sound card shows "Muted" and "Silent mode"; the
  totals still sum both channels.
- Both icons (`X` and `ArrowRight`) are `aria-hidden="true"`; the
  reference renders them hidden, and the installed lucide-react version
  does not add the attribute by default, so the panel sets it explicitly.

### Out of scope

- App wiring of the panel into the game shell.
- How accuracy percentages are computed (they arrive as props).
- Keyboard handling, focus management and focus trapping.
- Persistence: reading or writing block results.

## Capabilities

### New Capabilities

- `progress-panel`: rendering the block progress panel — open/closed
  rendering, the summary panel with header, summary line, close button,
  channel cards, totals, level meter, next block button, per-channel
  muted state, meter precedence and boundary, totals from both channels,
  and the close and next callbacks, all driven by props.

### Modified Capabilities

- (none)

## Impact

- New files: `src/components/ProgressPanel.tsx` and the colocated
  `src/components/ProgressPanel.test.tsx` (jsdom, Testing Library, per
  ARCHITECTURE.md).
- No new dependencies; no existing module changes beyond the new
  component and its test.
- ARCHITECTURE.md dependency table and the components boundary rule are
  unchanged (the panel imports only types and constants from domain).
