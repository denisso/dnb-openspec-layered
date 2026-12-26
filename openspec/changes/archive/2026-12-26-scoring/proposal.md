# Proposal

## Why

The domain layer has sequence generation but no scoring functions. Without
pure scoring logic, the game reducer cannot compute hits, misses, false
alarms, accuracy, block-clear status, or best cleared N — and those cannot
be tested without a running game.

## What Changes

- Add a pure `scoring` module in `src/domain/` with functions to:
  - `evaluateTrial(sequence, index, nLevel, pressed {pos, snd}, audioEnabled, stats) -> {stats, outcomes {pos, snd}}` — owns match detection; outcome is 'hit' | 'fa' | 'miss' | 'none'; with audio disabled the snd outcome is 'none' and snd stats are unchanged,
  - `accuracy(channelStats)` — `round(hits / (hits + misses + fa) * 100)`, returning 100 when the denominator is 0,
  - `isBlockCleared(blockStats, audioEnabled)` — audio enabled: both channels >= 80; audio disabled: position channel >= 80,
  - `updateBestClearedN(best, current, cleared)` — updates only when cleared and current > best.
- The reducer will derive cell feedback from the outcomes returned by `evaluateTrial`.
- Add colocated tests in `src/domain/scoring.test.ts`, including mutation checks.
- Out of scope: game reducer, cell feedback, timers, persistence, UI.

## Capabilities

### New Capabilities

- `scoring`: pure functions that compute per-channel scoring, accuracy,
  block-clear decisions, and best-cleared-N updates from trial inputs.

### Modified Capabilities

- (none)

## Impact

- New file `src/domain/scoring.ts` and its test `src/domain/scoring.test.ts`.
- No changes to existing modules; no new dependencies.
