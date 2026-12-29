# settings-drawer Specification

## Purpose

Render a controlled settings drawer: nothing while closed, and while open
a modal "Settings" dialog with a heading, a close button, two switches,
three button groups and a footer note, where every value follows settings
and each control reports only its own callback.

## Requirements

### Requirement: the full state of the open dialog
While open, the drawer SHALL render the full state in DOM order: backdrop,
dialog, level-2 "Settings" heading, "Close settings" button, "Audio
cues" switch, "Visual hints" switch, "Letter set" group, "Spoken voice"
group, "Session length" group, footer note. Every `aria-checked` and
`aria-pressed` follows the settings. Baseline: audio off, hints on,
letter set 9, voice male, session length 40. Scenarios use the baseline
unless stated and refer to "the full state" as defined here.

#### Scenario: the open dialog renders the full state
- **WHEN** the drawer is rendered open with the baseline settings
- **THEN** the full state is present: the dialog is a `role="dialog"`
  `aria-modal="true"` element with accessible name "Settings"; the
  backdrop `div` is `aria-hidden="true"`; the heading "Settings" is
  present; the "Close settings" button is present and its icon is
  `aria-hidden="true"`; the footer note "Changes apply immediately to
  the next block." is present; the "Audio cues" switch exposes
  `aria-checked` "false" and the "Visual hints" switch "true", in that
  order, each with its reference description; the "Letter set" group
  contains "5 consonants" (`aria-pressed` "false") then "9 consonants"
  (`aria-pressed` "true"); the "Spoken voice" group contains "Female"
  (`aria-pressed` "false") then "Male" (`aria-pressed` "true"); the
  "Session length" group contains "20" (`aria-pressed` "false") then
  "40" (`aria-pressed` "true") then "60" (`aria-pressed` "false"); no
  callback is invoked

### Requirement: the drawer renders nothing while closed
The drawer SHALL render nothing at all when closed. It SHALL render the
full state when open.

#### Scenario: rendering while closed renders nothing at all
- **WHEN** the drawer is rendered closed with the baseline settings
- **THEN** nothing at all is rendered: no dialog, no backdrop, no
  heading, no close button, no switches, no group buttons and no footer
  note are present, and no callback is invoked

#### Scenario: open then closed then open renders the full state, then nothing, then the full state again
- **WHEN** the drawer is rendered open with the baseline settings, then
  rendered again closed, then rendered again open with audio on, visual
  hints off, letter set 5, voice female, session length 60
- **THEN** after the first render the full state is present with the
  baseline settings; after the second render nothing at all is present;
  after the third render the full state is present with the second
  settings (audio `aria-checked` "true", hints "false", "5 consonants"
  `aria-pressed` "true", "Female" "true", "20" "true", all others
  "false"); no callback is invoked by any render

### Requirement: the backdrop closes and the close button calls the close report; a click inside the dialog does not
While open, the drawer SHALL render a backdrop that calls the close
report when clicked. The "Close settings" button SHALL call the close
report. A click on the dialog element, on the heading or on the footer
note SHALL NOT call the close report.

#### Scenario: the backdrop calls the close report
- **WHEN** the drawer is rendered open with the baseline settings, and
  the backdrop is clicked
- **THEN** the close report is invoked exactly once and no other
  callback is invoked, and the full state is still present

#### Scenario: the close button calls the close report
- **WHEN** the drawer is rendered open with the baseline settings, and
  the "Close settings" button is clicked
- **THEN** the close report is invoked exactly once and no other
  callback is invoked, and the full state is still present

#### Scenario: a click inside the dialog does not close
- **WHEN** the drawer is rendered open with the baseline settings, and
  the dialog element, the heading and the footer note are clicked in
  this order
- **THEN** the close report is not invoked by any of the clicks, and no
  other callback is invoked, and the full state is still present

### Requirement: the two switches follow their settings and carry their reference descriptions
While open, the drawer SHALL render a `role="switch"` button named
"Audio cues" whose `aria-checked` follows the audio setting and whose
accessible description is the audio reference text, and a `role="switch"`
button named "Visual hints" whose `aria-checked` follows the visual
hints setting and whose accessible description is the visual hints
reference text. The "Audio cues" switch SHALL be first and the "Visual
hints" switch SHALL be second in DOM order.

#### Scenario: the audio switch is checked and described when audio is on
- **WHEN** the drawer is rendered open with audio on, visual hints off,
  letter set 9, voice male, session length 40, and the "Audio cues"
  switch is clicked
- **THEN** the "Audio cues" switch exposes `aria-checked` "true" and its
  accessible description is "Training in silence still scores the
  position channel."; the "Visual hints" switch exposes `aria-checked`
  "false" and its accessible description is "Emphasise the lit cell with
  a crisp border for beginners."; the two switches are "Audio cues" then
  "Visual hints" in order; the audio toggle report is invoked exactly
  once and the visual hints, letter set, voice, session length and close
  reports are not; the `aria-checked` values of both switches are
  unchanged by the click

