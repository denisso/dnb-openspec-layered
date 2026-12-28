# action-bar Specification

## Purpose

Render a compact controlled action bar for the running game: a position
toggle and a sound toggle whose pressed state and disabled state come
from props, a primary command button whose label follows the game phase
and carries no pressed state, and visible key hints kept out of
assistive technology.

## Requirements

### Requirement: the position button is first and fully controlled

The bar SHALL render the position button first in DOM order. The button
SHALL have the accessible name "Position", visible text "PositionA" with
the "A" hidden from assistive technology, `aria-keyshortcuts` "A", and
`aria-pressed` true only when the position flag is set. The button SHALL
be enabled in every phase.

#### Scenario: the position button is first and pressed while idle

- **WHEN** the bar is rendered with phase idle, position pressed, sound
  not pressed and audio on, and the position button is clicked
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". the three buttons are, in order, position, sound and primary
  with accessible names "Position", "Sound" and "Start", visible texts
  "PositionA", "SoundL" and "Start"; the position toggle exposes
  `aria-pressed` "true", the sound toggle "false", the primary button has
  no `aria-pressed`; position and primary are enabled and sound is
  enabled; the position callback is invoked once and the sound and
  start/stop callbacks are not, and the position `aria-pressed` stays
  "true" after the click

#### Scenario: the position button is first and not pressed while stopped

- **WHEN** the bar is rendered with phase stopped, position not pressed,
  sound pressed and audio on
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". the three buttons are, in order, position, sound and primary
  with accessible names "Position", "Sound" and "Start", visible texts
  "PositionA", "SoundL" and "Start"; the position toggle exposes
  `aria-pressed` "false", the sound toggle "true", the primary button has
  no `aria-pressed`; position and primary are enabled and sound is
  enabled, and no callback is invoked

### Requirement: the sound button is second and disabled only when audio is off

The bar SHALL render the sound button second in DOM order. The button
SHALL have the accessible name "Sound", visible text "SoundL" with the
"L" hidden from assistive technology, `aria-keyshortcuts` "L", and
`aria-pressed` true only when the sound flag is set. The button SHALL be
disabled only when audio is off.

#### Scenario: the sound button is second, pressed and enabled while running

- **WHEN** the bar is rendered with phase running, position not pressed,
  sound pressed and audio on, and the sound button is clicked
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". the three buttons are, in order, position, sound and primary
  with accessible names "Position", "Sound" and "Stop", visible texts
  "PositionA", "SoundL" and "Stop"; the position toggle exposes
  `aria-pressed` "false", the sound toggle "true", the primary button has
  no `aria-pressed`; all three are enabled; the sound callback is invoked
  once and the position and start/stop callbacks are not, and the sound
  `aria-pressed` stays "true" after the click

#### Scenario: the sound button is disabled and silent when audio is off

- **WHEN** the bar is rendered with phase complete, position not pressed,
  sound pressed and audio off, and the sound button is clicked
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". the three buttons are, in order, position, sound and primary
  with accessible names "Position", "Sound" and "Next", visible texts
  "PositionA", "SoundL" and "Next"; the position toggle exposes
  `aria-pressed` "false", the sound toggle "true", the primary button has
  no `aria-pressed`; position and primary are enabled and sound is
  disabled, and none of the callbacks is invoked

#### Scenario: the sound button is enabled again when audio returns

- **WHEN** the bar is rendered with phase complete, position not pressed,
  sound not pressed and audio off, and then rendered again with audio on
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". the three buttons are, in order, position, sound and primary
  with accessible names "Position", "Sound" and "Next", visible texts
  "PositionA", "SoundL" and "Next"; the position toggle exposes
  `aria-pressed` "false", the sound toggle "false" and is disabled after
  the first render and enabled after audio returns; position and primary
  are enabled both times and the primary button has no `aria-pressed`

#### Scenario: the sound button stays disabled in every phase when audio is off

