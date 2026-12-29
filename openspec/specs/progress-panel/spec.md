# progress-panel Specification

## Purpose

Render a controlled block progress panel: nothing while closed, and while
open a summary with the level, trial count, interval, per-channel
accuracy and totals, a level meter, a close button and a next block
button, where every value follows the input and each button reports
only its own callback.

## Requirements

### Requirement: the full state of the open panel
While open, the panel SHALL render the full state in DOM order: aside,
article, header, the "Position" card, the "Sound" card, the totals row
(Hits, Misses, False alarms), the level meter, the footer. The meter
order is: label, best, the bars grid (aria-label="N-back level meter"),
the level labels 1, 2, 3, 4. Scenarios use the baseline values unless
stated and refer to "the full state" as defined in the first scenario.

#### Scenario: the open panel renders the full state
- **WHEN** the panel is rendered open with the baseline values
- **THEN** the full state is present: the aside is labelled "Block
  progress summary"; the heading "Block complete" is level 2; the
  summary line reads "3-back · 40 trials · 2.0 s"; the "Close summary"
  button is present and its `X` icon is `aria-hidden="true"`; the
  "Position" card shows "85%" and "31H · 5M · 1FA"; the "Sound" card
  shows "70%" and "22H · 7M · 3FA"; the totals row shows 53 Hits, 12
  Misses, 4 False alarms in that order; the meter has
  `aria-label="N-back level meter"`, the "Level meter (80%+ both
  channels)" label, the "Best: 2-back" label, four bars (level 3
  secondary, levels 1 and 2 primary, level 4 empty) and the labels 1,
  2, 3, 4 in that order; the "Next block" button is present and its
  `ArrowRight` icon is `aria-hidden="true"`; no callback is invoked

#### Scenario: open then closed then open renders the full state, then nothing, then the full state again
- **WHEN** the panel is rendered open with the baseline values, then
  rendered again closed, then rendered again open with level 1, best
  cleared 4, session length 60, interval 1500 ms, audio off, position
  accuracy 60, sound accuracy 40, position hits 17/misses 9/fa 2,
  sound hits 11/misses 13/fa 6
- **THEN** after the first render the full state is present with the
  baseline values; after the second render nothing at all is present;
  after the third render the full state is present with the second
  values: heading "Block complete", summary "1-back · 60 trials · 1.5
  s", "Position" card "60%" and "17H · 9M · 2FA", "Sound" card "Muted"
  and "Silent mode", totals 28 Hits, 22 Misses, 8 False alarms, the
  meter bars: level 1 secondary, levels 2, 3, 4 primary, "Best:
  4-back", the labels 1, 2, 3, 4; "Next block" present; no callback is
  invoked by any render

#### Scenario: while staying open every field follows new values
- **WHEN** the panel is rendered open with the baseline values, then
  rendered again open with level 1, best cleared 4, session length 60,
  interval 1500 ms, audio on, position accuracy 60, sound accuracy 40,
  position hits 17/misses 9/fa 2, sound hits 11/misses 13/fa 6, then
  rendered again open with audio off and the same other values
- **THEN** after the first render the full state has the baseline
  values; after the second render the full state has the second values
  with the "Sound" card showing "40%" and "11H · 13M · 6FA" and totals
  28 Hits, 22 Misses, 8 False alarms; after the third render the full
  state has the same values except the "Sound" card shows "Muted" and
  "Silent mode"; no callback is invoked by any render

### Requirement: the panel renders nothing while closed
The panel SHALL render nothing at all when closed. It SHALL render the
full state when open.

#### Scenario: rendering while closed renders nothing at all
- **WHEN** the panel is rendered closed with the baseline values
- **THEN** nothing at all is rendered: no aside, no article, no heading,
  no summary line, no close button, no cards, no totals, no meter, no
  next button, and no callback is invoked

### Requirement: the sound card shows the muted state when audio is off
While open, the "Sound" card SHALL show "Muted" as the accuracy value
and "Silent mode" as the counts line when audio is off; the totals row
SHALL still sum both channels. When audio is on the sound card SHALL
show the sound accuracy and the sound hit/miss/false-alarm counts.

#### Scenario: audio off shows Muted and Silent mode, totals still sum both channels
- **WHEN** the panel is rendered open with audio off, the baseline
  counts and accuracies, session length 40
- **THEN** the "Sound" card shows "Muted" and "Silent mode"; the totals
  row shows 53 Hits, 12 Misses, 4 False alarms (both channels summed)

