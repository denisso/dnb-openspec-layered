# Design

## Context

The game shell composes no settings controls; the audio toggle, visual
hints toggle, letter set, voice and session length have no dedicated
surface. See proposal.md for why a dedicated drawer is warranted. The
drawer is presentational: data arrives through props, events leave
through callbacks, and it keeps no state, so it can be tested through
props and callbacks like the existing header and action bar components.
The session length options come from domain constants; the drawer needs
no domain values beyond the `GameSettings`, `LetterSetSize`, `VoiceType`
and `SessionLength` types, so it stays at the narrowest component
boundary (type-only imports from domain, plus the `SESSION_LENGTH_OPTIONS`
value from domain/constants).

## Goals / Non-Goals

**Goals:**

- A controlled presentational drawer in the components layer: renders
  nothing while closed; while open, a modal dialog named "Settings" with
  a heading, a "Close settings" button, two switches ("Audio cues" and
  "Visual hints") whose `aria-checked` follows the settings and whose
  reference descriptions are the accessible descriptions, three button
  groups (letter set 5 and 9, voice Female and Male, session length 20,
  40 and 60) whose `aria-pressed` follows the matching setting, a footer
  note with the reference text, a backdrop that closes and a close
  button that closes; each control calls only its own callback with the
  chosen value, also for the already selected option; a click inside the
  dialog does not close.

**Non-Goals:**

- App wiring of the drawer into the game shell.
- Keyboard handling (Escape), focus management and focus trapping.
- Hooks, state containers or persistence; reading or writing settings.
- Game rules, audio playback and state transitions.

## Decisions

- The drawer is fully controlled: every value (open, the two switch
  states, the three group selections) is recomputed from props on every
  render, so new props move every state and a click changes nothing.
  The open flag is a prop, so open -> closed -> open is a rerender
  sequence, not internal state.
- The drawer renders `null` when closed, so no backdrop, dialog or
  controls exist while closed; a "rendering while closed" mutation that
  renders the dialog anyway fails the closed-scenario test.
- DOM order carries the layout: heading, close button, the two switches,
  then the three groups (letter set, voice, session length) inside the
  dialog body, then the footer note. Tests assert the switches and the
  group buttons in order, so a "switches in wrong order" or "groups in
  wrong order" mutation fails.
- The close button and the backdrop are the only elements that call the
  close report. The dialog element does not call the close report, and a
  click on the dialog element, the heading or the footer note does not
  call the close report. The backdrop is behind the dialog in DOM order
  and is `aria-hidden="true"`.
- Accessible names come from the visible text: the switches are named
  "Audio cues" and "Visual hints" (the `role="switch"` buttons carry
  `aria-label` matching the visible label), and each group is a
  `role="group"` with `aria-labelledby` pointing at its visible label
  span, so the group gets its accessible name from the visible text.
  The group options' visible texts are "5 consonants"/"9 consonants",
  "Female"/"Male" and "20"/"40"/"60". Removing or changing a visible
  label changes the accessible name and fails the tests.
- Each switch description is the reference text, exposed as
  `aria-describedby` pointing at a `span` that holds the text: "Training
  in silence still scores the position channel." for audio and
  "Emphasise the lit cell with a crisp border for beginners." for visual
  hints. A "missing description" mutation that drops the
  `aria-describedby` or the description span fails the tests.
- The close icon (the `X` lucide icon inside the close button) is
  `aria-hidden="true"`. The reference renders the icon with
  `aria-hidden` (its lucide-react version adds it by default); the
  installed version here does not add it, so the drawer sets the
  attribute explicitly. This is not a deviation from the reference.
- Layout, class names, texts and element structure match the reference
  `SettingsDrawer.tsx` (denisso/dual-and-back-stitch) verbatim: the
  root is a fragment with a `div` backdrop and an `aside` dialog
  (`role="dialog"`, `aria-modal="true"`, `aria-label="Settings"`), the
  heading is an `h2`, the close button is a `button` with
  `aria-label="Close settings"`, the switches are `button` elements with
  `role="switch"`, the groups are `div` elements with `role="group"`,
  and every element keeps the reference class names.
- The open flag, the switch `aria-checked` values and the group
  `aria-pressed` values are visible in the DOM, not only in props: the
  reference applies distinct background, border and thumb colors for
  the on/off switch states and distinct pressed/not-pressed styling for
  the group buttons. The component keeps those class variants so a
  toggled switch and a pressed group option are visually distinct; a
  class-only mutation that flattens them must fail the visual review
  even when the attribute tests pass.

## Risks / Trade-offs

- [Risk] `fireEvent.click` on the backdrop could bubble to the dialog
  if the dialog is not a separate element. → Mitigation: the backdrop
  and the dialog are siblings in a fragment; the dialog element has no
  click handler, and the tests assert the close report is not called
  when clicking the dialog element, the heading or the footer note.
- [Risk] A rerender test alone might not cover the open -> closed ->
  open transition. → Mitigation: the controlled scenario renders open,
  then closed (null), then open again with new settings, and asserts
  the dialog is absent in the middle render and present with the new
  values in the last render.
- [Risk] Accessible-name matching could accidentally pass when a
  description leaks into the name. → Mitigation: tests assert the exact
  accessible names "Audio cues" and "Visual hints" and the exact group
  names "Letter set", "Spoken voice" and "Session length", so a
  non-hidden description would change the name and fail.
- [Risk] A "click on the selected option ignored" mutation could pass
  if the test only clicks non-selected options. → Mitigation: the
  per-control scenarios click both the selected and the non-selected
  option of every group and assert the callback fires with the chosen
  value in both cases.

## Migration Plan

None: additive component with no existing callers.

## Open Questions

None.
