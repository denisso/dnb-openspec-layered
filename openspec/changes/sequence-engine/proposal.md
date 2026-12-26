# Proposal

## Why

The `domain-model` change gives `src/domain/` types and constants but no
behavior yet. Every later change that runs a block (scoring, the reducer,
the game loop) needs a trial sequence, and the reference app generates it
in `src/utils/nback.ts` (`generateSequence`). Without a ported, tested
domain version the game loop would either depend on reference util code
(it lives outside `src/domain/` here) or reimplement the sequence ad hoc,
drifting from the reference's match probability and accidental matches.
This change ports `generateSequence` into the pure domain layer with an
injected RNG so the loop stays deterministic and testable.

## What Changes

- Add a pure domain module (`src/domain/sequence.ts`) exporting
  `generateSequence(sessionLength, nLevel, letterSetSize, rng)`. It returns
  a `TrialItem[]` of length `sessionLength` where each item has a `pos`
  (0..8, the 3×3 grid) and a `letter` drawn from the selected pool
  (`LETTERS_5` for `letterSetSize` 5, `LETTERS_9` for 9).
- The RNG is injected: `rng: () => number` returning a value in [0,1)
  (`Math.random`-compatible). The app passes `Math.random`; tests pass a
  seeded generator. The module calls no clock or randomness itself, so the
  `src/domain` boundary rules hold.
- Behavior matches the reference `generateSequence`, verified by reading
  it (raw source fetched from the reference repo):
  - `pos` is drawn uniformly from 0..8, `letter` uniformly from the pool.
  - For `i >= nLevel`, the position channel is independently forced to
    equal `seq[i - nLevel].pos` with probability 0.28, and the sound
    channel is independently forced to equal `seq[i - nLevel].letter`
    with probability 0.28.
  - Accidental matches are preserved: when the 0.28 draw does not trigger,
    the randomly drawn value is kept even if it coincidentally equals the
    N-back value (no suppression).
  - The RNG is consumed in the reference order: per trial draw `pos`,
    then `letter`, then (when `i >= nLevel`) the position-match draw, then
    the letter-match draw — so identical RNG series yield identical
    sequences.
- Add a colocated test (`src/domain/sequence.test.ts`) with deterministic
  scenarios: fixed length, pos range, pool membership, determinism given a
  seeded RNG, 0.28 forcing presence/absence, channel independence, and
  accidental-match preservation.
- The 0.28 value is the reference's, not invented.

Out of scope: scoring (including `calculateChannelAccuracy`), speech
(`speakLetter`/`cancelSpeech`), settings and best-N storage
(`loadSettings`/`saveSettings`/`loadBestClearedN`/`saveBestClearedN`),
response match detection, the reducer, timers, UI. These belong to their
own later changes.

## Capabilities

### New Capabilities

- `sequence-engine`: generating a block's trial sequence. Given a session
  length, N level, letter-set size and an injected RNG, produces a
  deterministic sequence whose per-channel 0.28 match forcing and
  accidental matches match the reference. Owns sequence generation only;
  verified by colocated domain tests with a seeded RNG (no mocks, no DOM).

### Modified Capabilities

None. No existing spec's requirements change.

## Impact

- `src/domain/sequence.ts` (new): pure domain module.
- `src/domain/sequence.test.ts` (new): colocated domain tests.
- New capability spec `openspec/specs/sequence-engine/spec.md` (created on
  sync/archive); `openspec/specs/` otherwise untouched.
- Reuses `TrialItem`, `NLevel`, `LetterSetSize` from
  `src/domain/types.ts` and `LETTERS_5`/`LETTERS_9` from
  `src/domain/constants.ts` (the `domain-model` change). `sessionLength`
  is plain `number` (not `SessionLength`) so deterministic spec scenarios
  (length 2 / 3) compile without casts; the app only passes
  `SESSION_LENGTH_OPTIONS` (20/40/60). No new dependencies.
- Two concrete spec/test scenarios pin the algorithm: `nLevel` 2,
  sessionLength 3, letterSetSize 5 with RNG 0,0,0.5,0.5,0.99,0.99,0.1,0.1
  consumes exactly 8 values and item 2 equals item 0 (pos 0, "A"); a
  single trial with letterSetSize 9 and RNG 0,0.99 yields (pos 0, "T").
- Out of scope: `src/hooks/`, `src/components/`, `src/App.tsx`, storage,
  speech.