# Tasks

## 1. App wiring

The integration suite renders `<App />` with the real hooks and
components in jsdom (`// @vitest-environment jsdom`), `vi.useFakeTimers()`,
a stubbed `window.localStorage` (cleared, then seeded with non-default
stored settings where the scenario allows), a stubbed `Math.random`
whose controlled series is built by a helper from explicit positions
and letters (draw order: position, letter, and from index `nLevel` two
match draws; the helper always returns 0.99 for match draws), and
stubbed `window.speechSynthesis` / `SpeechSynthesisUtterance` whose
`speak` records the utterance at call time and whose `cancel` counts
calls. Time is advanced in steps, one `act` per step boundary; one
large advance inside one act stops at trial 2. `speak()` also calls
`cancel`, so for Stop the test asserts the increase in cancel calls.
One test per scenario, named like the spec scenario. Every `THEN`
asserts exactly what the spec scenario asserts. The suite covers every
derived value and every callback wired in App. `cleanup()` runs before
the stubs are removed.

- [x] 1.1 Write `src/App.tsx` (compose `useGameLoop`, `useSettings`,
  `readStoredBestClearedN`, `useSaveBestClearedN`, `useKeyboard` with the
  five presentational components; the two independent UI flags and the
  render-time phase adjustment for the panel; the `SESSION_LENGTH_OPTIONS.find`
  block-length derivation without a cast) and
  `src/App.test.tsx` (the integration suite above); verify `npm test`
  runs the new suite green.

## 2. Page shell

- [x] 2.1 Replace `index.html` with the reference shell (title
  "Dual N-Back", the description/OG/Twitter metas, the font preconnects
  and the Google Fonts link for IBM Plex Mono, Inter and Plus Jakarta
  Sans, the body classes `bg-surface text-on-surface font-body
  antialiased selection:bg-surface-variant selection:text-on-surface`
  around `#root`); keep the existing favicon link; verify a jsdom
  document test (`src/indexHtml.test.ts`, `import '../index.html?raw'`,
  parsed with `DOMParser`) asserts the title, the description meta
  content, the OG and Twitter metas, the preconnects, the fonts link
  and the body classes, and `npm run build` succeeds.

## 3. Mutation checks

For each mutation: edit `src/App.tsx` (or the test, where noted), run
`npm test`, confirm at least one test fails and record the failing
test's name, then revert the edit. A mutation that survives (no test
fails) means a test is missing: add the failing test to
`src/App.test.tsx`, add a new spec scenario to
`specs/game-shell/spec.md`, and keep both (do not revert them). Each
task is one mutation, one rule. No results are recorded now.

Derived values:

- [x] 3.1 Header trial number uses the raw index, not index + 1, while
  running/complete; run `npm test`, name the failing test, revert.
- [x] 3.2 Header trial number is index + 1 only while running, dropping
  the complete phase; run `npm test`, name the failing test, revert.
- [x] 3.3 Header trial number is 1 instead of 0 outside a block; run
  `npm test`, name the failing test, revert.
- [x] 3.4 Header session length always uses the current setting
  (reference behavior), dropping the block-length rule while
  running/complete; run `npm test`, name the failing test, revert.
- [x] 3.5 Header session length uses the block length only while
  running, not while complete; run `npm test`, name the failing test,
  revert.
- [x] 3.6 Action-bar audio always uses the current setting (reference
  behavior), not the block's flag while running; run `npm test`, name
  the failing test, revert.
- [x] 3.7 Action-bar audio inverts the block's flag while running
  (disabled when the block audio is on); run `npm test`, name the
  failing test, revert.
- [x] 3.8 Grid active cell ignores stimulus visibility and stays lit
  after the hide boundary; run `npm test`, name the failing test,
  revert.
- [x] 3.9 Grid feedback is drawn on cell 0 instead of the current
  trial's cell; run `npm test`, name the failing test, revert.
- [x] 3.10 Panel position accuracy is computed inline (hits / total
  without round) instead of the domain accuracy function; run
  `npm test`, name the failing test, revert.
- [x] 3.11 Panel position and sound accuracies are swapped between the
  channels; run `npm test`, name the failing test, revert.
- [x] 3.12 Panel audio state comes from the current audio setting
  instead of the finished block; run `npm test`, name the failing test,
  revert.
- [x] 3.13 Panel level is frozen to the block's started value instead
  of following the current level; run `npm test`, name the failing
  test, revert.
- [x] 3.14 Panel session length is frozen to the block's started value
  instead of following the current setting; run `npm test`, name the
  failing test, revert.
- [x] 3.15 Panel interval is frozen to the block's started value
  instead of following the current interval; run `npm test`, name the
  failing test, revert.
- [x] 3.16 Panel does not open when a block completes; run `npm test`,
  name the failing test, revert.
- [x] 3.17 Panel open flag is derived from `state.phase === 'complete'`
  (reopens after a close while complete); run `npm test`, name the
  failing test, revert.
