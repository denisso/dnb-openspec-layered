# Tasks

## 1. Progress panel component and test

- [x] 1.1 Create the presentational progress panel in `src/components/`
  with props `open` (boolean), `nLevel` (an `NLevel` type import only),
  `bestClearedN` (an `NLevel`), `sessionLength` (a `SessionLength`),
  `intervalMs` (an `IntervalMs`), `audioEnabled` (boolean), `stats` (a
  `BlockStats`), `posAccuracy` (number), `sndAccuracy` (number),
  `onClose` (() => void) and `onNextBlock` (() => void), keeping no
  internal state: while `open` is false it renders `null`; while open it
  renders an `aside` (`aria-label="Block progress summary"`, not a
  dialog) containing an `article` with a `header` (level-2 "Block
  complete" heading, the summary line "{level}-back · {trials} trials ·
  {interval} s" with the interval to one decimal, a "Close summary"
  `button` whose `X` icon is `aria-hidden="true"`, calls `onClose`), the
  "Position" card (visible text "Position", the `posAccuracy` value as
  "{posAccuracy}%", the counts "{stats.pos.hits}H · {stats.pos.misses}M
  · {stats.pos.fa}FA") then the "Sound" card (visible text "Sound", the
  `sndAccuracy` as "{sndAccuracy}%" when audio is on, "Muted" and
  "Silent mode" when audio is off, the sound counts when audio is on),
  the totals row (visible texts "Hits", "Misses", "False alarms", each
  summing both channels), the level meter (`aria-label="N-back level
  meter"` with the "Level meter (80%+ both channels)" label, the "Best:
  {bestClearedN}-back" label, four bars for levels 1-4: current level
  secondary, levels up to `bestClearedN` primary, the rest empty,
  current wins over cleared; the level labels 1, 2, 3, 4), and a
  `footer` with the "Next block" `button` (visible text "Next block",
  calls `onNextBlock`, its `ArrowRight` icon is `aria-hidden="true"`);
  a click on the close button calls only `onClose`, a click on "Next
  block" calls only `onNextBlock`, and no other element calls either
  callback. The channel cards and the totals row are plain elements
  without accessible names; tests find them by visible text. Layout,
  class names, texts, icons and element structure match the reference
  `ProgressPanel.tsx` (denisso/dual-and-back-stitch) verbatim; both
  icons are `aria-hidden` as in the reference. Create the colocated
  test in the same task: one test per spec scenario, named exactly like
  the scenario, using `fireEvent` for clicks and `rerender` for new
  values, each test using the values written in its scenario (unmentioned
  ones are the baseline: level 3, best cleared 2, session length 40,
  interval 2000 ms, audio on, position accuracy 85, sound accuracy 70,
  position hits 31/misses 5/fa 1, sound hits 22/misses 7/fa 3), using
  distinct numbers for every count and accuracy so swapped values fail,
  stating the DOM order once in the full-state definition, asserting
  accessible names and order (not only presence), asserting the
  container is empty while closed, and after each click asserting the
  call lists of both callbacks. Verify: `npm test` runs the new tests
  green, `npm run lint` and `npm run format:check` pass on the new
  files. Verified: 12 tests pass, lint clean, build clean, format:check
  clean.

## 2. Mutations (apply phase)

Each task applies exactly one mutation to the panel component in
`src/components/`, runs `npm test`, records the failing test names in
the task result, then reverts the mutation. No other code changes.
Every mutation is run and reported with the failing test names; a
surviving mutant means the test is fixed, not the mutation.

- [x] 2.1 Level frozen at the first render. Failing tests: the open
  panel renders the full state; open then closed then open renders the
  full state, then nothing, then the full state again; while staying
  open every field follows new values; all sixteen level and best
  combinations color each bar correctly.
- [x] 2.2 Best cleared frozen at the first render. Failing tests: open
  then closed then open renders the full state, then nothing, then the
  full state again; all sixteen level and best combinations color each
  bar correctly.
- [x] 2.3 Session length frozen at the first render. Failing tests:
  open then closed then open renders the full state, then nothing, then
  the full state again; while staying open every field follows new
  values; every session length renders in the summary line.
- [x] 2.4 Interval frozen at the first render. Failing tests: open then
  closed then open renders the full state, then nothing, then the full
  state again; while staying open every field follows new values; every
  interval renders with one decimal.
- [x] 2.5 Position accuracy frozen at the first render. Failing tests:
  open then closed then open renders the full state, then nothing, then
  the full state again.
- [x] 2.6 Sound accuracy frozen at the first render. Failing tests:
  while staying open every field follows new values.
- [x] 2.7 Position counts frozen at the first render. Failing tests:
  open then closed then open renders the full state, then nothing, then
  the full state again.
- [x] 2.8 Sound counts frozen at the first render. Failing tests: while
  staying open every field follows new values.
- [x] 2.9 Audio flag frozen at the first render. Failing tests: open
  then closed then open renders the full state, then nothing, then the
  full state again; while staying open every field follows new values;
  audio off shows Muted and Silent mode, totals still sum both channels.
- [x] 2.10 Accuracies swapped. Failing tests: the open panel renders
  the full state; open then closed then open renders the full state,
  then nothing, then the full state again; while staying open every
  field follows new values; audio on shows the sound accuracy and
  counts.
- [x] 2.11 Card counts swapped. Failing tests: the open panel renders
  the full state; open then closed then open renders the full state,
  then nothing, then the full state again; while staying open every
  field follows new values; audio on shows the sound accuracy and
  counts.
- [x] 2.12 Hits total from position only. Failing tests: the open panel
  renders the full state; open then closed then open renders the full
  state, then nothing, then the full state again; while staying open
  every field follows new values; audio off shows Muted and Silent
  mode, totals still sum both channels; audio on shows the sound
  accuracy and counts.