#### Scenario: audio on shows the sound accuracy and counts
- **WHEN** the panel is rendered open with audio on, position accuracy
  85, sound accuracy 70, the baseline counts, session length 40
- **THEN** the "Sound" card shows "70%" and "22H · 7M · 3FA"; the
  totals row shows 53 Hits, 12 Misses, 4 False alarms

### Requirement: the level meter: current level wins over cleared, levels up to best are cleared, the rest are empty
While open, the meter SHALL show four bars for levels 1, 2, 3, 4. The
bar for the current level SHALL be the secondary color (winning over
cleared). Every level up to and including the best cleared level SHALL
be the primary color, except the current level which is secondary. The
remaining bars SHALL be the empty color. The "Best: {best}-back" label
SHALL show the best cleared level.

#### Scenario: all sixteen level and best combinations color each bar correctly
- **WHEN** the panel is rendered open with each combination of level
  (1, 2, 3, 4) and best cleared (1, 2, 3, 4), audio on, the baseline
  counts
- **THEN** for each combination the four bars are colored as follows
  (current = secondary, cleared = primary, above best = empty; the
  current level is current even when it is also cleared):

  | level | best | bar 1 | bar 2 | bar 3 | bar 4 |
  |-------|------|-------|-------|-------|-------|
  | 1 | 1 | current | empty | empty | empty |
  | 1 | 2 | current | cleared | empty | empty |
  | 1 | 3 | current | cleared | cleared | empty |
  | 1 | 4 | current | cleared | cleared | cleared |
  | 2 | 1 | cleared | current | empty | empty |
  | 2 | 2 | cleared | current | empty | empty |
  | 2 | 3 | cleared | current | cleared | empty |
  | 2 | 4 | cleared | current | cleared | cleared |
  | 3 | 1 | cleared | empty | current | empty |
  | 3 | 2 | cleared | cleared | current | empty |
  | 3 | 3 | cleared | cleared | current | empty |
  | 3 | 4 | cleared | cleared | current | cleared |
  | 4 | 1 | cleared | empty | empty | current |
  | 4 | 2 | cleared | cleared | empty | current |
  | 4 | 3 | cleared | cleared | cleared | current |
  | 4 | 4 | cleared | cleared | cleared | current |

  and the "Best: {best}-back" label matches the best cleared level for
  every combination

### Requirement: the close button calls only the close report
While open, the "Close summary" button SHALL call the close report and
no other callback. The "Next block" button SHALL NOT call the close
report.

#### Scenario: the close button calls only the close report
- **WHEN** the panel is rendered open with the baseline values, and the
  "Close summary" button is clicked
- **THEN** the close report is invoked exactly once and the next report
  is not invoked

### Requirement: the next block button calls only the next report
While open, the "Next block" button SHALL call the next report and no
other callback. The "Close summary" button SHALL NOT call the next
report.

#### Scenario: the next block button calls only the next report
- **WHEN** the panel is rendered open with the baseline values, and the
  "Next block" button is clicked
- **THEN** the next report is invoked exactly once and the close report
  is not invoked

### Requirement: the summary line shows the level, trials and interval with one decimal
While open, the summary line SHALL read "{level}-back · {trials}
trials · {interval} s" where the interval is shown with exactly one
decimal place.

#### Scenario: every interval renders with one decimal
- **WHEN** the panel is rendered open with interval 2500 ms, then
  rendered again with 2000 ms, then rendered again with 1500 ms, each
  with session length 40 and level 3
- **THEN** the summary line reads "3-back · 40 trials · 2.5 s", then
  "3-back · 40 trials · 2.0 s", then "3-back · 40 trials · 1.5 s"

#### Scenario: every session length renders in the summary line
- **WHEN** the panel is rendered open with session length 20, then
  rendered again with 40, then rendered again with 60, each with level
  3 and interval 2000 ms
- **THEN** the summary line reads "3-back · 20 trials · 2.0 s", then
  "3-back · 40 trials · 2.0 s", then "3-back · 60 trials · 2.0 s"

### Requirement: both icons are aria-hidden
The "Close summary" button's `X` icon and the "Next block" button's
`ArrowRight` icon SHALL be `aria-hidden="true"`.

#### Scenario: both icons are aria-hidden
- **WHEN** the panel is rendered open with the baseline values
- **THEN** the `X` icon inside the "Close summary" button has
  `aria-hidden="true"` and the `ArrowRight` icon inside the "Next block"
  button has `aria-hidden="true"`
