# game-loop Specification

## Purpose

Run one timed Dual N-Back block over the reducer: begin with a generated
sequence and a chosen interval, step the trial and feedback schedule,
end cleanly on request or unmount, and expose stable controls whose
reads reflect the latest values.

## Requirements

### Requirement: the initial best cleared N and the interval
The loop SHALL place the initial best-cleared-N value into the initial
reducer state. Later changes of the argument SHALL NOT change the state.
The interval SHALL be 1500, 2000 or 2500 ms, defaulting to 2000 ms,
kept outside the reducer state, and SHALL NOT change while a block is
running.

#### Scenario: a non-default initial best cleared N of 3 is in the initial state
- **WHEN** the loop is opened with best-cleared-N 3 and N level 2
- **THEN** the initial state carries bestClearedN 3

#### Scenario: an argument change to 4 does not change the initial value
- **WHEN** the loop is opened with best-cleared-N 3 and the argument is later changed to 4
- **THEN** the bestClearedN stays 3

#### Scenario: the interval is 2500 ms and cannot change while running
- **WHEN** the interval control is 2500, a block is running and the interval is changed to 1500
- **THEN** the timing still follows 2500 and the returned interval remains 2500

#### Scenario: a begin followed by an interval change in one batch keeps the interval
- **WHEN** a begin is requested and the interval control is changed in the same update batch
- **THEN** the returned interval stays what it was before the begin

#### Scenario: an end followed by an interval change in one batch applies the change
- **WHEN** an end is requested and the interval control is changed in the same update batch
- **THEN** the returned interval is the new value

#### Scenario: the default 2000 ms applies when none is set, and 1500 ms is honoured
- **WHEN** no interval is set, and then the interval control is set to 1500 for the next block
- **THEN** the first run uses 2000 ms timing and the second uses 1500 ms timing

### Requirement: beginning a block
A begin request SHALL generate the sequence for the current session
length, N level, letter-set size and injected rng, open the block with
the current audio flag, and speak letters only when that flag is on. A
begin request while a block is running SHALL draw no rng and cancel no
speech. The N level is set through the level request; the initial level
is 2. A begin uses level 3 and letter set 9: the state's sequence equals
the domain sequence generator called with the same random values.

#### Scenario: a 1500 ms block begins with audio on and the letter is spoken
- **WHEN** the loop is opened with voice male, audio on, session length 20, letter set 9, best N 3, the level request sets 3, and a known rng, then a begin is requested
- **THEN** the opened block carries a sequence equal to the domain sequence generator(20, 3, 9, rng) and the first letter is spoken on the male voice at 1500 ms timing

#### Scenario: a 2500 ms block with audio off speaks no letter
- **WHEN** the loop is opened with audio off, N level 3 and the interval control set to 2500, then a begin is requested and the first trial fires
- **THEN** no speech is recorded and the first stimulus is visible at t 0

#### Scenario: a begin while running draws no rng and cancels no speech
- **WHEN** rng draws are counted, a block is running, speech is active and another begin is requested
- **THEN** the rng count is unchanged and speech is not cancelled

#### Scenario: after a completed block a begin starts a new block and the interval control applies
- **WHEN** a 20-trial 1500 block completes (no end requested), the interval control is set to 2500 and a begin is requested
- **THEN** a new block opens with a fresh sequence and its hide boundary follows 2500 (1125)

#### Scenario: level change and start in one batch use the new level
- **WHEN** the level control is set to 4 from 2 and a start is requested in the same update batch
- **THEN** the state's sequence equals the domain sequence generator(20, 4, 9, rng) with the same random values

#### Scenario: a level request during a block does not leak into the next block
- **WHEN** the loop is opened at level 2, a begin is requested, the level request sets 4 while the block is running, the block is ended and a begin is requested
- **THEN** the state's sequence equals the domain sequence generator(20, 2, 9, rng) with the same random values

#### Scenario: two starts in one batch draw the sequence once
- **WHEN** rng draws are counted, a start is requested and another start is requested in the same update batch
- **THEN** the sequence is generated once and the rng count reflects a single draw set

### Requirement: the trial schedule
From t = 0 the stimulus SHALL be visible and the letter spoken (audio on
only). The stimulus SHALL hide at `round(interval * 0.45)`, evaluation
SHALL fire at `interval - 240`, feedback clearing 220 ms after
evaluation, and trial advancement 240 ms after evaluation. Each boundary
SHALL NOT fire at t - 1 and SHALL fire at t.

