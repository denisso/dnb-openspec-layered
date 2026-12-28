# header Specification

## Purpose

Render the game header: the "Dual N-Back" title as a level-1 heading with
decorative icons, a group of N-back level buttons and a group of stimulus
interval buttons, a trial counter and a settings entry, with the current
level and speed pressed, all level and speed buttons disabled while
running, and clicks reporting the chosen value.

## Requirements

### Requirement: the title is a level-1 heading and the icons are decorative

The feature SHALL render the text "Dual N-Back" as a level-1 heading. The
header SHALL have exactly two icons, a title icon and a settings icon, and
both SHALL be decorative: hidden from assistive technology. No other icon
SHALL be present. A test can require exactly these two icons to be
present and hidden, so the feature cannot pass with no icons or with
extra icons.

#### Scenario: the title is a level-1 heading and icons are decorative

- **WHEN** the feature is rendered with n-level 3, interval 1500, session
  length 40, trial number 0 and not running
- **THEN** the level-1 heading "Dual N-Back" is present, the header has
  exactly two icons, the title icon and the settings icon, and both are
  hidden from assistive technology, the level buttons 1-back, 2-back,
  3-back, 4-back expose aria-pressed false, false, true, false and are
  enabled, and the speed buttons 2.5 s, 2.0 s, 1.5 s expose aria-pressed
  false, false, true and are enabled

### Requirement: the level group presses only the current level

The feature SHALL expose a group with the accessible name "N-back level"
containing four buttons labeled "1-back", "2-back", "3-back", "4-back" in
this order. Only the button matching the current n-level SHALL be pressed
(aria-pressed true); the other three SHALL not be pressed.

#### Scenario: n-level 3 presses only the 3-back button

- **WHEN** the feature is rendered with n-level 3, interval 1500, session
  length 40 and not running
- **THEN** the group "N-back level" contains the buttons "1-back",
  "2-back", "3-back", "4-back" in this order, the level buttons 1-back,
  2-back, 3-back, 4-back expose aria-pressed false, false, true, false
  and are enabled, and the speed buttons 2.5 s, 2.0 s, 1.5 s expose
  aria-pressed false, false, true and are enabled

#### Scenario: n-level 4 presses only the 4-back button while running

- **WHEN** the feature is rendered with n-level 4, interval 1500, session
  length 60 and running
- **THEN** the level buttons 1-back, 2-back, 3-back, 4-back expose
  aria-pressed false, false, false, true and all seven level and speed
  buttons are disabled, including the pressed 4-back and the pressed
  1.5 s

#### Scenario: n-level 2 presses only the 2-back button

- **WHEN** the feature is rendered with n-level 2, interval 2000, session
  length 40 and not running
- **THEN** the level buttons 1-back, 2-back, 3-back, 4-back expose
  aria-pressed false, true, false, false and are enabled, and the speed
  buttons 2.5 s, 2.0 s, 1.5 s expose aria-pressed false, true, false and
  are enabled

#### Scenario: n-level 1 presses only the 1-back button

- **WHEN** the feature is rendered with n-level 1, interval 2500, session
  length 60 and not running
- **THEN** the level buttons 1-back, 2-back, 3-back, 4-back expose
  aria-pressed true, false, false, false and are enabled, and the speed
  buttons 2.5 s, 2.0 s, 1.5 s expose aria-pressed true, false, false and
  are enabled

### Requirement: the interval group presses only the current speed

The feature SHALL expose a group with the accessible name "Stimulus
interval" containing three buttons labeled "2.5 s", "2.0 s", "1.5 s" in
this order. Only the button matching the current interval SHALL be pressed
(aria-pressed true); the other two SHALL not be pressed.

#### Scenario: interval 1500 presses only the 1.5 s button

- **WHEN** the feature is rendered with interval 1500, n-level 3, session
  length 40 and not running
- **THEN** the group "Stimulus interval" contains the buttons "2.5 s",
  "2.0 s", "1.5 s" in this order, the speed buttons 2.5 s, 2.0 s, 1.5 s
  expose aria-pressed false, false, true and are enabled, and the level
  buttons 1-back, 2-back, 3-back, 4-back expose aria-pressed false,
  false, true, false and are enabled

#### Scenario: interval 1500 presses only the 1.5 s button while running

- **WHEN** the feature is rendered with interval 1500, n-level 4, session
  length 60 and running
- **THEN** the speed buttons 2.5 s, 2.0 s, 1.5 s expose aria-pressed
  false, false, true and all seven level and speed buttons are disabled,
  including the pressed 1.5 s and the pressed 4-back

#### Scenario: interval 2000 presses only the 2.0 s button

- **WHEN** the feature is rendered with interval 2000, n-level 3, session
  length 40 and not running
- **THEN** the speed buttons 2.5 s, 2.0 s, 1.5 s expose aria-pressed
  false, true, false and are enabled, and the level buttons 1-back,
  2-back, 3-back, 4-back expose aria-pressed false, false, true, false
  and are enabled

#### Scenario: interval 2500 presses only the 2.5 s button

