# game-reducer Specification

## Purpose

A pure domain reducer that drives one Dual N-Back block through the idle,
running, stopped and complete phases, handling per-trial presses,
evaluation, trial progression, stop, N-level changes, stimulus hiding and
feedback clearing.

## Requirements

### Requirement: Start transitions to running from idle, stopped or complete
The system SHALL, on a `Start` action, set the phase to `running`, the
trial index to 0, the stats to empty, the pressed channels to false, the
feedback to null, the evaluated flag to false and the stimulus to visible.
The sequence and audio flag come from the action data; the N level comes
from the current state. `Start` is accepted from `idle`, `stopped` or
`complete`; otherwise the state is returned unchanged. Intentional deviation: `audioEnabled` is fixed at `Start` for the whole block.

#### Scenario: Start from idle with a concrete sequence
- **WHEN** the state is idle with N level 2 and the action `Start` carries
  the sequence `(0,A) (1,B) (2,A)` and `audioEnabled: true`
- **THEN** the phase is `running`, the trial index is 0, the stats are
  pos `{hits:0,misses:0,fa:0}` snd `{hits:0,misses:0,fa:0}`, the pressed
  channels are both false, the feedback is null, the evaluated flag is
  false, the stimulus is visible and the N level is still 2

#### Scenario: Start from stopped overwrites prior stats
- **WHEN** the state is stopped with pos stats `{hits:3,misses:1,fa:0}`
  and the action `Start` carries the sequence `(3,C) (4,D)` and
  `audioEnabled: false`
- **THEN** the phase is `running`, the stats are empty and the trial index
  is 0

#### Scenario: Start from complete is accepted
- **WHEN** the phase is `complete` and the action `Start` carries a
  two-item sequence and `audioEnabled: true`
- **THEN** the phase becomes `running` and the trial index is 0

#### Scenario: Start during running is ignored and returns the same state
- **WHEN** the phase is `running` and `Start` is dispatched
- **THEN** the returned state is the same object

#### Scenario: Start from complete with audio off resets a dirty state
- **WHEN** the phase is `complete`, the trial index is 1, `audioEnabled` is
  true, `pressed` is `{pos:true,snd:true}`, the feedback is `"hit"` and
  `trialEvaluated` is true, and `Start` carries `audioEnabled: false`
- **THEN** the whole state equals the expected running state: phase
  `running`, trial index 0, `audioEnabled` false, `pressed`
  `{pos:false,snd:false}`, feedback null, `trialEvaluated` false,
  `stimulusVisible` true and stats empty

### Requirement: Presses are accepted only while running, before evaluation, and once per channel
The system SHALL, on a `PressPos` or `PressSnd` action, set the
corresponding pressed flag only when the phase is `running` and the trial
has not been evaluated yet. A second press on the same channel in the same
trial leaves the state unchanged. `PressSnd` additionally requires
`audioEnabled` to be true. An ignored press returns the same state object.
Intentional deviation: presses after Evaluate are ignored.

#### Scenario: PressPos accepted while running before evaluation
- **WHEN** the phase is `running`, `trialEvaluated` is false and
  `PressPos` is dispatched
- **THEN** `pressed.pos` becomes true

#### Scenario: second PressPos in the same trial is ignored
- **WHEN** `pressed.pos` is already true and `PressPos` is dispatched
- **THEN** the returned state is the same object

#### Scenario: PressSnd accepted while running before evaluation with audio on
- **WHEN** the phase is `running`, `trialEvaluated` is false,
  `audioEnabled` is true and `PressSnd` is dispatched
- **THEN** `pressed.snd` becomes true

#### Scenario: PressSnd with audio off is ignored
- **WHEN** `audioEnabled` is false, the phase is `running`,
  `trialEvaluated` is false and `PressSnd` is dispatched
- **THEN** `pressed.snd` remains false and the returned state is the same
  object

#### Scenario: press after Evaluate is ignored
- **WHEN** `trialEvaluated` is true, the phase is `running` and `PressPos`
  is dispatched
- **THEN** `pressed.pos` remains false and the returned state is the same
  object

