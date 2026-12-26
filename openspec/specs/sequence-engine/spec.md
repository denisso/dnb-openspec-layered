# sequence-engine Specification

## Purpose

Generate a block's trial sequence for the Dual N-Back game, matching the
reference app's sequence generation, with per-channel match forcing and
deterministic output for an injected RNG.

## Requirements

### Requirement: Sequence length equals the session length
The generator SHALL return exactly `sessionLength` trial items.

#### Scenario: Length matches session length
- **WHEN** `generateSequence` is called with `sessionLength` 20, `nLevel`
  2, `letterSetSize` 5 and an RNG returning 0.0
- **THEN** the returned sequence has exactly 20 items

#### Scenario: Length matches a different session length
- **WHEN** called with `sessionLength` 60, `nLevel` 1, `letterSetSize` 9
  and an RNG returning 0.0
- **THEN** the returned sequence has exactly 60 items

### Requirement: Positions stay within the 3x3 grid
The generator SHALL draw every position from 0 through 8 inclusive.

#### Scenario: Positions in range
- **WHEN** a sequence is generated with `sessionLength` 256 and a seeded
  RNG
- **THEN** every item `pos` is an integer between 0 and 8 inclusive

### Requirement: Letters come from the selected letter set
The generator SHALL draw every letter from the pool for the given letter
set size: the 5-letter set for size 5, the 9-letter set for size 9.

#### Scenario: Letters from the 5-letter set
- **WHEN** `letterSetSize` is 5 and a sequence is generated with a seeded
  RNG
- **THEN** every item `letter` is one of A, B, C, G, K

#### Scenario: Letters from the 9-letter set
- **WHEN** `letterSetSize` is 9 and a sequence is generated with a seeded
  RNG
- **THEN** every item `letter` is one of A, B, C, G, K, L, M, R, T

#### Scenario: Nine-letter set maps the high draw to the last letter
- **WHEN** `sessionLength` is 1, `letterSetSize` is 9 and the RNG yields
  0 then 0.99
- **THEN** the single item is (pos 0, "T") — `pool[floor(0.99 * 9)]` of the
  9-letter set

### Requirement: Output is deterministic for an injected RNG
Given identical `sessionLength`, `nLevel`, `letterSetSize` and an RNG that
yields the same series, the generator SHALL return the identical sequence
every time.

#### Scenario: Same RNG series yields identical sequences
- **WHEN** the generator is run twice with the same inputs and the same
  seeded RNG series
- **THEN** the two sequences are equal item for item

### Requirement: No match forcing before N trials
The generator SHALL NOT force matches for `i < nLevel`; those items are
independent random draws (`pos` 0..8, `letter` from the pool).

#### Scenario: First trial is an independent draw
- **WHEN** `nLevel` is 2 and a sequence is generated with an RNG that
  returns 0.0 for every draw
- **THEN** item 0 is entirely the base draw: `pos` 0 and `letter` A, with
  no match-forcing draws applied to it

#### Scenario: No forcing below N consumes only base draws
- **WHEN** `sessionLength` is 2, `nLevel` is 2 and the RNG records every
  value it is asked for
- **THEN** exactly 4 RNG values are consumed (two per trial) and no
  match-forcing draw happens for either trial

### Requirement: Per-channel match forcing at and after N
For `i >= nLevel`, the generator SHALL independently force the position
channel to equal `seq[i - nLevel].pos` with probability 0.28 and the sound
channel to equal `seq[i - nLevel].letter` with probability 0.28.

#### Scenario: Match forcing targets seq[i - nLevel] at nLevel 2
- **WHEN** `sessionLength` is 3, `nLevel` is 2, `letterSetSize` is 5 and
  the RNG yields 0, 0, 0.5, 0.5, 0.99, 0.99, 0.1, 0.1 in order
- **THEN** exactly 8 RNG values are consumed and item 2 equals item 0:
  (pos 0, "A")

#### Scenario: Match forcing targets seq[i - nLevel] (not item 0) at nLevel 1
- **WHEN** `sessionLength` is 3, `nLevel` is 1, `letterSetSize` is 5 and
  the RNG yields 0, 0, 0.5, 0.5, 0.9, 0.9, 0.99, 0.99, 0.1, 0.1 in order
- **THEN** exactly 10 RNG values are consumed, item 1 is (pos 4, "C"),
  and item 2 equals item 1: (pos 4, "C") — the forced target is
  `seq[i - nLevel]` (index 1 here), not item 0

#### Scenario: Match forcing is applied when the draw is below 0.28
- **WHEN** `nLevel` is 1 and, from index 1 onward, every match draw is
  0.27
- **THEN** for every `i >= 1` item `pos` equals `seq[i - 1].pos` and
  `letter` equals `seq[i - 1].letter`

#### Scenario: Match forcing is not applied when the draw is 0.28 or above
- **WHEN** `nLevel` is 1 and, from index 1 onward, every match draw is
  0.28
- **THEN** no `i >= 1` item is forced: each keeps its base-drawn `pos` and
  `letter`

### Requirement: The two channels are forced independently
The position-match and sound-match draws SHALL be independent, so one
channel may match while the other does not.

#### Scenario: Only the position channel is forced
- **WHEN** `nLevel` is 1 and each position-match draw is 0.27 while each
  sound-match draw is 0.29 from index 1 onward
- **THEN** each `i >= 1` item has `pos` equal to `seq[i - 1].pos` but its
  `letter` is the base draw, not forced to `seq[i - 1].letter`

### Requirement: RNG draws are consumed in a fixed order
The generator SHALL consume the RNG in a fixed order per trial so that an
identical RNG series yields an identical sequence: the `pos` draw, then
the `letter` draw, then (when `i >= nLevel`) the position-match draw, then
the sound-match draw.

#### Scenario: Fixed draw order with a concrete series
- **WHEN** `sessionLength` is 2, `nLevel` is 1, `letterSetSize` is 5 and
  the RNG yields the values 0.5, 0.3, 0.1, 0.9, 0.1, 0.9 in order
- **THEN** the generator consumes exactly 6 values and returns the items
  (pos 4, "B") and (pos 4, "K")

### Requirement: Accidental matches are preserved
When the 0.28 match draw does not trigger for a channel at `i >= nLevel`,
the generator SHALL keep the randomly drawn value even if it coincidentally
equals the N-back value (no suppression of accidental matches).

#### Scenario: A coincidental match is kept
- **WHEN** `nLevel` is 1 and every draw is 0.999 so that `pos` is always 8
  and the pool is size 5 (so `letter` is always K)
- **THEN** the item at index 1 keeps `pos` 8 and `letter` K, which
  coincidentally equal index 0, and no value was re-drawn to avoid the
  match