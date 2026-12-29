# Game Shell Specification

## Purpose

Compose the existing loop, storage, keyboard and speech behavior with the
existing header, grid, action bar, progress panel and settings drawer
into the running Dual N-Back game shell: the header shows the trial
number and session length, the grid lights the current position cell
while the stimulus is visible and draws position feedback on it, the
action bar enables the sound toggle and shows Start/Stop/Next, the
progress panel opens on completion and shows the finished block's stats,
settings are persisted and the best cleared N is read once on open, the
keyboard routes A, L and Escape, and the page document carries the
reference title, description, metas, fonts and body classes.

## Requirements

### Requirement: the lit cell and position feedback
The cell of the current trial's position SHALL be lit while the
stimulus is visible, and no cell SHALL be lit while it is hidden. A
position outcome SHALL be drawn on the current trial's cell: a hit on
the position channel shows hit feedback, and a miss or false alarm
shows miss feedback, on that same cell. A 2-back match requires a
trial index of 2 or later.

#### Scenario: the lit cell follows the visible stimulus
- **WHEN** a 2-back block runs at 2000 ms, the position of trial 0 is 4
  and the position of trial 1 is 2, and the stimulus is visible at t = 0
- **THEN** the lit cell index list is exactly [4]
- **WHEN** the hide boundary at `round(2000 * 0.45)` = 900 ms is
  reached
- **THEN** the lit cell index list is exactly []
- **WHEN** trial 1 starts at t = 2000 ms
- **THEN** the lit cell index list is exactly [2]

#### Scenario: position hit feedback
- **WHEN** a 2-back block runs at 2000 ms, the positions of trials 0,
  1 and 2 are 4, 2 and 4, trial 2 starts at t = 4000 and the A key is
  pressed at t = 4100
- **THEN** at the evaluation t = 5760 hit feedback is drawn on cell 4
  and no other cell shows feedback

#### Scenario: position miss feedback
- **WHEN** a 2-back block runs at 2000 ms, the positions of trials 0,
  1 and 2 are 7, 2 and 7, trial 2 starts at t = 4000 and the position
  channel is not pressed before evaluation at t = 5760
- **THEN** miss feedback is drawn on cell 7 and no other cell shows
  feedback

#### Scenario: position false-alarm feedback
- **WHEN** a 2-back block runs at 2000 ms, the positions of trials 0,
  1 and 2 are 6, 2 and 4, trial 2 starts at t = 4000 and the A key is
  pressed at t = 4100
- **THEN** at the evaluation t = 5760 miss feedback is drawn on cell 4

#### Scenario: no position feedback
- **WHEN** a 2-back block runs at 2000 ms, the positions of trials 0,
  1 and 2 are 6, 2 and 4, trial 2 starts at t = 4000 and no key is
  pressed before evaluation at t = 5760
- **THEN** no cell shows feedback

### Requirement: header trial number
The header trial counter SHALL show the current trial index + 1 while a
block is running or complete, and 0 otherwise.

#### Scenario: trial number while running
- **WHEN** a 2-back block is running at 2000 ms and the current trial
  index is 0
- **THEN** the header shows 1 / 20

#### Scenario: trial number at the last trial and after completion
- **WHEN** a 20-trial 2-back block's last trial index is 19 at
  t = 38000
- **THEN** the header shows 20 / 20
- **WHEN** the block completes at t = 40000 and the trial index stays
  19
- **THEN** the header still shows 20 / 20

#### Scenario: trial number when idle or stopped
- **WHEN** no block has started and the session-length setting is 20
- **THEN** the header shows 0 / 20
- **WHEN** a running block is stopped at t = 400
- **THEN** the header shows 0 / 20

### Requirement: header session length from the block
While a block is running or complete, the header session length SHALL
be the length the block was started with; otherwise it SHALL be the
current session-length setting. This is a deviation: the reference
always shows the current setting.

#### Scenario: header shows the block length while running
- **WHEN** a 2-back block is started with the session-length setting 40
  and the 40-trial sequence is produced, and the session-length setting
  is changed to 60 at t = 1000 while the block runs