#### Scenario: default 2000 ms boundaries (900, 1760, 1980, 2000)
- **WHEN** an interval 2000 block runs and the clock passes 899, 900, 1759, 1760, 1979, 1980, 1999, 2000
- **THEN** the stimulus hides at 900, evaluation fires at 1760, feedback is cleared at 1980 and the trial advances at 2000, each not at the earlier tick

#### Scenario: 2500 ms hide fires at 1125, not 1124
- **WHEN** an interval 2500 block is running and the clock reaches 1124
- **THEN** the stimulus has not hidden, and at 1125 it has

#### Scenario: 2500 ms evaluation fires at 2260, not 2259
- **WHEN** the clock reaches 2259 then 2260 on an interval 2500 block
- **THEN** evaluation has not fired at 2259 and has fired at 2260

#### Scenario: 2500 ms feedback clearing at 2480, trial advancement at 2500
- **WHEN** the clock reaches 2479 and 2480, then 2499 and 2500, on an interval 2500 block
- **THEN** feedback is cleared at 2480 not 2479, and the trial advances at 2500 not 2499

#### Scenario: 1500 ms boundaries (675, 1260, 1480, 1500)
- **WHEN** an interval 1500 block runs and the clock passes 674, 675, 1259, 1260, 1479, 1480, 1499, 1500
- **THEN** the stimulus hides at 675, evaluation fires at 1260, feedback is cleared at 1480 and the trial advances at 1500, each not at the earlier tick

#### Scenario: feedback on a position match with nothing pressed
- **WHEN** an interval 1500 block runs at N level 1, the second trial has a position match, nothing is pressed, and the clock reaches 2759 then 2760, then 2979 then 2980
- **THEN** the state's feedback becomes 'miss' at 2760 not 2759, and is cleared at 2980 not 2979
- **WHEN** an interval 2500 block runs at N level 1, the second trial has a position match, nothing is pressed, and the clock reaches 4759 then 4760, then 4979 then 4980
- **THEN** the state's feedback becomes 'miss' at 4760 not 4759, and is cleared at 4980 not 4979

#### Scenario: each trial speaks its own letter and adjacent letters differ
- **WHEN** a 20-trial 1500 block runs with audio on and a known rng that yields a sequence whose adjacent letters differ, and the clock advances through all trials
- **THEN** each trial's spoken letter equals that trial's sequence letter, and no two adjacent trials share the same letter

### Requirement: mid-trial voice and presses do not reschedule
A voice change mid-trial SHALL NOT re-speak the letter or move any
scheduled step; the new voice SHALL apply from the next trial. A press
mid-trial SHALL NOT re-speak the letter or move any scheduled step.

#### Scenario: a voice change at t 300 does not re-speak and does not move the hide boundary
- **WHEN** an interval 1500 block is running, the voice is changed at t 300 and the clock reaches 675
- **THEN** no new utterance is recorded, the hide boundary still fires at 675, and the next trial uses the new voice

#### Scenario: a position press at t 300 does not re-speak and does not move hide or evaluate
- **WHEN** an interval 2500 block is running, a position press is requested at t 300 and the clock reaches 1125 then 2260
- **THEN** no new utterance is recorded, hide still fires at 1125 and evaluation still fires at 2260

### Requirement: completion after the last trial
After the last trial the block SHALL be complete and no timer SHALL
remain.

#### Scenario: a 20-trial 1500 ms block is not complete at 29999, is complete at 30000
- **WHEN** a 20-trial 1500 ms block reaches t 29999
- **THEN** the state is not complete and a timer is still pending
- **WHEN** the clock reaches 30000
- **THEN** the state is complete and no timer remains

### Requirement: ending and reopening
A stop request SHALL dispatch the stop action, cancel speech and allow a
new start at once. Unmount SHALL clear timers and cancel speech; it SHALL
NOT dispatch the stop action and SHALL NOT cancel speech a second time.
A block reopened after a stop SHALL have full timing and no timer from
the previous block SHALL affect it.

#### Scenario: stop and start in one batch
- **WHEN** a 1500 ms block is running and at t = 400 stop and start are requested together
- **THEN** the new block's first letter (different from the old one) is spoken once; at 275 ms after the restart the stimulus is still visible; the stimulus hides 675 ms after the restart, not at 674