#### Scenario: the visual hints switch is checked and described when hints are on
- **WHEN** the drawer is rendered open with the baseline settings, and
  the "Visual hints" switch is clicked
- **THEN** the "Visual hints" switch exposes `aria-checked` "true" and
  its accessible description is "Emphasise the lit cell with a crisp
  border for beginners."; the "Audio cues" switch exposes `aria-checked`
  "false" and its accessible description is "Training in silence still
  scores the position channel."; the two switches are "Audio cues" then
  "Visual hints" in order; the visual hints toggle report is invoked
  exactly once and the audio, letter set, voice, session length and
  close reports are not; the `aria-checked` values of both switches are
  unchanged by the click

#### Scenario: both switches follow new settings on rerender
- **WHEN** the drawer is rendered open with the baseline settings, then
  rendered again with audio on, visual hints off, then rendered again
  with audio on, visual hints on
- **THEN** after the first render the "Audio cues" switch exposes
  `aria-checked` "false" and the "Visual hints" switch "true"; after the
  second render the "Audio cues" switch exposes "true" and the "Visual
  hints" switch "false"; after the third render the "Audio cues" switch
  exposes "true" and the "Visual hints" switch "true"; in every render
  the two switches are "Audio cues" then "Visual hints" in order, each
  carries its reference description, and no callback is invoked

#### Scenario: both switches are clicked in both states and the values stay unchanged
- **WHEN** the drawer is rendered open with audio on, visual hints off,
  letter set 9, voice male, session length 40, and the "Visual hints"
  switch is clicked, then rendered with audio off, visual hints on, and
  the "Audio cues" switch is clicked, then rendered with audio on,
  visual hints on, and the "Audio cues" and "Visual hints" switches are
  clicked in this order
- **THEN** the first click invokes the visual hints toggle report
  exactly once and the audio, letter set, voice, session length and
  close reports are not; the second click invokes the audio toggle
  report exactly once and the visual hints, letter set, voice, session
  length and close reports are not; the third click invokes the audio
  toggle report exactly once and the fourth invokes the visual hints
  toggle report exactly once, and no other callback is invoked in either
  case; the `aria-checked` values of both switches are unchanged by
  every click

### Requirement: the letter set group has options 5 and 9 in order, each reporting its value
While open, the drawer SHALL render a `role="group"` named "Letter set"
with two buttons in order: "5 consonants" (value 5) and "9 consonants"
(value 9). Each button's `aria-pressed` SHALL follow whether the letter
set setting matches its value. A click on either button SHALL call the
letter set report with that button's value, also when the button is
already selected, and SHALL NOT call any other callback.

#### Scenario: the letter set group reports 5 when the 5 button is clicked, selected or not
- **WHEN** the drawer is rendered open with the baseline settings, and
  the "5 consonants" button is clicked, then rendered again with letter
  set 5 and the "5 consonants" button is clicked again
- **THEN** in both renders the "Letter set" group contains, in order,
  "5 consonants" then "9 consonants"; after each render and each click
  the "5 consonants" button exposes `aria-pressed` "true" only when
  letter set is 5 and the "9 consonants" button exposes `aria-pressed`
  "true" only when letter set is 9; the first click invokes the letter
  set report with 5 exactly once and the second click invokes the letter
  set report with 5 exactly once; in both cases the audio, visual hints,
  voice, session length and close reports are not invoked

#### Scenario: the letter set group reports 9 when the 9 button is clicked, selected or not
- **WHEN** the drawer is rendered open with the baseline settings, and
  the "9 consonants" button is clicked, then rendered again with letter
  set 5 and the "9 consonants" button is clicked again
- **THEN** in both renders the "Letter set" group contains, in order,
  "5 consonants" then "9 consonants"; after each render and each click
  the "9 consonants" button exposes `aria-pressed` "true" only when
  letter set is 9 and the "5 consonants" button exposes `aria-pressed`
  "true" only when letter set is 5; the first click invokes the letter
  set report with 9 exactly once and the second click invokes the letter
  set report with 9 exactly once; in both cases the audio, visual hints,
  voice, session length and close reports are not invoked

### Requirement: the voice group has options Female and Male in order, each reporting its value
While open, the drawer SHALL render a `role="group"` named "Spoken
voice" with two buttons in order: "Female" (value "female") and "Male"
(value "male"). Each button's `aria-pressed` SHALL follow whether the
voice setting matches its value. A click on either button SHALL call
the voice report with that button's value, also when the button is
already selected, and SHALL NOT call any other callback.