- **THEN** the header shows 1 / 40 while the block runs

#### Scenario: header keeps the block length after completion
- **WHEN** a 20-trial 2-back block completes at t = 40000 and the
  session-length setting is then changed to 60
- **THEN** the header still shows 20 / 20 (the block's length), not 60

#### Scenario: header follows the setting outside a block
- **WHEN** no block is running or complete and the session-length
  setting is 60
- **THEN** the header shows 0 / 60
- **WHEN** the session-length setting is changed to 20 while idle
- **THEN** the header shows 0 / 20

#### Scenario: level change after completion resets the header
- **WHEN** the session-length setting is 40, a 20-trial 2-back block
  completes at t = 40000 and the level is changed from 2 to 3
- **THEN** the header shows 0 / 40

#### Scenario: header buttons reflect the current level and interval
- **WHEN** the level is set to 3 and the interval to 2500 while idle
- **THEN** the 3-back and 2.5 s buttons are pressed
- **WHEN** a 2-back block is running at 2000 ms
- **THEN** all level and speed buttons are disabled

### Requirement: action-bar audio from the block while running
The sound toggle SHALL be enabled while a block is running exactly when
the block's audio was on, and outside a block exactly when the current
audio setting is on.

#### Scenario: action-bar audio follows the block while running
- **WHEN** a 2-back block is started at 2000 ms with the audio setting
  on and the block's audio on
- **THEN** the sound toggle is enabled
- **WHEN** a 2-back block is started at 2000 ms with the audio setting
  off and the block's audio off
- **THEN** the sound toggle is disabled while the block runs

#### Scenario: action-bar audio follows the setting outside a block
- **WHEN** no block is running and the audio setting is on
- **THEN** the sound toggle is enabled
- **WHEN** the audio setting is turned off while idle
- **THEN** the sound toggle is disabled

#### Scenario: a later setting change does not change the running block
- **WHEN** a 2-back block is running at 2000 ms with the block audio on
  and the audio setting is turned off at t = 1000
- **THEN** the sound toggle stays enabled until the block ends
- **WHEN** the sound toggle is checked while the block runs with the
  block audio on after the audio setting was turned off
- **THEN** the sound toggle is enabled

#### Scenario: the position and sound buttons route to the presses
- **WHEN** the Position button is clicked while a 2-back block runs
- **THEN** the Position toggle is pressed and the Sound toggle is not
- **WHEN** a 2-back block is running at 2000 ms with audio on and the
  Sound button is clicked
- **THEN** the Sound toggle is pressed and the Position toggle is not

### Requirement: start, stop and next block
Start SHALL begin a block (the block runs, trial 1, stimulus visible at
t = 0, the first letter spoken when the block audio is on) and close
the settings drawer and the progress panel. Stop SHALL end the block
(the block is stopped, trial 0, no lit cell, speech cancelled). "Next block"
SHALL do the same as Start.

#### Scenario: start begins a block and closes the panels
- **WHEN** a 20-trial 2-back block completes at t = 40000, the progress
  panel is open, the level is changed from 2 to 3 (the panel stays open
  and the action-bar button reads "Start"), the settings drawer is
  opened and Start is clicked at t = 40000
- **THEN** the block is running, the trial counter shows 1 / 20, the
  stimulus is visible at t = 0, the first letter is spoken and both the
  settings drawer and the progress panel are closed

#### Scenario: stop ends the block
- **WHEN** a 2-back block is running at 2000 ms and Stop is clicked at
  t = 400
- **THEN** the block is stopped, the trial counter shows 0, no cell is
  lit and speech is cancelled

#### Scenario: next block closes the panel and starts a block
- **WHEN** a 20-trial 2-back block has completed at t = 40000, the
  progress panel is open and "Next block" is clicked
- **THEN** the progress panel is closed and a new block is running, the
  trial counter shows 1 / 20 and the settings drawer is closed

#### Scenario: restart after stop has full timing
- **WHEN** a 2000 ms 2-back block is stopped at t = 400, the interval is
  set to 2500 and Start is clicked at t = 2500
- **THEN** the stimulus is lit at the restart t = 1124 and not lit at
  the restart t = 1125

#### Scenario: next block with the drawer open closes the drawer and the panel and starts a block
- **WHEN** a 20-trial 2-back block has completed at t = 40000, the
  progress panel is open, the settings drawer is open and "Next block"
  is clicked
- **THEN** the settings drawer is closed, the progress panel is closed
  and a new block is running with the trial counter at 1 / 20

### Requirement: progress panel open state
The progress panel SHALL open when a block completes and SHALL stay
open until it is closed or a new block starts. Changing the level or
the speed SHALL NOT close it.

#### Scenario: panel opens on completion
- **WHEN** a 20-trial 2-back block at 2000 ms reaches its last trial's
  next step at t = 40000
- **THEN** the progress panel is open

#### Scenario: panel stays open after a level or speed change
- **WHEN** a 20-trial 2-back block has completed, the progress panel is
  open, the level is changed from 2 to 3 and the speed is changed from
  2000 to 2500
- **THEN** the progress panel is still open

#### Scenario: panel closes on close
- **WHEN** the progress panel is open and the close control is clicked
- **THEN** the progress panel is closed

#### Scenario: panel closes on a new block after a level change
- **WHEN** the progress panel is open and the level is changed from 2 to 3
- **THEN** the progress panel is still open
- **WHEN** Start is clicked
- **THEN** the progress panel is closed

#### Scenario: panel opens again after a second block
- **WHEN** a 20-trial 2-back block completes at t = 40000, the progress
  panel is open, "Next block" is clicked and the second 20-trial block
  completes at t = 80000
- **THEN** the progress panel is open again

### Requirement: progress panel values
While open after a completed block, the progress panel SHALL show the
finished block's stats and audio state, the current level, the current
session length and the current interval. The accuracies SHALL be the
round of hits over total times 100.

#### Scenario: panel shows the finished block's stats and audio state
- **WHEN** a 2-back 20-trial block at 2000 ms completes with the
  positions 4, 2, 4, 2, 7, 4, 7, 4, 2, 7, 2, 7, 4, 2, 7, 4, 2, 7, 4, 2
  and the letters C, G, C, G, K, C, K, C, G, K, G, K, C, G, K, C, G, K,
  C, G, the A key is pressed on the 0-based trials 2, 3, 6 and 7
  (position hits) and trial 4 (false alarm), the L key is pressed on the
  0-based trial 2 (sound hit) and trials 4, 5 and 8 (false alarms), and
  the block's audio was on
- **THEN** the position card shows 57% and "4H · 2M · 1FA" and the
  sound card shows 11% and "1H · 5M · 3FA"

#### Scenario: sound card keeps its percentage when audio is turned off
- **WHEN** a 2-back 20-trial block at 2000 ms completes with the same
  positions, letters and presses as the "panel shows the finished
  block's stats and audio state" scenario (block audio on, sound card
  shows 11%), then the audio setting is turned off
