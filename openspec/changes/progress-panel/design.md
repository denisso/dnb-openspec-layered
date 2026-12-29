# Design

## Context

The game shell composes no block-results surface: after a block finishes
there is no panel showing the level, trial count, interval, per-channel
accuracy, totals or a level meter. See proposal.md for why a dedicated
presentational panel is warranted. The panel is presentational: data
arrives through props, events leave through callbacks, and it keeps no
state, so it can be tested through props and callbacks like the existing
header, action bar and settings drawer components.

Accuracy percentages arrive as props (`posAccuracy`, `sndAccuracy`)
because components import only constants and types from domain — the
panel does no arithmetic. The level, best cleared level, session length,
interval and audio flag are also props, as are the two callbacks
(`onClose`, `onNextBlock`) and the block stats (`stats`). The
`N_LEVELS` constant and the `NLevel`, `IntervalMs`, `SessionLength` and
`BlockStats` types are the only domain imports.

The panel is not a dialog: it is an `aside` with `aria-label="Block
progress summary"`, not `role="dialog"` and not `aria-modal`. The
channel cards and the totals row are plain elements without accessible
names; tests locate them by their visible text content ("Position",
"Sound", "Hits", "Misses", "False alarms", the accuracy values and the
count lines). The bars grid carries `aria-label="N-back level meter"`.
The close button has no visible text; it is named "Close summary" via
`aria-label` and its only child is the `aria-hidden` `X` icon.

## Goals / Non-Goals

**Goals:**

- A controlled presentational panel in the components layer: renders
  nothing while closed; while open, an `aside` (`aria-label="Block
  progress summary"`, not a dialog) containing an `article` with a
  header (level-2 "Block complete" heading, the summary line, a "Close
  summary" button whose `X` icon is `aria-hidden="true"`), the
  "Position" card then the "Sound" card (plain elements, no accessible
  names, found by visible text), the totals row (Hits, Misses, False
  alarms, plain elements without accessible names, found by visible
  text) summing both channels, the level meter (current level
  secondary, levels up to best cleared primary, the rest empty, with
  "Best: {best}-back" and the bars grid `aria-label="N-back level
  meter"`), and the "Next block" button whose `ArrowRight` icon is
  `aria-hidden="true"`.
- The close button calls only `onClose`; "Next block" calls only
  `onNextBlock`.
- Audio off: the sound card shows "Muted" and "Silent mode"; totals
  still sum both channels.
- Layout, class names, texts, icons and element structure match the
  reference `ProgressPanel.tsx` (denisso/dual-and-back-stitch) verbatim.

**Non-Goals:**

- App wiring of the panel into the game shell.
- Computing accuracy (it arrives as a prop).
- Keyboard handling (Escape), focus management and focus trapping.
- Hooks, state containers or persistence.

## Decisions

- The panel is fully controlled: every value (open, level, best cleared,
  session length, interval, audio flag, stats, accuracies) is
  recomputed from props on every render, so new props move every value
  and a click changes nothing. The open flag is a prop, so open ->
  closed -> open is a rerender sequence, not internal state.
- The panel renders `null` when closed, so no aside, article or
  controls exist while closed; a "rendering while closed" mutation that
  renders the panel anyway fails the closed-scenario test.
- DOM order carries the layout: header, the two channel cards (Position
  then Sound), the totals row, the level meter, the footer with "Next
  block". Tests assert the cards in order, so a "cards swapped" or
  "meter before totals" mutation fails.
- The close button and "Next block" are the only elements that call
  their reports. No other element calls either callback.
- The aside carries `aria-label="Block progress summary"`. The channel
  cards and the totals row are plain elements without accessible names;
  tests find them by their visible text content. The heading "Block
  complete" is a level-2 heading, the close button is named "Close
  summary" via `aria-label` (no visible text, only the `aria-hidden`
  `X` icon) and the next button is named "Next block" (visible text).
  Removing or changing a visible text changes what the tests match and
  fails.
- The `X` icon inside the close button and the `ArrowRight` icon inside
  the "Next block" button are `aria-hidden="true"`. The reference
  renders both icons with `aria-hidden` (its lucide-react version adds
  it by default); the installed version here does not add it, so the
  panel sets the attribute explicitly. This is not a deviation from the
  reference.
- Layout, class names, texts and element structure match the reference
  `ProgressPanel.tsx` (denisso/dual-and-back-stitch) verbatim: the root
  is an `aside` (`aria-label="Block progress summary"`) containing an
  `article`, the header is a `header` with an `h2` and a `button`
  (`aria-label="Close summary"`, no visible text, the `X` icon is
  `aria-hidden`), the cards are `div`s with the visible texts "Position"
  and "Sound", the totals row is a `div` with three cells whose visible
  texts are "Hits", "Misses" and "False alarms", the meter is a `div`
  containing the "Level meter (80%+ both channels)" label, the "Best:
  {best}-back" label, a bars `div` (`aria-label="N-back level meter"`)
  with four bar `div`s, and a labels `div` with the level labels 1, 2,
  3, 4, and the footer is a `footer` with the "Next block" `button`.
  Every element keeps the reference class names.
- The level meter bars use distinct colors: the current level is the
  secondary color, cleared levels (up to best) are the primary color,
  and the rest are the empty color. The current level wins over
  cleared. A "meter precedence" mutation that colors the current level
  as primary or a cleared level as secondary fails the tests.
- The sound card switches between the accuracy text and "Muted" /
  "Silent mode" based on the `audioEnabled` prop. A "muted state"
  mutation that shows the accuracy while audio is off fails the tests.

## Risks / Trade-offs

- [Risk] `fireEvent.click` on the close button could also trigger the
  next report if the handlers are wired to the wrong buttons. →
  Mitigation: after each click the tests assert the call lists of both
  callbacks, so a wrong wiring fails.
- [Risk] A rerender test alone might not cover the open -> closed ->
  open transition. → Mitigation: the controlled scenario renders open,
  then closed (null), then open again with new values, and asserts the
  panel is absent in the middle render and present with the new values
  in the last render.
- [Risk] Swapped accuracy or count values could pass if the tests use
  the same numbers for both channels. → Mitigation: every count and
  accuracy uses distinct numbers, so a swapped value fails.
- [Risk] The totals could be computed from one channel only. →
  Mitigation: the totals tests assert the sum of both channels with
  distinct per-channel counts.
- [Risk] The meter could color all cleared levels the same as the
  current level, or vice versa. → Mitigation: the meter test asserts
  the exact color class of each bar for all sixteen level/best
  combinations, including the boundary where current equals best.
- [Risk] The "Next block" button text could be inside the button while
  the `ArrowRight` icon is not `aria-hidden`. → Mitigation: the icon
  test asserts `aria-hidden="true"` on both icons.

## Migration Plan

None: additive component with no existing callers.

## Open Questions

None.