#### Scenario: press in idle is ignored
- **WHEN** the phase is `idle` and `PressPos` is dispatched
- **THEN** the returned state is the same object

#### Scenario: PressSnd in idle returns the same object
- **WHEN** the phase is `idle` and `PressSnd` is dispatched
- **THEN** the returned state is the same object

#### Scenario: PressSnd after Evaluate returns the same object
- **WHEN** `trialEvaluated` is true, the phase is `running` and `PressSnd`
  is dispatched
- **THEN** the returned state is the same object

#### Scenario: PressSnd when snd is already pressed returns the same object
- **WHEN** `pressed.snd` is already true, the phase is `running`,
  `trialEvaluated` is false, `audioEnabled` is true and `PressSnd` is
  dispatched
- **THEN** the returned state is the same object

### Requirement: Evaluate updates stats and derives cell feedback from position
The system SHALL, on an `Evaluate` action in the `running` phase when
`trialEvaluated` is false, call `evaluateTrial`, store the returned stats
and set the cell feedback from the position outcome: `hit` maps to
`"hit"`, `fa` or `miss` maps to `"miss"`, and `none` maps to null. The
`trialEvaluated` flag becomes true. An ignored `Evaluate` returns the same
state object. Intentional deviation: a trial cannot be evaluated twice.

#### Scenario: hit produces "hit" feedback
- **WHEN** the sequence is `(0,A) (0,A)`, the trial index is 1, N level is
  1, `pressed.pos` is true and `Evaluate` is dispatched
- **THEN** the feedback is `"hit"`, `stats.pos.hits` is 1 and
  `trialEvaluated` is true

#### Scenario: fa produces "miss" feedback
- **WHEN** the sequence is `(0,A) (1,B)`, the trial index is 1, N level is
  1, `pressed.pos` is true and `Evaluate` is dispatched
- **THEN** the feedback is `"miss"`, `stats.pos.fa` is 1 and
  `trialEvaluated` is true

#### Scenario: miss produces "miss" feedback
- **WHEN** the sequence is `(0,A) (0,A)`, the trial index is 1, N level is
  1, `pressed.pos` is false and `Evaluate` is dispatched
- **THEN** the feedback is `"miss"`, `stats.pos.misses` is 1 and
  `trialEvaluated` is true

#### Scenario: none produces no feedback
- **WHEN** the sequence is `(0,A) (1,B)`, the trial index is 1, N level is
  1, `pressed.pos` is false and `Evaluate` is dispatched
- **THEN** the feedback is null, `stats.pos` is unchanged and
  `trialEvaluated` is true

#### Scenario: nLevel 2, pos match at index 2 produces hit
- **WHEN** the sequence is `(0,A) (1,B) (0,C)`, the trial index is 2, N
  level is 2, `pressed.pos` is true and `Evaluate` is dispatched
- **THEN** the feedback is `"hit"`, `stats.pos.hits` is 1 and
  `trialEvaluated` is true

#### Scenario: nLevel 1, snd match at index 1 increments snd hits and leaves feedback null
- **WHEN** the sequence is `(0,A) (1,A)`, the trial index is 1, N level is
  1, `pressed.snd` is true, `audioEnabled` is true and `Evaluate` is
  dispatched
- **THEN** `stats.snd.hits` is 1, the feedback is null and
  `trialEvaluated` is true

#### Scenario: audio off, Evaluate leaves snd stats empty
- **WHEN** the sequence is `(0,A) (0,A)`, the trial index is 1, N level is
  1, `pressed.snd` is true, `audioEnabled` is false and `Evaluate` is
  dispatched
- **THEN** `stats.snd` is `{hits:0,misses:0,fa:0}`, the feedback is null
  and `trialEvaluated` is true

#### Scenario: Evaluate after the trial was already evaluated is ignored
- **WHEN** `trialEvaluated` is true and `Evaluate` is dispatched
- **THEN** the returned state is the same object

#### Scenario: Evaluate outside running is ignored
- **WHEN** the phase is `idle` and `Evaluate` is dispatched
- **THEN** the returned state is the same object