- **THEN** the sound card still shows 11%

#### Scenario: muted block's card stays "Muted" when audio is turned on
- **WHEN** a 2-back 20-trial block at 2000 ms completes with the
  block's audio off and the sound card shows "Muted" and "Silent mode",
  then the audio setting is turned on
- **THEN** the sound card still shows "Muted" and "Silent mode"

#### Scenario: muted block shows "Muted" and "Silent mode"
- **WHEN** a 2-back 20-trial block at 2000 ms completes with the
  block's audio off
- **THEN** the sound card shows "Muted" and "Silent mode"

#### Scenario: panel level, session length and interval follow current values
- **WHEN** a 20-trial 2-back block completes at t = 40000 at level 2
  and 2000 ms, then the level is changed to 3 and the interval to 2500
  and the session-length setting to 40
- **THEN** the panel shows 3-back, 40 trials and 2.5 s while its stats
  stay the finished block's stats

#### Scenario: after completion the panel session length follows the setting while the header keeps the block length
- **WHEN** a 20-trial 2-back block completes at t = 40000 at level 2
  and 2000 ms, the progress panel is open and the session-length
  setting is changed to 40 without changing the level or the interval
- **THEN** the panel shows 40 trials and the header still shows 20 / 20

#### Scenario: hint line shows the exact text per phase at level 3
- **WHEN** the level is 3 and no block is running
- **THEN** the hint line reads "Press Start to begin a 3-back block. Match Position (A) or Sound (L)."
- **WHEN** a 3-back block is running at 2000 ms
- **THEN** the hint line reads "Matching 3 steps back. Stay focused on the grid."
- **WHEN** a 3-back block is stopped at t = 400
- **THEN** the hint line reads "Block stopped. Press Start to begin a 3-back block."
- **WHEN** a 3-back block completes at t = 40000
- **THEN** the hint line reads "Block complete. Review your channel scores below."