- **WHEN** the feature is rendered with interval 2500, n-level 4, session
  length 60 and not running
- **THEN** the speed buttons 2.5 s, 2.0 s, 1.5 s expose aria-pressed
  true, false, false and are enabled, and the level buttons 1-back,
  2-back, 3-back, 4-back expose aria-pressed false, false, false, true
  and are enabled

### Requirement: a level click reports the chosen level

Clicking a level button SHALL report the chosen level through the level
callback, also when the clicked button is already the pressed one. The
speed and settings callbacks SHALL NOT be invoked. While running, level
buttons are disabled and a click SHALL report nothing.

#### Scenario: clicking a non-pressed level button reports that level

- **WHEN** the feature is rendered with n-level 3, interval 1500, session
  length 40 and not running, and the "1-back" button is clicked
- **THEN** the level callback is invoked exactly once with 1, and the
  speed and settings callbacks are not invoked; the level buttons 1-back,
  2-back, 3-back, 4-back expose aria-pressed false, false, true, false
  and are enabled, and the speed buttons 2.5 s, 2.0 s, 1.5 s expose
  aria-pressed false, false, true and are enabled

#### Scenario: clicking the pressed level button still reports the level

- **WHEN** the feature is rendered with n-level 3, interval 1500, session
  length 40 and not running, and the pressed "3-back" button is clicked
- **THEN** the level callback is invoked exactly once with 3, and the
  speed and settings callbacks are not invoked; the level buttons 1-back,
  2-back, 3-back, 4-back expose aria-pressed false, false, true, false
  and are enabled, and the speed buttons 2.5 s, 2.0 s, 1.5 s expose
  aria-pressed false, false, true and are enabled

#### Scenario: clicking each level button in order reports 1, 2, 3, 4

- **WHEN** the feature is rendered with n-level 3, interval 1500, session
  length 40 and not running, and the "1-back", "2-back", "3-back", "4-back"
  buttons are clicked in this order
- **THEN** the level callback is invoked exactly once per click with 1, 2,
  3, 4 in this order, and the speed and settings callbacks are not
  invoked; the level buttons 1-back, 2-back, 3-back, 4-back expose
  aria-pressed false, false, true, false and are enabled, and the speed
  buttons 2.5 s, 2.0 s, 1.5 s expose aria-pressed false, false, true and
  are enabled

#### Scenario: clicking a level button while running reports nothing

- **WHEN** the feature is rendered with n-level 4, interval 1500, session
  length 60 and running, and the "2-back" button is clicked
- **THEN** none of the level, speed and settings callbacks is invoked,
  and the level buttons 1-back, 2-back, 3-back, 4-back expose aria-pressed
  false, false, false, true and are disabled, and the speed buttons
  2.5 s, 2.0 s, 1.5 s expose aria-pressed false, false, true and are
  disabled

### Requirement: a speed click reports the chosen speed

Clicking a speed button SHALL report the chosen speed through the speed
callback, also when the clicked button is already the pressed one. The
level and settings callbacks SHALL NOT be invoked. While running, speed
buttons are disabled and a click SHALL report nothing.

#### Scenario: clicking a non-pressed speed button reports that speed

- **WHEN** the feature is rendered with interval 1500, n-level 3, session
  length 40 and not running, and the "2.0 s" button is clicked
- **THEN** the speed callback is invoked exactly once with 2000, and the
  level and settings callbacks are not invoked; the speed buttons 2.5 s,
  2.0 s, 1.5 s expose aria-pressed false, true, false and are enabled,
  and the level buttons 1-back, 2-back, 3-back, 4-back expose aria-pressed
  false, false, true, false and are enabled

#### Scenario: clicking the pressed speed button still reports the speed

- **WHEN** the feature is rendered with interval 1500, n-level 3, session
  length 40 and not running, and the pressed "1.5 s" button is clicked
- **THEN** the speed callback is invoked exactly once with 1500, and the
  level and settings callbacks are not invoked; the speed buttons 2.5 s,
  2.0 s, 1.5 s expose aria-pressed false, false, true and are enabled,
  and the level buttons 1-back, 2-back, 3-back, 4-back expose aria-pressed
  false, false, true, false and are enabled

#### Scenario: clicking each speed button in order reports 2500, 2000, 1500

- **WHEN** the feature is rendered with interval 1500, n-level 3, session
  length 40 and not running, and the "2.5 s", "2.0 s", "1.5 s" buttons are
  clicked in this order
- **THEN** the speed callback is invoked exactly once per click with 2500,
  2000, 1500 in this order, and the level and settings callbacks are not
  invoked; the speed buttons 2.5 s, 2.0 s, 1.5 s expose aria-pressed
  false, false, true after every click and are enabled, and the level
  buttons 1-back, 2-back, 3-back, 4-back expose aria-pressed false,
  false, true, false and are enabled

#### Scenario: clicking a speed button while running reports nothing

- **WHEN** the feature is rendered with interval 1500, n-level 3, session
  length 40 and running, and the "2.5 s" button is clicked