### Requirement: NextTrial advances only after evaluation
The system SHALL, on a `NextTrial` action in the `running` phase when
`trialEvaluated` is true and the current trial index is not the last
index of the sequence, advance the trial index, reset the pressed
channels, the feedback and the evaluated flag, and show the stimulus.
A `NextTrial` that does not apply returns the same state object.
Intentional deviation: NextTrial is ignored until the trial is evaluated.

#### Scenario: NextTrial after evaluate moves to the next index and shows the stimulus
- **WHEN** the phase is `running`, the sequence has length 3, the trial
  index is 0, `trialEvaluated` is true and `NextTrial` is dispatched
- **THEN** the trial index becomes 1, the pressed channels are false, the
  feedback is null, `trialEvaluated` is false and the stimulus is visible

#### Scenario: NextTrial before evaluate is ignored
- **WHEN** the phase is `running`, `trialEvaluated` is false and
  `NextTrial` is dispatched
- **THEN** the returned state is the same object

#### Scenario: NextTrial outside running is ignored
- **WHEN** the phase is `idle` and `NextTrial` is dispatched
- **THEN** the returned state is the same object

#### Scenario: NextTrial in stopped with trialEvaluated true returns the same object
- **WHEN** the phase is `stopped`, `trialEvaluated` is true and
  `NextTrial` is dispatched
- **THEN** the returned state is the same object

#### Scenario: NextTrial to the next index clears feedback "hit"
- **WHEN** the phase is `running`, the sequence has length 3, the trial
  index is 0, `trialEvaluated` is true, the feedback is `"hit"` and
  `NextTrial` is dispatched
- **THEN** the trial index becomes 1, the feedback is null, the pressed
  channels are false, `trialEvaluated` is false and `stimulusVisible` is
  true

### Requirement: The last trial completes the block
The system SHALL, on a `NextTrial` action in the `running` phase when
`trialEvaluated` is true and the current trial index is the last index of
the sequence, set the phase to `complete`, keep the trial index at the
last index, hide the stimulus, clear the feedback, set the pressed
channels to false and `trialEvaluated` to false, and call
`updateBestClearedN` with the current N level and the result of
`isBlockCleared` on the final stats.

#### Scenario: NextTrial on the last trial completes the block
- **WHEN** the phase is `running`, the sequence has length 2, the trial
  index is 1, `trialEvaluated` is true and `NextTrial` is dispatched
- **THEN** the phase is `complete`, the trial index is 1, the stimulus is
  hidden, the feedback is null, the pressed channels are false and
  `trialEvaluated` is false

#### Scenario: completion with a cleared block raises best N
- **WHEN** the phase is `running`, the sequence has length 1, the trial
  index is 0, `trialEvaluated` is true, `stats.pos.hits` is 4,
  `stats.pos.misses` is 1, `stats.snd.hits` is 4, `stats.snd.misses` is 1,
  `audioEnabled` is true, `nLevel` is 3 and `bestClearedN` is 2
- **THEN** after `NextTrial` the phase is `complete` and `bestClearedN` is
  3

#### Scenario: completion with a failed block does not raise best N
- **WHEN** the phase is `running`, the sequence has length 1, the trial
  index is 0, `trialEvaluated` is true, `stats.pos.hits` is 3,
  `stats.pos.misses` is 8, `audioEnabled` is true, `nLevel` is 3 and
  `bestClearedN` is 2
- **THEN** after `NextTrial` the phase is `complete` and `bestClearedN` is
  still 2

#### Scenario: a block started with audio off is cleared by position only and snd stats stay empty
- **WHEN** the phase is `running`, `audioEnabled` is false, the sequence
  has length 1, the trial index is 0, `trialEvaluated` is true,
  `stats.pos.hits` is 4, `stats.pos.misses` is 1, `stats.snd` is
  `{hits:0,misses:0,fa:5}`, `nLevel` is 2 and `bestClearedN` is 1
- **THEN** after `NextTrial` the phase is `complete`, `bestClearedN` is 2
  and `stats.snd` is still `{hits:0,misses:0,fa:5}`