- **WHEN** the bar is rendered with audio off, position not pressed and
  sound pressed, then rendered with phase running, audio off, position
  pressed and sound not pressed, then rendered with phase complete, audio
  off, position not pressed and sound pressed, then rendered with phase
  stopped, audio off, position pressed and sound pressed, and in each
  phase the position, sound and primary buttons are clicked in this order
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L"; in each phase the position and start/stop callbacks
  are invoked exactly once each and the sound callback is not invoked; the
  sound button is disabled in every phase, the position and primary
  buttons are enabled, and the three buttons are, in order, position,
  sound and primary with accessible names "Position", "Sound" and the
  phase label ("Start", "Stop", "Next", "Start") and visible texts
  "PositionA", "SoundL" and the phase label; the position toggle exposes
  `aria-pressed` "true" only when position is pressed, the sound toggle
  "true" only when sound is pressed, and the primary button has no
  `aria-pressed`

### Requirement: the primary button label follows the phase and is not a toggle

The bar SHALL render the primary button third in DOM order. Its label and
accessible name SHALL read "Stop" when the phase is running, "Next" when
the phase is complete, and "Start" when the phase is idle or stopped. The
primary button SHALL be enabled in every phase and SHALL NOT expose an
`aria-pressed` attribute in any phase.

#### Scenario: the primary button reads Stop while running

- **WHEN** the bar is rendered with phase running, position not pressed,
  sound not pressed and audio on, and the primary button is clicked
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". the three buttons are, in order, position, sound and primary
  with accessible names "Position", "Sound" and "Stop", visible texts
  "PositionA", "SoundL" and "Stop"; the position toggle exposes
  `aria-pressed` "false", the sound toggle "false", the primary button
  has no `aria-pressed`; all three are enabled; the start/stop callback is
  invoked once and the position and sound callbacks are not

#### Scenario: the primary button reads Next when complete

- **WHEN** the bar is rendered with phase complete, position pressed,
  sound not pressed and audio on
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". the three buttons are, in order, position, sound and primary
  with accessible names "Position", "Sound" and "Next", visible texts
  "PositionA", "SoundL" and "Next"; the position toggle exposes
  `aria-pressed` "true", the sound toggle "false", the primary button has
  no `aria-pressed`; all three are enabled

#### Scenario: the primary button reads Start when idle

- **WHEN** the bar is rendered with phase idle, position not pressed,
  sound pressed and audio on
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". the three buttons are, in order, position, sound and primary
  with accessible names "Position", "Sound" and "Start", visible texts
  "PositionA", "SoundL" and "Start"; the position toggle exposes
  `aria-pressed` "false", the sound toggle "true", the primary button has
  no `aria-pressed`; position and primary are enabled and sound is
  enabled

#### Scenario: the primary button reads Start when stopped

- **WHEN** the bar is rendered with phase stopped, position pressed,
  sound pressed and audio off
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". the three buttons are, in order, position, sound and primary
  with accessible names "Position", "Sound" and "Start", visible texts
  "PositionA", "SoundL" and "Start"; the position toggle exposes
  `aria-pressed` "true", the sound toggle "true", the primary button has
  no `aria-pressed`; position and primary are enabled and sound is
  disabled

### Requirement: the bar has exactly three decorative icons

The bar SHALL render exactly three icons, one on each button, and every
icon SHALL be hidden from assistive technology. No other icon SHALL be
present.

#### Scenario: exactly three icons are decorative

- **WHEN** the bar is rendered with phase running, position pressed,
  sound not pressed and audio on
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". exactly three icons are present and each is hidden from
  assistive technology, and the three buttons are position, sound and
  primary in order with accessible names "Position", "Sound" and "Stop",
  visible texts "PositionA", "SoundL" and "Stop"; the position toggle
  exposes `aria-pressed` "true", the sound toggle "false", the primary
  button has no `aria-pressed`; position and primary are enabled and
  sound is enabled

### Requirement: each click reports only its own callback

A click on a button SHALL report through that button's callback in every
phase, also when the button is already pressed. The other two callbacks
SHALL NOT be invoked. A disabled sound button SHALL report nothing. A
toggle click SHALL NOT change the pressed state.

#### Scenario: a position click reports the position callback only

- **WHEN** the bar is rendered with phase idle, position pressed, sound
  pressed and audio on, and the position button is clicked
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". the position callback is invoked exactly once and the sound and
  start/stop callbacks are not invoked, the position `aria-pressed` stays
  "true" and the sound `aria-pressed` stays "true", and the three buttons
  are position, sound and primary with names "Position", "Sound" and
  "Start", visible texts "PositionA", "SoundL" and "Start"; the position
  toggle exposes `aria-pressed` "true", the sound toggle "true", the
  primary button has no `aria-pressed`; position and primary are enabled
  and sound is enabled