#### Scenario: stop mid-trial then a restart has full timing
- **WHEN** an interval 1500 block is stopped at t 400, speech is active, the interval control is set to 2500, the block is restarted and the clock is not advanced
- **THEN** at new-block time 275 the stimulus is visible; at 860 the trial is not evaluated; at 1100 the trialIndex is 0; the hide boundary fires at 1125

#### Scenario: unmount clears timers and cancels speech
- **WHEN** an interval 2500 block is running with speech active and the loop is unmounted at t 900
- **THEN** advancing the clock to 6000 fires no trial timer and speech is cancelled once

#### Scenario: a 2500 ms restart is not shortened by a leftover 1500 ms timer
- **WHEN** a 1500 ms block is ended, a 2500 ms block is begun and the clock reaches 1500
- **THEN** no event from the second block has fired (its first boundary is 1125, its next round is 2500)

### Requirement: settings, voice and level during a running block
Changes to audio, session length and letter-set size SHALL NOT affect a
running block; a voice change SHALL apply from the next trial. A level
change SHALL update nLevel. A position press and a sound press SHALL
update pressed.pos and pressed.snd.

#### Scenario: audio turned off after begin does not silence the current block
- **WHEN** the block begins with audio on and audio is turned off after the begin
- **THEN** the first letter is still spoken

#### Scenario: audio on turned off during trial 1: trial 2 is still spoken
- **WHEN** a 20-trial 1500 block begins with audio on, audio is turned off during trial 1 and the clock reaches the second trial's speak time
- **THEN** the second trial's letter is still spoken

#### Scenario: audio off turned on during trial 1: trial 2 is silent
- **WHEN** a 20-trial 1500 block begins with audio off, audio is turned on during trial 1 and the clock reaches the second trial's speak time
- **THEN** the second trial's letter is not spoken

#### Scenario: voice change applies to the next trial, not the current
- **WHEN** the voice is male and a trial is spoken, then the voice is changed to female before the next trial
- **THEN** the first letter used the male voice and the next trial's letter uses the female voice

#### Scenario: level change updates nLevel
- **WHEN** the level control is set to 3 from 2 while idle
- **THEN** the state nLevel is 3

#### Scenario: position and sound presses update pressed.pos and pressed.snd
- **WHEN** a position press and a sound press are requested while running
- **THEN** the state pressed.pos is true and pressed.snd is true

#### Scenario: session length and letter set changed mid-block do not alter the sequence or the end time
- **WHEN** a 20-trial block is running, the session length is changed to 40 and the letter set size to 5
- **THEN** the state's sequence is unchanged and the block still completes at the original twentieth trial

### Requirement: stable identity and latest values
The returned actions and controls SHALL keep the same identity when the
caller updates its values and SHALL read the latest values. The caller
updates only settings and arguments; the interval and N level change
through the returned controls.

#### Scenario: the actions keep identity when the caller updates its values
- **WHEN** the caller updates the settings, the initial best-cleared-N argument and the rng
- **THEN** the begin, end, interval, level and press actions keep their identity

#### Scenario: caller-updated session length and letter set are used by the next start
- **WHEN** the session length is 20 and the letter set is 9, the caller updates them to 40 and 5, a start is requested, and the clock reaches the first hide boundary
- **THEN** the state's sequence equals the domain sequence generator(40, 2, 5, rng) with the same random values

### Requirement: StrictMode tolerance
The loop SHALL tolerate the initial state build and timer effects running
more than once without duplicating rng draws, speech or timer events.

#### Scenario: a StrictMode double effect does not duplicate the first trial
- **WHEN** the loop is opened under StrictMode with a counted rng and audio on, and a start is requested
- **THEN** the sequence is generated once, the first letter is spoken once and the 2000 ms hide boundary still fires once at 900

### Requirement: stop and unmount cancel counts
The speech cancel count SHALL grow at the moment of stop. On unmount it
SHALL grow by exactly 1. Because the speech capability's speak function
itself cancels before speaking, cancel counts are measured as a delta
around the action, not as an absolute count.

#### Scenario: stop grows the cancel count
- **WHEN** a block is running with speech active and stop is requested
- **THEN** the speech cancel count is one higher than before the stop

#### Scenario: unmount grows the cancel count by exactly 1
- **WHEN** a block is running with speech active and the loop is unmounted
- **THEN** the speech cancel count is exactly one higher than before the unmount