- **THEN** none of the level, speed and settings callbacks is invoked,
  and the speed buttons 2.5 s, 2.0 s, 1.5 s expose aria-pressed false,
  false, true and are disabled, and the level buttons 1-back, 2-back,
  3-back, 4-back expose aria-pressed false, false, true, false and are
  disabled

### Requirement: the settings button reports a click while running and not

Clicking the "Open settings" button SHALL report a click through the
settings callback both while running and while not running. The level and
speed callbacks SHALL NOT be invoked.

#### Scenario: clicking Open settings while not running reports a click

- **WHEN** the feature is rendered with n-level 3, interval 1500, session
  length 40 and not running, and the "Open settings" button is clicked
- **THEN** the settings callback is invoked exactly once, and the level
  and speed callbacks are not invoked; the level buttons 1-back, 2-back,
  3-back, 4-back expose aria-pressed false, false, true, false and are
  enabled, and the speed buttons 2.5 s, 2.0 s, 1.5 s expose aria-pressed
  false, false, true and are enabled

#### Scenario: clicking Open settings while running reports a click

- **WHEN** the feature is rendered with n-level 4, interval 1500, session
  length 60 and running, and the "Open settings" button is clicked
- **THEN** the settings callback is invoked exactly once, and the level
  and speed callbacks are not invoked; the level buttons 1-back, 2-back,
  3-back, 4-back expose aria-pressed false, false, false, true and are
  disabled, and the speed buttons 2.5 s, 2.0 s, 1.5 s expose aria-pressed
  false, false, true and are disabled, while the "Open settings" button
  is enabled

### Requirement: running disables all level and speed buttons

While running, all seven level and speed buttons SHALL be disabled,
including the pressed level button and the pressed speed button, and
clicks on them SHALL report nothing (no level, speed or settings
callback is invoked). While not running, all seven SHALL be enabled.

#### Scenario: while running, all seven buttons are disabled and clicks report nothing

- **WHEN** the feature is rendered with n-level 3, interval 1500, session
  length 40 and running, and the "1-back", "2-back", "3-back", "4-back",
  "2.5 s", "2.0 s", "1.5 s" buttons are clicked in this order
- **THEN** none of the level, speed and settings callbacks is invoked,
  and the level buttons 1-back, 2-back, 3-back, 4-back expose aria-pressed
  false, false, true, false and are disabled, and the speed buttons
  2.5 s, 2.0 s, 1.5 s expose aria-pressed false, false, true and are
  disabled

#### Scenario: while not running, all seven buttons are enabled

- **WHEN** the feature is rendered with n-level 4, interval 1500, session
  length 60 and not running
- **THEN** the level buttons 1-back, 2-back, 3-back, 4-back expose
  aria-pressed false, false, false, true and are enabled, and the speed
  buttons 2.5 s, 2.0 s, 1.5 s expose aria-pressed false, false, true and
  are enabled

### Requirement: the trial counter shows the values as given

The feature SHALL expose the trial counter as a group with the
accessible name "Trial counter" whose entire text is exactly
"Trial {trialNumber} / {sessionLength}" (not as a substring), with both
numbers shown as given, including 0 outside a block. The counter SHALL NOT
change the trial number or the session length.

#### Scenario: the counter reads Trial 0 / 40

- **WHEN** the feature is rendered with trial number 0, session length
  40, n-level 3, interval 1500 and not running
- **THEN** the trial counter reads exactly "Trial 0 / 40" as its whole
  text, the level buttons 1-back, 2-back, 3-back, 4-back expose aria-pressed
  false, false, true, false and are enabled, and the speed buttons 2.5 s,
  2.0 s, 1.5 s expose aria-pressed false, false, true and are enabled

#### Scenario: the counter reads Trial 17 / 60 while running

- **WHEN** the feature is rendered with trial number 17, session length
  60, n-level 4, interval 1500 and running
- **THEN** the trial counter reads exactly "Trial 17 / 60" as its whole
  text, the level buttons 1-back, 2-back, 3-back, 4-back expose aria-pressed
  false, false, false, true and are disabled, and the speed buttons 2.5 s,
  2.0 s, 1.5 s expose aria-pressed false, false, true and are disabled

### Requirement: the selection and the counter follow the given values

The feature SHALL derive the pressed level, the pressed speed, the level
and speed buttons' disabled state and the counter text from the current
props on every render, so passing new values moves the pressed state,
toggles the buttons' disabled state with running and updates the counter.

#### Scenario: new values move the pressed state and the counter

- **WHEN** the feature is rendered with n-level 3, interval 1500, trial
  number 17, session length 60 and not running, then given n-level 4,
  interval 2000, trial number 5 and session length 20
- **THEN** only the level button 4-back and the speed button 2.0 s are
  pressed, all seven level and speed buttons are enabled, and the trial
  counter reads exactly "Trial 5 / 20" as its whole text
- **WHEN** running is turned on, and then turned off again
- **THEN** all seven level and speed buttons are disabled while running is
  on and enabled again once running is off, while the pressed buttons stay
  4-back and 2.0 s