#### Scenario: header open-settings opens the drawer
- **WHEN** no block is running and the header's open-settings button is
  clicked
- **THEN** the settings drawer is open

#### Scenario: settings drawer close control closes the drawer
- **WHEN** the settings drawer is open and the drawer's close control is
  clicked
- **THEN** the settings drawer is closed

### Requirement: settings reach the game
Every settings change SHALL reach the running game and be saved to
storage.

#### Scenario: visual hints on shows the hint marker on the lit cell
- **WHEN** the visual-hints setting is turned on and a 2-back block is
  started at 2000 ms and the stimulus is visible at t = 0
- **THEN** the lit cell carries the hint marker and storage holds the
  visual-hints flag on

#### Scenario: male voice sets the utterance pitch
- **WHEN** the voice setting is changed to male and a 2-back block is
  started at 2000 ms with the block audio on
- **THEN** the first spoken utterance has pitch 0.78 and storage holds
  the voice "male"

#### Scenario: choosing the female voice is saved and used when male is stored
- **WHEN** storage holds the voice "male", the drawer is opened, the
  Female button is clicked and a 2-back block is started at 2000 ms with
  the block audio on
- **THEN** storage holds the voice "female" and the first spoken
  utterance has pitch 1.18

#### Scenario: 9-letter set speaks a letter outside the 5-letter set
- **WHEN** the letter-set setting is changed to 9 and a 2-back block is
  started at 2000 ms with the block audio on
- **THEN** the first spoken letter is one of L, M, R, T and storage
  holds the letter-set size 9

#### Scenario: choosing the 5-letter set is saved and used when 9 is stored
- **WHEN** storage holds the letter-set size 9, the drawer is opened,
  the 5-consonants button is clicked and a 2-back block is started at
  2000 ms with the block audio on
- **THEN** storage holds the letter-set size 5 and the first spoken
  letter is one of C, G, K, A, B

#### Scenario: drawer shows the stored non-default settings when opened
- **WHEN** storage holds audio off, visual hints on, 9 consonants and
  male voice and the settings drawer is opened
- **THEN** the drawer shows the audio switch off, the visual-hints
  switch on, the 9-consonants button pressed and the male button pressed

### Requirement: settings persistence and best cleared N
Every settings change SHALL be saved to storage. The best cleared N
SHALL be read from storage once on open and saved when it changes.

#### Scenario: settings changes are saved
- **WHEN** the audio setting is changed from on to off
- **THEN** storage holds the audio flag off
- **WHEN** the session-length setting is changed to 40
- **THEN** storage holds the session length 40

#### Scenario: toggling audio leaves every other setting unchanged when visual hints are stored on
- **WHEN** storage holds audio on, visual hints on, 9 consonants, male
  voice and session length 60, the drawer is opened and the audio switch
  is clicked
- **THEN** storage holds the audio flag off, the visual-hints flag on,
  the letter-set size 9, the voice "male" and the session length 60