#### Scenario: the voice group reports female when the Female button is clicked, selected or not
- **WHEN** the drawer is rendered open with the baseline settings, and
  the "Female" button is clicked, then rendered again with voice female
  and the "Female" button is clicked again
- **THEN** in both renders the "Spoken voice" group contains, in order,
  "Female" then "Male"; after each render and each click the "Female"
  button exposes `aria-pressed` "true" only when voice is female and
  the "Male" button exposes `aria-pressed` "true" only when voice is
  male; the first click invokes the voice report with "female" exactly
  once and the second click invokes the voice report with "female"
  exactly once; in both cases the audio, visual hints, letter set,
  session length and close reports are not invoked

#### Scenario: the voice group reports male when the Male button is clicked, selected or not
- **WHEN** the drawer is rendered open with the baseline settings, and
  the "Male" button is clicked, then rendered again with voice female
  and the "Male" button is clicked again
- **THEN** in both renders the "Spoken voice" group contains, in order,
  "Female" then "Male"; after each render and each click the "Male"
  button exposes `aria-pressed` "true" only when voice is male and the
  "Female" button exposes `aria-pressed` "true" only when voice is
  female; the first click invokes the voice report with "male" exactly
  once and the second click invokes the voice report with "male" exactly
  once; in both cases the audio, visual hints, letter set, session
  length and close reports are not invoked

### Requirement: the session length group has options 20, 40 and 60 in order, each reporting its value
While open, the drawer SHALL render a `role="group"` named "Session
length" with three buttons in order: "20" (value 20), "40" (value 40)
and "60" (value 60). Each button's `aria-pressed` SHALL follow whether
the session length setting matches its value. A click on any button
SHALL call the session length report with that button's value, also when
the button is already selected, and SHALL NOT call any other callback.

#### Scenario: the session length group reports 20 when the 20 button is clicked, selected or not
- **WHEN** the drawer is rendered open with the baseline settings, and
  the "20" button is clicked, then rendered again with session length
  20 and the "20" button is clicked again
- **THEN** in both renders the "Session length" group contains, in
  order, "20" then "40" then "60"; after each render and each click the
  "20" button exposes `aria-pressed` "true" only when session length is
  20, the "40" button only when 40 and the "60" button only when 60;
  the first click invokes the session length report with 20 exactly once
  and the second click invokes the session length report with 20 exactly
  once; in both cases the audio, visual hints, letter set, voice and
  close reports are not invoked

#### Scenario: the session length group reports 40 when the 40 button is clicked, selected or not
- **WHEN** the drawer is rendered open with the baseline settings, and
  the "40" button is clicked, then rendered again with session length
  60 and the "40" button is clicked again
- **THEN** in both renders the "Session length" group contains, in
  order, "20" then "40" then "60"; after each render and each click the
  "40" button exposes `aria-pressed` "true" only when session length is
  40, the "20" button only when 20 and the "60" button only when 60;
  the first click invokes the session length report with 40 exactly once
  and the second click invokes the session length report with 40 exactly
  once; in both cases the audio, visual hints, letter set, voice and
  close reports are not invoked

#### Scenario: the session length group reports 60 when the 60 button is clicked, selected or not
- **WHEN** the drawer is rendered open with the baseline settings, and
  the "60" button is clicked, then rendered again with session length
  60 and the "60" button is clicked again
- **THEN** in both renders the "Session length" group contains, in
  order, "20" then "40" then "60"; after each render and each click the
  "60" button exposes `aria-pressed` "true" only when session length is
  60, the "20" button only when 20 and the "40" button only when 40;
  the first click invokes the session length report with 60 exactly once
  and the second click invokes the session length report with 60 exactly
  once; in both cases the audio, visual hints, letter set, voice and
  close reports are not invoked

### Requirement: a click changes nothing and new settings move every state
A click on any control SHALL NOT change the `aria-checked` or
`aria-pressed` values, the open or closed state, or any other part of
the full state. New settings SHALL move every state: the switch
`aria-checked` values, the group `aria-pressed` values and the open or
closed state all follow the current settings on every render.

#### Scenario: a click changes no value and the full state follows new settings
- **WHEN** the drawer is rendered open with the baseline settings, and
  the "Audio cues" switch, the "5 consonants" button and the "20"
  button are clicked in this order, then rendered again with audio on,
  visual hints off, letter set 5, voice female, session length 60
- **THEN** after the first render and after every click the full state
  matches the baseline settings (audio `aria-checked` "false", hints
  "true", "9 consonants" `aria-pressed` "true", "Male" "true", "40"
  "true", all others "false"); after the second render the full state
  matches the second settings (audio `aria-checked` "true", hints
  "false", "5 consonants" `aria-pressed` "true", "Female" "true", "20"
  "true", all others "false"); the three clicks invoke the audio toggle
  report, the letter set report with 5 and the session length report
  with 20 exactly once each, and no other callback is invoked
