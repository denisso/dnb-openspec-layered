# Tasks

## 1. Settings drawer component and test

- [ ] 1.1 Create the presentational settings drawer in `src/components/`
  with props `open` (boolean), `settings` (a `GameSettings` type import
  only), `onClose`, `onToggleAudio`, `onToggleVisualHints`,
  `onChangeLetterSet` (`(size: LetterSetSize) => void`), `onChangeVoice`
  (`(voice: VoiceType) => void`) and `onChangeSessionLength`
  (`(length: SessionLength) => void`), keeping no internal state: while
  `open` is false it renders `null`; while open it renders a fragment
  with a `div` backdrop (`aria-hidden="true"`, calls `onClose`) and an
  `aside` dialog (`role="dialog"`, `aria-modal="true"`,
  `aria-label="Settings"`) containing an `h2` "Settings" heading, a
  "Close settings" `button` (calls `onClose`, its `X` icon is
  `aria-hidden="true"`), the two `role="switch"` buttons "Audio cues"
  (first, `aria-checked` from `settings.audioEnabled`,
  `aria-describedby` pointing at the "Training in silence still scores
  the position channel." span) and "Visual hints" (second,
  `aria-checked` from `settings.visualHints`, `aria-describedby`
  pointing at the "Emphasise the lit cell with a crisp border for
  beginners." span), the three `role="group"` button groups with
  `aria-labelledby` to their visible labels — "Letter set" ("5
  consonants" value 5 and "9 consonants" value 9, in order,
  `aria-pressed` from `settings.letterSetSize`), "Spoken voice"
  ("Female" value "female" and "Male" value "male", in order,
  `aria-pressed` from `settings.voiceType`) and "Session length" ("20"
  value 20, "40" value 40 and "60" value 60, in order, `aria-pressed`
  from `settings.sessionLength`, options from `SESSION_LENGTH_OPTIONS`)
  — and the footer note "Changes apply immediately to the next block.";
  a click on the dialog element, the heading or the footer note does
  not call `onClose`; each switch calls only its own callback, each
  group button calls only its own callback with the button's value,
  also for the already selected option, and a click changes no
  `aria-checked`/`aria-pressed` value. Layout, class names, texts and
  element structure match the reference `SettingsDrawer.tsx`
  (denisso/dual-and-back-stitch) verbatim; the close icon is
  `aria-hidden` as in the reference. Create the colocated test in the
  same task: one test per spec scenario, named exactly like the
  scenario, using `fireEvent` for clicks and `rerender` for new values,
  each test using the settings written in its scenario (unmentioned
  ones are the baseline: audio off, visual hints on, letter set 9,
  voice male, session length 40), giving each button group an
  accessible name from its visible label (`role="group"` with
  `aria-labelledby`) and asserting option order inside it, asserting
  exactly the THEN of its scenario. Verify: `npm test` runs the new
  tests green, `npm run lint` and `npm run format:check` pass on the
  new files.

## 2. Mutations (apply phase)

Each task applies exactly one mutation to the drawer component in
`src/components/`, runs `npm test`, records the failing test names in
the task result, then reverts the mutation. No other code changes.
Every mutation is run and reported with the failing test names; a
surviving mutant means the test is fixed, not the mutation.

- [ ] 2.1 Audio switch frozen at the first render (the "Audio cues"
  `aria-checked` is captured from the first `settings.audioEnabled` and
  does not follow later props). Verify: `npm test` fails; record the
  failing test names.
- [ ] 2.2 Visual hints switch frozen at the first render (the "Visual
  hints" `aria-checked` is captured from the first
  `settings.visualHints` and does not follow later props). Verify:
  `npm test` fails; record the failing test names.
- [ ] 2.3 Letter set group frozen at the first render (the
  `aria-pressed` values of the "5 consonants" and "9 consonants"
  buttons are captured from the first `settings.letterSetSize` and do
  not follow later props). Verify: `npm test` fails; record the failing
  test names.
- [ ] 2.4 Voice group frozen at the first render (the `aria-pressed`
  values of the "Female" and "Male" buttons are captured from the first
  `settings.voiceType` and do not follow later props). Verify: `npm
  test` fails; record the failing test names.
- [ ] 2.5 Session length group frozen at the first render (the
  `aria-pressed` values of the "20", "40" and "60" buttons are captured
  from the first `settings.sessionLength` and do not follow later
  props). Verify: `npm test` fails; record the failing test names.
- [ ] 2.6 Local state updated on click (a switch or group selection is
  kept in component state and changes when a control is clicked, so the
  `aria-checked`/`aria-pressed` values change after a click). Verify:
  `npm test` fails; record the failing test names.
- [ ] 2.7 Audio and hints callbacks swapped (the "Audio cues" switch
  calls the visual hints toggle report and the "Visual hints" switch
  calls the audio toggle report). Verify: `npm test` fails; record the
  failing test names.
- [ ] 2.8 A letter set click also reports an audio toggle (a letter set
  button click invokes the audio toggle report as well as the letter
  set report). Verify: `npm test` fails; record the failing test names.
- [ ] 2.9 Letter set always reports 9 (the "5 consonants" button
  reports 9). Verify: `npm test` fails; record the failing test names.
- [ ] 2.10 Voice always reports "male" (the "Female" button reports
  "male"). Verify: `npm test` fails; record the failing test names.
- [ ] 2.11 Session length always reports 40 (the "20" button reports 40
  and the "60" button reports 40). Verify: `npm test` fails; record the
  failing test names.
- [ ] 2.12 Click on the selected option ignored: letter set (a letter
  set button does not call the letter set report when the option is
  already selected). Verify: `npm test` fails; record the failing test
  names.
- [ ] 2.13 Click on the selected option ignored: voice (a voice button
  does not call the voice report when the option is already selected).
  Verify: `npm test` fails; record the failing test names.
- [ ] 2.14 Click on the selected option ignored: session length (a
  session length button does not call the session length report when
  the option is already selected). Verify: `npm test` fails; record the
  failing test names.
- [ ] 2.15 Switch not reporting when on: audio (the "Audio cues" switch
  does not call the audio toggle report when audio is already on).
  Verify: `npm test` fails; record the failing test names.
- [ ] 2.16 Switch not reporting when on: hints (the "Visual hints"
  switch does not call the visual hints toggle report when hints are
  already on). Verify: `npm test` fails; record the failing test names.
- [ ] 2.17 Backdrop not closing (the backdrop click does not call the
  close report). Verify: `npm test` fails; record the failing test
  names.
- [ ] 2.18 Close button not closing (the close button click does not
  call the close report). Verify: `npm test` fails; record the failing
  test names.
- [ ] 2.19 Click inside closing: the dialog element calls the close
  report (a click on the dialog element invokes the close report).
  Verify: `npm test` fails; record the failing test names.
- [ ] 2.20 Rendering while closed (the dialog, backdrop or controls are
  rendered even when the drawer is closed). Verify: `npm test` fails;
  record the failing test names.
- [ ] 2.21 Backdrop without aria-hidden (the backdrop `div` is not
  `aria-hidden="true"`). Verify: `npm test` fails; record the failing
  test names.
- [ ] 2.22 Dialog without aria-modal (the dialog element is not
  `aria-modal="true"`). Verify: `npm test` fails; record the failing
  test names.
- [ ] 2.23 Switches swapped (the "Audio cues" and "Visual hints"
  switches are rendered in the wrong order). Verify: `npm test` fails;
  record the failing test names.
- [ ] 2.24 Groups swapped (the "Letter set", "Spoken voice" and
  "Session length" groups are rendered in a different order). Verify:
  `npm test` fails; record the failing test names.
- [ ] 2.25 Session length options reversed (the "Session length" group
  renders "60", "40", "20" instead of "20", "40", "60"). Verify: `npm
  test` fails; record the failing test names.
- [ ] 2.26 Session length group without aria-labelledby (the "Session
  length" group has no `aria-labelledby`, so it has no accessible name
  from its visible label). Verify: `npm test` fails; record the failing
  test names.
- [ ] 2.27 Missing description: audio (the "Audio cues" switch's
  `aria-describedby` is dropped, so the accessible description is
  empty). Verify: `npm test` fails; record the failing test names.
- [ ] 2.28 Missing description: hints (the "Visual hints" switch's
  `aria-describedby` is dropped, so the accessible description is
  empty). Verify: `npm test` fails; record the failing test names.
- [ ] 2.29 Close icon not hidden (the `X` icon inside the close button
  is not `aria-hidden="true"`). Verify: `npm test` fails; record the
  failing test names.
- [ ] 2.30 Backdrop rendered while closed (the backdrop `div` is
  rendered even when the drawer is closed). Verify: `npm test` fails;
  record the failing test names.
- [ ] 2.31 Audio description id moved to the label (the `aria-describedby`
  on the "Audio cues" switch points at the label span instead of the
  description span). Verify: `npm test` fails; record the failing test
  names.
- [ ] 2.32 Hints description id moved to the label (the `aria-describedby`
  on the "Visual hints" switch points at the label span instead of the
  description span). Verify: `npm test` fails; record the failing test
  names.
- [ ] 2.33 Selected "5" reports 9 (the "5 consonants" button reports 9
  when the letter set is 5). Verify: `npm test` fails; record the
  failing test names.
- [ ] 2.34 Selected "Female" reports "male" (the "Female" button reports
  "male" when voice is female). Verify: `npm test` fails; record the
  failing test names.
- [ ] 2.35 Selected "20" reports 40 (the "20" button reports 40 when
  session length is 20). Verify: `npm test` fails; record the failing
  test names.
- [ ] 2.36 Heading rendered as h3 (the "Settings" heading is an `h3`
  instead of `h2`). Verify: `npm test` fails; record the failing test
  names.
- [ ] 2.37 Groups rendered before the switches (the three groups are
  rendered before the two switches). Verify: `npm test` fails; record
  the failing test names.
- [ ] 2.38 Close report called during render (the close report is invoked
  when the drawer renders, not only on a backdrop or close button
  click). Verify: `npm test` fails; record the failing test names.

## 3. Verification

- [ ] 3.1 Run `npm run format:check`, `npm run lint`, `npm test`,
  `npm run build` and `openspec validate settings-drawer --strict` from
  the project root; all pass.

## Workflow follow-up

- Archive the change after the project's review requirements are
  satisfied.
- Verify the archived result.