- [x] 2.13 Misses total from position only. Failing tests: the open
  panel renders the full state; open then closed then open renders the
  full state, then nothing, then the full state again; while staying
  open every field follows new values; audio off shows Muted and Silent
  mode, totals still sum both channels; audio on shows the sound
  accuracy and counts.
- [x] 2.14 False alarm total from position only. Failing tests: the
  open panel renders the full state; open then closed then open renders
  the full state, then nothing, then the full state again; while
  staying open every field follows new values; audio off shows Muted
  and Silent mode, totals still sum both channels; audio on shows the
  sound accuracy and counts.
- [x] 2.15 Accuracy shown when muted. Failing tests: open then closed
  then open renders the full state, then nothing, then the full state
  again; while staying open every field follows new values; audio off
  shows Muted and Silent mode, totals still sum both channels.
- [x] 2.16 Counts shown when muted. Failing tests: open then closed
  then open renders the full state, then nothing, then the full state
  again; while staying open every field follows new values; audio off
  shows Muted and Silent mode, totals still sum both channels.
- [x] 2.17 Current bar colored cleared. Failing tests: the open panel
  renders the full state; open then closed then open renders the full
  state, then nothing, then the full state again; all sixteen level and
  best combinations color each bar correctly.
- [x] 2.18 Best level colored empty. Failing tests: the open panel
  renders the full state; open then closed then open renders the full
  state, then nothing, then the full state again; all sixteen level and
  best combinations color each bar correctly.
- [x] 2.19 Interval without the fixed decimal. Failing tests: the open
  panel renders the full state; while staying open every field follows
  new values; every interval renders with one decimal; every session
  length renders in the summary line.
- [x] 2.20 Cards swapped. Failing tests: the open panel renders the
  full state; open then closed then open renders the full state, then
  nothing, then the full state again; while staying open every field
  follows new values; audio off shows Muted and Silent mode, totals
  still sum both channels; audio on shows the sound accuracy and
  counts.
- [x] 2.21 Totals columns swapped. Failing tests: the open panel
  renders the full state; open then closed then open renders the full
  state, then nothing, then the full state again; while staying open
  every field follows new values; audio off shows Muted and Silent
  mode, totals still sum both channels; audio on shows the sound
  accuracy and counts.
- [x] 2.22 Close also reports next. Failing tests: the close button
  calls only the close report.
- [x] 2.23 Next also reports close. Failing tests: the next block
  button calls only the next report.
- [x] 2.24 Close reports nothing. Failing tests: the close button
  calls only the close report.
- [x] 2.25 Next reports nothing. Failing tests: the next block button
  calls only the next report.
- [x] 2.26 Rendering while closed. Failing tests: rendering while
  closed renders nothing at all; open then closed then open renders the
  full state, then nothing, then the full state again; all sixteen
  level and best combinations color each bar correctly.
- [x] 2.27 X icon not hidden. Failing tests: the open panel renders
  the full state; both icons are aria-hidden.
- [x] 2.28 Arrow icon not hidden. Failing tests: the open panel
  renders the full state; both icons are aria-hidden.
- [x] 2.29 Whole cards swapped (the entire "Sound" card element is
  rendered before the "Position" card element). Failing tests: the open
  panel renders the full state; open then closed then open renders the
  full state, then nothing, then the full state again; while staying
  open every field follows new values; audio off shows Muted and Silent
  mode, totals still sum both channels; audio on shows the sound
  accuracy and counts.
- [x] 2.30 Meter block before totals (the level meter block is rendered
  before the totals row). Failing tests: the open panel renders the full
  state; open then closed then open renders the full state, then
  nothing, then the full state again; all sixteen level and best
  combinations color each bar correctly.
- [x] 2.31 Footer before header (the footer is rendered before the
  header inside the article). Failing tests: the open panel renders the
  full state; open then closed then open renders the full state, then
  nothing, then the full state again.
- [x] 2.32 Totals cells swapped (the Hits and Misses cells exchange
  their entire content). Failing tests: the open panel renders the full
  state; open then closed then open renders the full state, then
  nothing, then the full state again; audio off shows Muted and Silent
  mode, totals still sum both channels; audio on shows the sound
  accuracy and counts.
- [x] 2.33 Level labels reversed (the labels 4, 3, 2, 1 instead of 1,
  2, 3, 4). Failing tests: the open panel renders the full state; open
  then closed then open renders the full state, then nothing, then the
  full state again; all sixteen level and best combinations color each
  bar correctly.
- [x] 2.34 Position accuracy frozen while open (reset on close). Failing
  tests: open then closed then open renders the full state, then
  nothing, then the full state again; while staying open every field
  follows new values.
- [x] 2.35 Position counts frozen while open (reset on close). Failing
  tests: open then closed then open renders the full state, then
  nothing, then the full state again; while staying open every field
  follows new values.
- [x] 2.36 Best label frozen while open (reset on close). Failing tests:
  open then closed then open renders the full state, then nothing, then
  the full state again; all sixteen level and best combinations color
  each bar correctly.
- [x] 2.37 Current level in the bars frozen while open (reset on close).
  Failing tests: open then closed then open renders the full state, then
  nothing, then the full state again; while staying open every field
  follows new values; all sixteen level and best combinations color each
  bar correctly.
- [x] 2.38 Meter aria-label moved to the outer wrapper. Failing tests:
  the open panel renders the full state; all sixteen level and best
  combinations color each bar correctly.

## 3. Verification

- [x] 3.1 Run `npm run format:check`, `npm run lint`, `npm test`,
  `npm run build` and `openspec validate progress-panel --strict` from
  the project root; all pass.
