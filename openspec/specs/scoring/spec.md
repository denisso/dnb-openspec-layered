# scoring Specification

## Purpose

Pure scoring functions that compute per-channel trial outcomes, accuracy,
block-clear decisions, and best-cleared-N updates for the Dual N-Back game.

## Requirements

### Requirement: A match exists only when trial index >= N and the value equals the one N trials back
The system SHALL judge position and sound channels independently. A match
on a channel exists only when the current trial index is at least N and the
channel value equals the value N trials back.

#### Scenario: pos match, snd no match at index 3 with N=2
- **WHEN** N is 2, the sequence is (7,A) (4,B) (5,C) (4,C), and the trial
  index is 3
- **THEN** the position channel is a match (pos 4 equals seq[1].pos 4) and
  the sound channel is not a match (letter C differs from seq[1].letter B)

#### Scenario: pos no match, snd match at index 3 with N=2
- **WHEN** N is 2, the sequence is (0,A) (1,K) (2,B) (3,K), and the trial
  index is 3
- **THEN** the position channel is not a match (pos 3 differs from seq[1].pos
  1) and the sound channel is a match (letter K equals seq[1].letter K)

#### Scenario: both channels match at index 2 with N=2
- **WHEN** N is 2, the sequence is (4,A) (0,B) (4,A), and the trial index
  is 2
- **THEN** the position channel is a match (pos 4 equals seq[0].pos 4) and
  the sound channel is a match (letter A equals seq[0].letter A)

#### Scenario: no match on either channel at index 1 with N=2
- **WHEN** N is 2, the sequence is (4,A) (4,A), and the trial index is 1
- **THEN** neither channel is a match because index 1 is below N (2)

### Requirement: Per-channel outcome is hit, false alarm, miss, or none
The system SHALL, for each channel independently: when the user pressed and
the channel is a match, the outcome is 'hit'; when the user pressed and the
channel is not a match, the outcome is 'fa'; when the user did not press and
the channel is a match, the outcome is 'miss'; otherwise the outcome is
'none' and the channel stats are unchanged.

#### Scenario: pressed + match = hit
- **WHEN** the user pressed the position channel and the position is a
  match
- **THEN** the position outcome is 'hit' and position hits increment by 1

#### Scenario: pressed + no match = fa
- **WHEN** the user pressed the sound channel and the sound is not a match
- **THEN** the sound outcome is 'fa' and sound fa increments by 1

#### Scenario: not pressed + match = miss
- **WHEN** the user did not press the position channel and the position is
  a match
- **THEN** the position outcome is 'miss' and position misses increment by 1

#### Scenario: not pressed + no match = none
- **WHEN** the user did not press the sound channel and the sound is not a
  match
- **THEN** the sound outcome is 'none' and sound stats remain unchanged

#### Scenario: audio disabled — snd outcome is none and snd stats unchanged
- **WHEN** audio is disabled, the user pressed the sound channel, and the
  sound is a match
- **THEN** the snd outcome is 'none' and the snd stats remain unchanged

#### Scenario: prior stats accumulate correctly with audio on
- **WHEN** prior stats are pos {hits 2, misses 3, fa 4} and snd {hits 5,
  misses 6, fa 7}, the sequence is (0,A) (0,B), the trial index is 1, N
  is 1, both channels are pressed, and audio is enabled
- **THEN** the returned stats are pos {hits 3, misses 3, fa 4} and snd
  {hits 5, misses 6, fa 8}

#### Scenario: prior stats accumulate correctly with audio off
- **WHEN** prior stats are pos {hits 2, misses 3, fa 4} and snd {hits 5,
  misses 6, fa 7}, the sequence is (0,A) (0,B), the trial index is 1, N
  is 1, both channels are pressed, and audio is disabled
- **THEN** the returned stats are pos {hits 3, misses 3, fa 4} and snd
  {hits 5, misses 6, fa 7}

#### Scenario: input stats stay unchanged after evaluateTrial
- **WHEN** evaluateTrial is called with a stats object and the returned
  stats object is a different reference
- **THEN** the input stats object still holds its original values

### Requirement: Accuracy is round(hits / (hits + misses + fa) * 100); 100 when the total is 0
The system SHALL compute accuracy for a channel as
`round(hits / (hits + misses + fa) * 100)`. When the denominator is 0 the
accuracy SHALL be 100.

#### Scenario: 4 hits / 1 miss = 80 (cleared)
- **WHEN** a channel has 4 hits, 1 miss, 0 fa
- **THEN** accuracy is 80

#### Scenario: 35 hits / 9 misses = 80 (cleared)
- **WHEN** a channel has 35 hits, 9 misses, 0 fa
- **THEN** accuracy is 80

#### Scenario: 31 hits / 8 misses = 79 (not cleared)
- **WHEN** a channel has 31 hits, 8 misses, 0 fa
- **THEN** accuracy is 79

#### Scenario: false alarms only = 0
- **WHEN** a channel has 0 hits, 0 misses, 5 fa
- **THEN** accuracy is 0

#### Scenario: empty = 100
- **WHEN** a channel has 0 hits, 0 misses, 0 fa
- **THEN** accuracy is 100

### Requirement: Audio enabled — block cleared when both accuracies >= 80
The system SHALL, when audio is enabled, consider a block cleared only when
both the position accuracy and the sound accuracy are at least 80.

#### Scenario: both channels at 80 with audio enabled
- **WHEN** audio is enabled, position accuracy is 80, and sound accuracy is
  80
- **THEN** the block is cleared

#### Scenario: one channel below 80 with audio enabled
- **WHEN** audio is enabled, position accuracy is 80, and sound accuracy is
  79
- **THEN** the block is not cleared

#### Scenario: audio on, pos 31/8, snd 4/1 -> not cleared
- **WHEN** audio is enabled, position accuracy is 79 (31 hits / 8 misses),
  and sound accuracy is 80 (4 hits / 1 miss)
- **THEN** the block is not cleared

### Requirement: Audio disabled — sound stats never change, block cleared by position accuracy only
The system SHALL, when audio is disabled, leave sound channel stats
unchanged for every trial, and consider a block cleared when the position
accuracy is at least 80 regardless of sound accuracy.

#### Scenario: audio disabled — position passes while sound stats would fail -> cleared
- **WHEN** audio is disabled, position accuracy is 85, and sound accuracy
  is 0
- **THEN** the block is cleared

#### Scenario: audio off, pos 4/1 (exactly 80) -> cleared
- **WHEN** audio is disabled, position accuracy is 80 (4 hits / 1 miss),
  and sound accuracy is 0
- **THEN** the block is cleared

#### Scenario: audio off, pos 31/8, snd empty -> not cleared
- **WHEN** audio is disabled, position accuracy is 79 (31 hits / 8 misses),
  and sound accuracy is 100 (empty)
- **THEN** the block is not cleared

### Requirement: Best cleared N updates only when the block is cleared and N is higher than the previous best
The system SHALL update the best cleared N to the current N only when the
block is cleared and the current N is greater than the previous best
cleared N.

#### Scenario: cleared lower level does not reduce the best
- **WHEN** the previous best cleared N is 3, the current N is 2, and the
  block is cleared
- **THEN** the best cleared N remains 3

#### Scenario: cleared higher level raises the best
- **WHEN** the previous best cleared N is 2, the current N is 3, and the
  block is cleared
- **THEN** the best cleared N becomes 3

#### Scenario: not cleared does not update the best
- **WHEN** the previous best cleared N is 2, the current N is 4, and the
  block is not cleared
- **THEN** the best cleared N remains 2