#### Scenario: best cleared N is read once and saved
- **WHEN** storage holds best cleared N 3 on open and the level is set
  to 4
- **THEN** the stored best-N key is read exactly once
- **WHEN** a 4-back 20-trial block at 2000 ms with the positions
  4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2 and the
  letters C, G, K, C, G, K, C, G, K, C, G, K, C, G, K, C, G, K, C, G
  (no position match and no letter match at index 4 or later) and no
  presses completes at t = 40000
- **THEN** the stored best-N key was read exactly once, storage holds
  best cleared N 4 and the panel shows "Best: 4-back"

#### Scenario: best cleared N stays at the stored 3 after an uncleared 2-back block
- **WHEN** storage holds best cleared N 3 on open and the level is set
  to 2
- **THEN** the stored best-N key is read exactly once
- **WHEN** a 2-back 20-trial block at 2000 ms completes at t = 40000
  with the positions 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2,
  4, 2, 4, 2, the letters C, G, C, G, C, G, C, G, C, G, C, G, C, G, C,
  G, C, G, C, G, the A key pressed on trials 2 and 4 (position hits)
  and no other presses
- **THEN** the stored best-N key was read exactly once and the panel
  shows "Best: 3-back"

#### Scenario: best cleared N is not lowered
- **WHEN** storage holds best cleared N 4 and a 2-back 20-trial block
  at 2000 ms completes at t = 40000 with the positions 4, 2, 6, 4, 2,
  6, 4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2, the letters C, G, K,
  C, G, K, C, G, K, C, G, K, C, G, K, C, G, K, C, G, the A key pressed
  on every trial from index 2 and the L key pressed on every trial
  from index 4 (so every trial is a miss or a false alarm)
- **THEN** the best cleared N stays 4 in storage

### Requirement: keyboard routing
The A key SHALL route to the position press, the L key SHALL route to
the sound press, and the Escape key SHALL close the settings drawer
first and the progress panel second.

#### Scenario: A and L route to the presses
- **WHEN** a 2-back block is running at 2000 ms and the A key is
  pressed at t = 100
- **THEN** the Position toggle is pressed and the Sound toggle is not
- **WHEN** a 2-back block is running at 2000 ms with audio on and the
  L key is pressed at t = 100
- **THEN** the Sound toggle is pressed and the Position toggle is not

#### Scenario: Escape closes the settings drawer first
- **WHEN** a 20-trial 2-back block completes at t = 40000, the progress
  panel is open, the settings drawer is open and the Escape key is
  pressed at t = 40000
- **THEN** the settings drawer is closed and the progress panel stays
  open
- **WHEN** the settings drawer is closed and the progress panel is open
  and the Escape key is pressed at t = 40000
- **THEN** the progress panel is closed

### Requirement: page shell
The page document SHALL carry the reference title, description meta,
Open Graph and Twitter metas, the font preconnects and Google Fonts
link, and the body classes around the root element.

#### Scenario: the document title and description match the reference
- **WHEN** the page document is read
- **THEN** the title is "Dual N-Back" and the description meta content
  is "A focused Dual N-Back working memory training game with
  configurable N-levels, stimulus pacing, spoken audio cues, and block
  performance summaries."

#### Scenario: the body classes and fonts match the reference
- **WHEN** the page body is read
- **THEN** the body classes are `bg-surface text-on-surface font-body
  antialiased selection:bg-surface-variant selection:text-on-surface`
  and the stylesheet link is the Google Fonts link for IBM Plex Mono,
  Inter and Plus Jakarta Sans

### Requirement: the page content is centred in a limited width column
The page content SHALL be wrapped in a centred limited-width column so
the header, the grid and the action bar are inside that column.

#### Scenario: the page content is centred in a limited width column
- **WHEN** the page is rendered
- **THEN** the root element is a div whose class list is exactly
  `min-h-screen flex flex-col justify-between px-4 py-6 md:px-8 md:py-6 max-w-5xl mx-auto relative overflow-x-hidden`
- **THEN** the header, the stimulus grid and the action bar are inside
  that element