#### Scenario: full action series from initialGameState
- **WHEN** starting from `initialGameState`, the following actions are
  dispatched in order: `SetNLevel 1`; `Start` with sequence
  `(0,A) (0,B) (0,B)` and `audioEnabled: true`; `Evaluate`; `NextTrial`;
  `PressPos`; `Evaluate`; `NextTrial`; `PressSnd`; `Evaluate`;
  `NextTrial`
- **THEN** the final phase is `complete`, the final `stats.pos` is
  `{hits:1,misses:1,fa:0}`, the final `stats.snd` is `{hits:1,misses:0,fa:0}`
  and `bestClearedN` is 1

### Requirement: Stop sets stopped, resets trial index, hides stimulus, clears feedback and presses
The system SHALL, on a `Stop` action in the `running` phase, set the phase
to `stopped`, the trial index to 0, the stimulus visibility to false, the
feedback to null, the pressed channels to false and `trialEvaluated` to
false. The sequence, N level, stats and `bestClearedN` are preserved. A
`Stop` outside `running` returns the same state object.

#### Scenario: Stop from running
- **WHEN** the phase is `running`, the trial index is 3, the stimulus is
  visible, the feedback is `"hit"` and `pressed.pos` is true
- **THEN** the phase is `stopped`, the trial index is 0, the stimulus is
  hidden, the feedback is null, `pressed.pos` is false and
  `trialEvaluated` is false

#### Scenario: Stop preserves bestClearedN
- **WHEN** `bestClearedN` is 3 and `Stop` is dispatched while running
- **THEN** `bestClearedN` is still 3

#### Scenario: Stop outside running is ignored
- **WHEN** the phase is `complete` and `Stop` is dispatched
- **THEN** the returned state is the same object

### Requirement: N level changes only when not running, returns to idle and resets the trial index
The system SHALL, on a `SetNLevel` action, update the N level, set the
phase to `idle` and reset the trial index to 0 only when the current phase
is not `running`. When the phase is `running` the action returns the same
state object.

#### Scenario: SetNLevel from idle
- **WHEN** the phase is `idle`, the trial index is 0 and the action carries
  N level 3
- **THEN** the N level becomes 3, the phase is `idle` and the trial index
  is 0

#### Scenario: SetNLevel from stopped resets trial index
- **WHEN** the phase is `stopped`, the trial index is 5 and the action
  carries N level 4
- **THEN** the N level becomes 4, the phase is `idle` and the trial index
  is 0

#### Scenario: SetNLevel from running is ignored
- **WHEN** the phase is `running` and the action carries N level 4
- **THEN** the N level is unchanged, the phase stays `running` and the
  returned state is the same object

### Requirement: HideStimulus and ClearFeedback are separate actions
The system SHALL, on a `HideStimulus` action in the `running` phase, set
the stimulus visibility to false. The system SHALL, on a `ClearFeedback`
action when feedback is not null, set the feedback to null. Both actions
return the same state object when they do not apply.

#### Scenario: HideStimulus hides the stimulus
- **WHEN** the phase is `running` and the stimulus is visible
- **THEN** the stimulus visibility becomes false

#### Scenario: HideStimulus outside running is ignored
- **WHEN** the phase is `idle` and `HideStimulus` is dispatched
- **THEN** the returned state is the same object

#### Scenario: ClearFeedback removes the feedback
- **WHEN** the feedback is `"hit"` and `ClearFeedback` is dispatched
- **THEN** the feedback becomes null

#### Scenario: ClearFeedback with no feedback is ignored
- **WHEN** the feedback is already null and `ClearFeedback` is dispatched
- **THEN** the returned state is the same object

### Requirement: Actions that do not apply return the same state object
The system SHALL return the same state object for any action whose guard
condition is not met, including `Start` outside idle/stopped/complete,
`PressPos` outside running or after evaluation, `PressSnd` outside running
or when audio is off, `Evaluate` outside running or after evaluation,
`NextTrial` outside running or before evaluation, `Stop` outside running,
`SetNLevel` during running, `HideStimulus` outside running and
`ClearFeedback` when feedback is null.

#### Scenario: every ignored action returns the same object
- **WHEN** each action above is dispatched in a phase where it does not
  apply
- **THEN** the returned state is the same object as the input
