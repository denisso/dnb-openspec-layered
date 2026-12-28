# Tasks

## 1. Action bar component and test

- [x] 1.1 Create the presentational action bar in `src/components/` with
  props `phase` (a `GamePhase` type import only), `audioEnabled`,
  `posPressed`, `sndPressed`, `onPositionPress`, `onSoundPress`,
  `onStartStop`, keeping no internal state: DOM order position, sound,
  primary; the position button's accessible name is exactly "Position",
  its visible text is "PositionA" with the "A" `aria-hidden`, it exposes
  `aria-keyshortcuts` "A" and `aria-pressed` following `posPressed`, and
  it is always enabled; the sound button's accessible name is exactly
  "Sound", its visible text is "SoundL" with the "L" `aria-hidden`, it
  exposes `aria-keyshortcuts` "L" and `aria-pressed` following
  `sndPressed`, it is disabled only when `audioEnabled` is false; the
  primary button is third, its accessible name and visible text are
  "Stop" when running, "Next" when complete and "Start" when idle or
  stopped, it is enabled in every phase and exposes no `aria-pressed`;
  exactly three `aria-hidden` icons, one inside each button; each click calls
  only its own callback in every phase, also when the button is already
  pressed, a disabled sound button reports nothing, and a toggle click
  leaves the `aria-pressed` values unchanged; new props move the pressed
  flags, toggle the sound disabled state with audio (on to off to on)
  and change the primary label across idle, running, complete and
  stopped. Create the colocated test in the same task: one test per spec
  scenario, named exactly like the scenario, using `fireEvent` for
  clicks and `rerender` for new values, starting from non-default values
  and checking each callback separately, asserting for all three buttons
  in every scenario the order, accessible name, visible text, the two
  toggles' `aria-pressed` as "true"/"false" and the primary button's
  absence of `aria-pressed`, the disabled state, the position button's `aria-keyshortcuts` "A"
  and the sound button's "L", and exactly one `aria-hidden` icon inside
  each button. Verify: `npm test` runs the
  new tests green, `npm run lint` and `npm run format:check` pass on the
  new files.

## 2. Mutations (apply phase)

Each task applies exactly one mutation to the bar component in
`src/components/`, runs `npm test`, records the failing test names in
the task result, then reverts the mutation. No other code changes.
Every mutation is run and reported with the failing test names; a
surviving mutant means the test is fixed, not the mutation.

- [x] 2.1 Key hint "A" not hidden from assistive technology (the "A"
  hint text is not `aria-hidden`). Verify: `npm test` fails; record the
  failing test names.
- [x] 2.2 Key hint "L" not hidden from assistive technology (the "L"
  hint text is not `aria-hidden`). Verify: `npm test` fails; record the
  failing test names.
- [x] 2.3 Position accessible name not exact (the position button's
  accessible name differs from "Position"). Verify: `npm test` fails;
  record the failing test names.
- [x] 2.4 Sound accessible name not exact (the sound button's accessible
  name differs from "Sound"). Verify: `npm test` fails; record the
  failing test names.
- [x] 2.5 Primary label wrong while running (the primary button shows
  "Start" instead of "Stop" when running). Verify: `npm test` fails;
  record the failing test names.
- [x] 2.6 Primary label wrong when complete (the primary button shows
  "Start" instead of "Next" when complete). Verify: `npm test` fails;
  record the failing test names.
- [x] 2.7 Primary label wrong when idle or stopped (the primary button
  shows "Stop" instead of "Start" when idle or stopped). Verify:
  `npm test` fails; record the failing test names.
- [x] 2.8 Buttons rendered in wrong order (the buttons are rendered in
  an order other than position, sound, primary). Verify: `npm test`
  fails; record the failing test names.
- [x] 2.9 Pressed flags swapped (the position pressed state follows the
  sound flag and the sound pressed state follows the position flag).
  Verify: `npm test` fails; record the failing test names.
- [x] 2.10 Callbacks swapped (a position click reports the sound callback
  and a sound click reports the position callback). Verify: `npm test`
  fails; record the failing test names.
- [x] 2.11 Position pressed frozen at the first render (the position
  pressed flag is captured from the first props and does not follow
  later props). Verify: `npm test` fails; record the failing test names.
- [x] 2.12 Sound pressed frozen at the first render (the sound pressed
  flag is captured from the first props and does not follow later
  props). Verify: `npm test` fails; record the failing test names.
- [x] 2.13 Sound disabled frozen at the first render (the sound disabled
  state is captured from the first `audioEnabled` and does not follow
  later props). Verify: `npm test` fails; record the failing test names.
- [x] 2.14 Primary label frozen at the first render (the primary label is
  captured from the first phase and does not follow later props).
  Verify: `npm test` fails; record the failing test names.
- [x] 2.15 Position pressed kept in local state and updated on click (the
  position pressed flag lives in component state instead of coming from
  props and changes when the position button is clicked). Verify:
  `npm test` fails; record the failing test names.
- [x] 2.16 Sound pressed kept in local state and updated on click (the
  sound pressed flag lives in component state instead of coming from
  props and changes when the sound button is clicked). Verify:
  `npm test` fails; record the failing test names.
- [x] 2.17 Click ignored outside running (clicks are suppressed when the
  phase is not running). Verify: `npm test` fails; record the failing
  test names.
- [x] 2.18 Start/stop reported only while running (the start/stop
  callback fires only when the phase is running). Verify: `npm test`
  fails; record the failing test names.
- [x] 2.19 Position reported only while idle (the position callback
  fires only when the phase is idle). Verify: `npm test` fails; record
  the failing test names.
- [x] 2.20 Position reported only when already pressed (the position
  callback fires only when the position button is already pressed).
  Verify: `npm test` fails; record the failing test names.
- [x] 2.21 aria-keyshortcuts removed (the position and sound buttons do
  not expose `aria-keyshortcuts`). Verify: `npm test` fails; record the
  failing test names.
- [x] 2.22 aria-pressed added to the primary button (the primary button
  exposes an `aria-pressed` attribute). Verify: `npm test` fails; record
  the failing test names.
- [x] 2.23 aria-pressed omitted instead of "false" (the non-pressed
  toggle buttons omit the `aria-pressed` attribute). Verify: `npm test`
  fails; record the failing test names.
- [x] 2.24 Position disabled outside running (the position button is
  disabled when the phase is not running). Verify: `npm test` fails;
  record the failing test names.
- [x] 2.25 An extra icon (an additional svg is rendered). Verify:
  `npm test` fails; record the failing test names.
- [x] 2.26 Sound disabled by running instead of audio (the sound button is
  disabled only when the phase is not running, ignoring `audioEnabled`).
  Verify: `npm test` fails; record the failing test names.
- [x] 2.27 Position click ignored when audio is off (the position click is
  suppressed when `audioEnabled` is false). Verify: `npm test` fails;
  record the failing test names.
- [x] 2.28 Sound click while running also reports start/stop (the sound
  click invokes `onStartStop` as well as `onSoundPress` while running).
  Verify: `npm test` fails; record the failing test names.

## 3. Verification

- [x] 3.1 Run `npm run format:check`, `npm run lint`, `npm test`,
  `npm run build` and `openspec validate action-bar --strict` from the
  project root; all pass.

## Workflow follow-up

- Archive the change after the project's review requirements are
  satisfied.
- Verify the archived result.
