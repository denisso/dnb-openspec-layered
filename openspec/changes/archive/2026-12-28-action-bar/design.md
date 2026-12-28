# Design

## Context

The game shell composes the position toggle, sound toggle and primary
command inline. See proposal.md for why a dedicated bar is warranted.
The bar is presentational: data arrives through props, events leave
through callbacks, and it keeps no state, so it can be tested through
props and callbacks like the existing header component. The level lists
of the header come from domain constants; this bar needs no domain
values beyond the `GamePhase` type, so it stays at the narrowest
component boundary (type-only import from domain).

## Goals / Non-Goals

**Goals:**

- A controlled presentational bar in the components layer: position
  button, sound button and a phase-dependent primary button in DOM
  order, each with a decorative icon, exact accessible names, visible
  key hints hidden from assistive technology, pressed state from props
  and per-button click reporting.

**Non-Goals:**

- App wiring of the bar into the game shell.
- Keyboard handling, key routing and focus management (a later change).
- Game rules, audio playback and state transitions; whether a press
  counts is decided elsewhere.
- Hooks, state containers or persistence.

## Decisions

- The bar is fully controlled: pressed flags, the sound disabled state
  and the primary label are recomputed from props on every render, so
  new props move the pressed state, toggle the sound button with audio
  (on to off to on) and change the label across idle, running, complete
  and stopped. Disabled buttons suppress clicks through the native
  `disabled` attribute, so the handlers have no phase or running guard.
- DOM order carries the position: position, sound, primary. Tests assert
  the buttons in order, so a "buttons in wrong order" mutation fails.
- Accessible names are the button text excluding the decorative hints:
  "Position", "Sound" and the phase label ("Start"/"Stop"/"Next"); the
  visible text content is "PositionA", "SoundL" and the phase label
  because the hints "A" and "L" are separate `aria-hidden` text nodes.
  The key hints also set `aria-keyshortcuts` on the buttons ("A"/"L").
  The toggles carry no `aria-label`: the name comes from the visible
  text, so removing or changing the visible label changes the accessible
  name and fails the tests.
- The primary button is not a toggle: it exposes no `aria-pressed` in any
  phase. The two toggle buttons always render `aria-pressed` as "true" or
  "false", never omitted, so an omitted attribute fails the tests.
- Icons are exactly three lucide icons, one per button, each
  `aria-hidden="true"`. Tests require exactly three `svg` elements each
  hidden, so an extra icon or a missing `aria-hidden` fails.
- Layout, class names and icons match the reference
  `ActionBar.tsx` (denisso/dual-and-back-stitch) verbatim: the root is a
  `footer` (never a `header`), the two toggles are wrapped in a `div`,
  and every element keeps the reference class names, including the
  wrapper, the key-hint badges and all pressed, disabled and running
  variants. The position icon is `Grip`, the sound icon is `AudioLines`;
  the primary icon is `Square` while running, `ArrowRight` when complete
  and `Play` otherwise. The reference `running` prop is not part of our
  props: running is derived from `phase === 'running'`.
- The pressed state is visible, not only `aria-pressed`: the reference
  applies distinct background, border, icon and key-hint badge colors
  when `posPressed`/`sndPressed` are true, and a distinct error styling
  for the running primary button. The component keeps those class
  variants so a pressed toggle and the running state are visually
  distinct; a class-only mutation that flattens them must fail the
  visual review even when the attribute tests pass.

## Risks / Trade-offs

- [Risk] `fireEvent.click` on a disabled button could still reach a
  handler in jsdom. → Mitigation: use Testing Library `fireEvent` (it
  flushes React updates) and assert no callback is invoked for the
  disabled sound button; add the disabled-sound scenario so an enabled
  mutant is caught.
- [Risk] Accessible-name matching could accidentally pass when the
  visible hint leaks into the name. → Mitigation: tests assert the
  exact accessible name "Position"/"Sound" so a non-hidden hint would
  change the name and fail.
- [Risk] A rerender test alone might not cover the label transitions and
  disabled toggle. → Mitigation: the controlled scenario steps through
  idle → running → complete → stopped with audio on → off → on, and
  asserts label and disabled after each render.

## Migration Plan

None: additive component with no existing callers.

## Open Questions

None.
