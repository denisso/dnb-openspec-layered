# Design

## Context

The domain layer already has `sequence.ts` (trial generation) and
`types.ts` (value types, `ChannelStats`, `BlockStats`). Scoring is
currently absent — the reducer has no pure way to compute per-trial
outcomes, accuracy, block-clear status, or best cleared N. See
proposal.md for motivation.

The reference app confirms: a match is only possible when the trial
index is at least N and the value equals the one N trials back;
position and sound are judged independently; with audio disabled the
sound channel never changes and the block is cleared by position
accuracy alone.

## Goals / Non-Goals

**Goals:**
- Pure functions in `src/domain/scoring.ts` with the exact signatures
  below.
- Colocated tests in `src/domain/scoring.test.ts` covering every spec
  scenario and every mutation listed in tasks.md.

**Non-Goals:**
- Game reducer integration (separate change).
- Cell feedback, timers, persistence, UI (separate change).

## Decisions

- **One module, four exported functions.** `evaluateTrial`,
  `accuracy`, `isBlockCleared`, `updateBestClearedN`. `evaluateTrial`
  owns match detection and returns both updated stats and per-channel
  outcomes so the reducer can derive cell feedback without re-checking
  matches.
- **Exact signatures:**
  - `evaluateTrial(sequence: TrialItem[], index: number, nLevel: NLevel, pressed: { pos: boolean; snd: boolean }, audioEnabled: boolean, stats: BlockStats): { stats: BlockStats; outcomes: { pos: 'hit' | 'fa' | 'miss' | 'none'; snd: 'hit' | 'fa' | 'miss' | 'none' } }`
  - `accuracy(channelStats: ChannelStats): number`
  - `isBlockCleared(blockStats: BlockStats, audioEnabled: boolean): boolean`
  - `updateBestClearedN(best: NLevel, current: NLevel, cleared: boolean): NLevel`
- **Inputs are not mutated.** `evaluateTrial` returns a new `BlockStats`
  object; the caller's `stats` is left untouched.
- **New types for outcomes.** `type ChannelOutcome = 'hit' | 'fa' | 'miss' | 'none'`
  and `interface TrialResult { stats: BlockStats; outcomes: { pos: ChannelOutcome; snd: ChannelOutcome } }`
  live in `scoring.ts` (domain). The reducer will import these from
  domain.
- **With audio disabled** `evaluateTrial` returns `snd: 'none'` and
  leaves `stats.snd` unchanged.

## Risks / Trade-offs

- [Risk] The scoring functions are not yet wired into the reducer, so
  they are untested in integration. → Mitigation: domain tests cover
  every spec scenario and every mutation with concrete inputs.
- [Risk] "Audio disabled" means sound stats never change, which is easy
  to break accidentally in the reducer later. → Mitigation:
  `evaluateTrial` takes `audioEnabled` and the test pins the no-change
  behaviour.

## Migration Plan

N/A — new module, no existing code changes.
