# Tasks

## 1. Component boundary: domain constants

- [x] 1.1 Update ARCHITECTURE.md: the `components` row of the dependency
  table allows importing types from all of `domain` and values only from
  `domain/constants`. Update eslint.config.js: keep the components
  no-restricted-imports rule for `domain` with `allowTypeImports: true`,
  but narrow the pattern to `(^|/)domain(?!/constants$)(/|$)` so value
  imports from `domain/constants` pass and value imports from any other
  domain module fail. Verify both ways with a temporary import, then
  remove it: a value import of `N_LEVELS` from `domain/constants` in a
  component passes `npm run lint`, and a value import from
  `domain/gameReducer` in a component fails `npm run lint`. Remove the
  temporary component afterwards; no code change remains.

## 2. Header component and test

- [x] 2.1 Create `src/components/Header.tsx` — presentational —
  `Header({ nLevel, intervalMs, trialNumber, sessionLength, running,
  onSelectLevel, onSelectSpeed, onOpenSettings })`. Level-1 heading
  "Dual N-Back" with a decorative title icon; `role="group"` "N-back
  level" with buttons "1-back".."4-back" in order from `N_LEVELS`;
  `role="group"` "Stimulus interval" with buttons "2.5 s", "2.0 s",
  "1.5 s" in this order from `SPEED_OPTIONS`; a decorative settings icon
  on the "Open settings" button; `aria-pressed` true only on the current
  level and speed; a click on a level/speed button calls the matching
  callback with the chosen value, also for the already pressed button,
  and the other two callbacks are not invoked; while `running` all seven
  level and speed buttons are disabled (including the pressed ones) and
  their clicks report nothing; the counter is a `role="group"` named
  "Trial counter" whose textContent is exactly "Trial {trialNumber} /
  {sessionLength}" (the space between "Trial" and the number is real
  text); "Open settings" button enabled always and reporting a click
  while running and not. The component keeps no internal state: pressed
  and disabled come from props only. Create the colocated
  `src/components/Header.test.tsx` in the same task: one test per spec
  scenario, named exactly like the spec scenario, asserting the pressed
  and disabled state of all seven buttons in each scenario, using
  non-default values (n-level 3 or 4, interval 1500, session 40 or 60),
  covering every level (1, 2, 3, 4) and every speed (2500, 2000, 1500),
  each of the three callbacks separately (the other two not called),
  running and not running, the level order click (1, 2, 3, 4), the speed
  order click (2500, 2000, 1500), clicking all seven buttons while
  running, the counter with two different pairs of values including 0
  (the counter element is a role="group" named "Trial counter", found by
  that role and name, and its textContent is compared exactly — never
  located by its own text), and both icons decorative. Verify: `npm
  test` runs the new tests green, `npm run lint` and `npm run
  format:check` pass on the new files.

## 3. Mutations (apply phase)

Each task applies exactly one mutation to `src/components/Header.tsx`,
runs `npm test`, records the failing test names in the task result, then
reverts the mutation. No other code changes. Every mutation is run and
reported with the failing test names; a surviving mutant means the test
is fixed, not the mutation.

- [x] 3.1 Pressed state fixed to one level (aria-pressed true only on
  "1-back" regardless of n-level). Verify: `npm test` fails; record the
  failing test names.
- [x] 3.2 Pressed state fixed to one speed (aria-pressed true only on
  "1.5 s" regardless of interval). Verify: `npm test` fails; record the
  failing test names.
- [x] 3.3 Level buttons enabled while running (the level buttons are not
  disabled when running). Verify: `npm test` fails; record the failing
  test names.
- [x] 3.4 Speed buttons enabled while running (the speed buttons are not
  disabled when running). Verify: `npm test` fails; record the failing
  test names.
- [x] 3.5 The pressed button stays enabled while running (the pressed
  level and speed buttons are excluded from being disabled while
  running). Verify: `npm test` fails; record the failing test names.
- [x] 3.6 A click on the pressed button is ignored (clicking an already
  pressed level or speed button invokes no callback). Verify: `npm test`
  fails; record the failing test names.
- [x] 3.7 Level click reports the current level (the level click reports
  the current nLevel instead of the chosen button value). Verify:
  `npm test` fails; record the failing test names.
- [x] 3.8 Speed click reports the current speed (the speed click reports
  the current intervalMs instead of the chosen button value). Verify:
  `npm test` fails; record the failing test names.
- [x] 3.9 Counter ignores trialNumber (the counter always shows 0 for
  the trial number). Verify: `npm test` fails; record the failing test
  names.
- [x] 3.10 Counter ignores sessionLength (the counter always shows the
  default session length for the second number). Verify: `npm test`
  fails; record the failing test names.
- [x] 3.11 Settings disabled while running (the settings button is
  disabled while running). Verify: `npm test` fails; record the failing
  test names.
- [x] 3.12 Settings icon not marked decorative (the settings icon is not
  hidden from assistive technology). Verify: `npm test` fails; record the
  failing test names.
- [x] 3.13 Title icon not marked decorative (the title icon is not hidden
  from assistive technology). Verify: `npm test` fails; record the
  failing test names.
- [x] 3.14 Level buttons in reverse order (the level buttons are rendered
  in reverse order). Verify: `npm test` fails; record the failing test
  names.
- [x] 3.15 Speed buttons in reverse order (the speed buttons are rendered
  in reverse order). Verify: `npm test` fails; record the failing test
  names.
- [x] 3.16 Buttons rendered outside their groups (the level and speed
  buttons are rendered outside their role="group" containers). Verify:
  `npm test` fails; record the failing test names.
- [x] 3.17 aria-pressed omitted instead of "false" (non-pressed buttons
  omit the aria-pressed attribute). Verify: `npm test` fails; record the
  failing test names.
- [x] 3.18 Pressed level frozen at the first render (the pressed level is
  captured from the first n-level and does not follow later props).
  Verify: `npm test` fails; record the failing test names.
- [x] 3.19 Pressed speed frozen at the first render (the pressed speed is
  captured from the first interval and does not follow later props).
  Verify: `npm test` fails; record the failing test names.
- [x] 3.20 Pressed level kept in local state and updated on click (the
  pressed level lives in component state instead of coming from props and
  changes when a level button is clicked). Verify: `npm test` fails;
  record the failing test names.
- [x] 3.21 Counter numbers chosen by `running` instead of the props
  (running ? 17 : 0 and running ? 60 : 40). Verify: `npm test` fails;
  record the failing test names.
- [x] 3.22 An extra non-decorative icon (an additional svg without
  aria-hidden is rendered). Verify: `npm test` fails; record the failing
  test names.
- [x] 3.23 Disabled level and speed state frozen at the first render (the
  level and speed buttons are disabled from a captured `running` value
  instead of the current `running` prop). Verify: `npm test` fails;
  record the failing test names.

## 4. Verification

- [x] 4.1 Run `npm run format:check`, `npm run lint`, `npm test`,
  `npm run build` and `openspec validate header --strict` from the
  project root; all pass.

## Workflow follow-up

- Archive the change after the project's review requirements are
  satisfied.
- Verify the archived result.