- [x] 3.18 Panel closes when the level changes after completion; run
  `npm test`, name the failing test, revert.
- [x] 3.19 Panel closes when the speed changes after completion; run
  `npm test`, name the failing test, revert.
- [x] 3.20 Panel does not close when a new block starts; run `npm test`,
  name the failing test, revert.
- [x] 3.21 Best cleared N is re-read from storage on every render
  (effect) instead of once in the lazy initializer; the test must count
  reads of the best-N key; run `npm test`, name the failing test,
  revert.
- [x] 3.22 Best cleared N is not persisted when a block is cleared
  (remove the `useSaveBestClearedN` call); run `npm test`, name the
  failing test, revert.

Callbacks:

- [x] 3.23 Header level select no longer calls the loop's level change;
  run `npm test`, name the failing test, revert.
- [x] 3.24 Header level select also closes the progress panel; run
  `npm test`, name the failing test, revert.
- [x] 3.25 Header speed select no longer calls the loop's interval
  change; run `npm test`, name the failing test, revert.
- [x] 3.26 Header open-settings no longer opens the settings drawer; run
  `npm test`, name the failing test, revert.
- [x] 3.27 Action-bar position press no longer routes to the loop's
  position press; run `npm test`, name the failing test, revert.
- [x] 3.28 Action-bar sound press no longer routes to the loop's sound
  press; run `npm test`, name the failing test, revert.
- [x] 3.29 Start does not close the settings drawer; run `npm test`,
  name the failing test, revert.
- [x] 3.30 Start does not close the progress panel; run `npm test`,
  name the failing test, revert.
- [x] 3.31 Stop does not end the block (phase stays running, trial not
  reset, speech not cancelled); run `npm test`, name the failing test,
  revert.
- [x] 3.32 "Next block" only closes the progress panel and does not
  start a block; run `npm test`, name the failing test, revert.
- [x] 3.33 Progress panel close control does not close the panel; run
  `npm test`, name the failing test, revert.
- [x] 3.34 Settings drawer close does not close the drawer; run
  `npm test`, name the failing test, revert.
- [x] 3.35 Settings drawer audio toggle does not flip the audio setting;
  run `npm test`, name the failing test, revert.
- [x] 3.36 Settings drawer visual-hints toggle does not flip the setting;
  run `npm test`, name the failing test, revert.
- [x] 3.37 Settings drawer letter-set change does not update the setting;
  run `npm test`, name the failing test, revert.
- [x] 3.38 Settings drawer voice change does not update the setting; run
  `npm test`, name the failing test, revert.
- [x] 3.39 Settings drawer session-length change does not update the
  setting; run `npm test`, name the failing test, revert.
- [x] 3.40 Keyboard A no longer routes to the position press; run
  `npm test`, name the failing test, revert.
- [x] 3.41 Keyboard L no longer routes to the sound press; run
  `npm test`, name the failing test, revert.
- [x] 3.42 Keyboard Escape closes the progress panel before the settings
  drawer when both are open (wrong order); run `npm test`, name the
  failing test, revert.

Fixed-value mutations (the value is fixed in App, not derived):

- [x] 3.43 Visual hints fixed to false; run `npm test`, name the failing
  test, revert.
- [x] 3.44 Grid phase fixed to idle; run `npm test`, name the failing
  test, revert.
- [x] 3.45 Grid level fixed to 2; run `npm test`, name the failing test,
  revert.
- [x] 3.46 Header level fixed to 2; run `npm test`, name the failing
  test, revert.
- [x] 3.47 Header interval fixed to 2000; run `npm test`, name the
  failing test, revert.
- [x] 3.48 Header running fixed to false; run `npm test`, name the
  failing test, revert.
- [x] 3.49 Action bar phase fixed to idle; run `npm test`, name the
  failing test, revert.
- [x] 3.50 posPressed and sndPressed swapped; run `npm test`, name the
  failing test, revert.
- [x] 3.51 Panel best N fixed to 1; run `npm test`, name the failing
  test, revert.
- [x] 3.52 Panel session length taken from the block (ignoring the
  current setting outside a block); run `npm test`, name the failing
  test, revert.
- [x] 3.53 Header session length uses the block length only while
  complete (not while running); run `npm test`, name the failing test,
  revert.
- [x] 3.54 Drawer receives default settings instead of the current
  settings; run `npm test`, name the failing test, revert.
- [x] 3.55 Initial best N fixed to 1 (ignoring the stored value); run
  `npm test`, name the failing test, revert.

For every mutation above, check that some spec scenario asserts the
affected value; if none does, add the scenario to
`specs/game-shell/spec.md` together with the test. A surviving mutant
means a new spec scenario plus its test, not only a test.

## 4. Verification

- [x] 4.1 Run `npm run format:check`, `npm run lint`, `npm test`,
  `npm run build` and `openspec validate app-wiring --strict`; all pass.