#### Scenario: a sound click reports the sound callback only

- **WHEN** the bar is rendered with phase running, position pressed,
  sound not pressed and audio on, and the sound button is clicked
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". the sound callback is invoked exactly once and the position
  and start/stop callbacks are not invoked, the sound `aria-pressed`
  stays "false" and the position `aria-pressed` stays "true", and the
  three buttons are position, sound and primary with names "Position",
  "Sound" and "Stop", visible texts "PositionA", "SoundL" and "Stop";
  the position toggle exposes `aria-pressed` "true", the sound toggle
  "false", the primary button has no `aria-pressed`; all three are
  enabled

#### Scenario: a primary click reports the start/stop callback only

- **WHEN** the bar is rendered with phase running, position pressed,
  sound pressed and audio on, and the primary button is clicked
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". the start/stop callback is invoked exactly once and the
  position and sound callbacks are not invoked, and the three buttons are
  position, sound and primary with names "Position", "Sound" and "Stop",
  visible texts "PositionA", "SoundL" and "Stop"; the position toggle
  exposes `aria-pressed` "true", the sound toggle "true", the primary
  button has no `aria-pressed`; all three are enabled

#### Scenario: a disabled sound button reports nothing

- **WHEN** the bar is rendered with phase complete, position not pressed,
  sound not pressed and audio off, and the sound button is clicked
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". none of the position, sound and start/stop callbacks is
  invoked, the sound button is disabled, and the three buttons are
  position, sound and primary with names "Position", "Sound" and "Next",
  visible texts "PositionA", "SoundL" and "Next"; the position toggle
  exposes `aria-pressed` "false", the sound toggle "false", the primary
  button has no `aria-pressed`; position and primary are enabled and
  sound is disabled

#### Scenario: every button reports in every phase

- **WHEN** the bar is rendered with phase idle, position not pressed,
  sound not pressed and audio on, then rendered with phase running,
  position pressed, sound not pressed and audio on, then rendered with
  phase complete, position not pressed, sound pressed and audio on, then
  rendered with phase stopped, position pressed, sound pressed and audio
  on, and in each phase the position, sound and primary buttons are
  clicked in this order
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". in each phase the position callback is invoked exactly once
  and the sound and start/stop callbacks are not, then the sound callback
  exactly once and the position and start/stop callbacks are not, then the
  start/stop callback exactly once and the position and sound callbacks
  are not; the position and sound `aria-pressed` values are unchanged by
  the clicks, the position button is clicked both pressed and not pressed
  across the phases, and the sound button is clicked both pressed and not
  pressed across the phases; in every phase the three buttons are
  position, sound and primary in order with names "Position", "Sound" and
  the phase label ("Start", "Stop", "Next", "Start"), visible texts
  "PositionA", "SoundL" and the phase label; the position toggle exposes
  `aria-pressed` "true" only when position is pressed, the sound toggle
  "true" only when sound is pressed, the primary button has no
  `aria-pressed`, and position and primary are enabled while sound is
  enabled in every phase

### Requirement: the bar follows the given values

The bar SHALL derive the pressed flags, the sound disabled state and the
primary label from the current props on every render. A click SHALL NOT
change the pressed flags. New props SHALL move the pressed flags, toggle
the sound disabled state with audio, and change the primary label across
the idle, running, complete and stopped phases.

#### Scenario: new values move the pressed flags, the sound disabled state and the primary label

- **WHEN** the bar is rendered with phase idle, position not pressed,
  sound not pressed and audio on, then rendered with phase running,
  position pressed, sound not pressed and audio on, then rendered with
  phase complete, position not pressed, sound pressed and audio off, then
  rendered with phase stopped, position not pressed, sound not pressed
  and audio on
- **THEN** the position button exposes `aria-keyshortcuts` "A" and the
  sound button "L". after each render the three buttons are position, sound and
  primary in order with accessible names "Position", "Sound" and the
  phase label ("Start", "Stop", "Next", "Start") and visible texts
  "PositionA", "SoundL" and the phase label; the position toggle exposes
  `aria-pressed` "true" only when position is pressed, the sound toggle
  "true" only when sound is pressed, the primary button has no
  `aria-pressed`, and the sound button is disabled only when audio is off
