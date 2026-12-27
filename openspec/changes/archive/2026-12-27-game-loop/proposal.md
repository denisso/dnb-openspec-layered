# Proposal

## Why

A Dual N-Back block needs a timer loop that drives the existing reducer
through one timed run: open with a generated sequence, step the stimulus,
evaluate, advance and finish, while speaking letters through the speech
capability. The reference `src/App.tsx` (`startBlock`, `stopBlock`,
`runTrial`, `evaluateTrial`) mixes this scheduling with UI refs and
components. A hooks module owns the timing over the pure reducer so the
loop is testable with fake timers and no DOM. Storage, keyboard, UI,
panels and `App.tsx` wiring stay out.

## What Changes

- New module `src/hooks/useGameLoop.ts` exporting `useGameLoop`:
  - input `{ settings, initialBestClearedN, rng = Math.random }`.
  - returns `{ state, intervalMs, setIntervalMs, setNLevel, start, stop,
    pressPos, pressSnd }`.
  - `initialBestClearedN` lands in the initial reducer state through the
    `useReducer` lazy initializer; later argument changes are ignored.
  - `intervalMs` is 1500, 2000 or 2500 (default 2000) and lives outside
    reducer state; it cannot change while a block is running.
  - All returned actions keep identity across re-renders and read the
    latest values.
- Beginning a block uses the domain sequence generator with
  `settings.sessionLength`, the current N level, `settings.letterSetSize`
  and the injected `rng`, then dispatches `Start` with
  `settings.audioEnabled`. A begin while running is a no-op: no `rng`
  draws, no speech cancel.
- Trial timing from t = 0: the stimulus is visible and the letter is
  spoken (only if the block's audio flag is on); `HideStimulus` at
  `round(interval * 0.45)`; `Evaluate` at `interval - 240`; `ClearFeedback`
  220 ms after `Evaluate`; `NextTrial` 240 ms after `Evaluate`.
- After the last trial the block is complete and no timer remains.
- Ending the block dispatches `Stop`, clears timers and cancels speech.
  Unmount only clears timers and cancels speech; it does not dispatch the
  stop action. A block restarted after an end has full timing and no timer
  from the previous block affects it.
- Speech delegates to the existing speech capability with
  `settings.voiceType`; a voice change applies from the next trial.
  `audioEnabled`, `sessionLength` and `letterSetSize` changes do not
  affect the running block.
- `setNLevel` dispatches `SetNLevel`; `pressPos`/`pressSnd` dispatch the
  press actions. The hook holds no game rules: it does not re-check
  reducer-only guards. A check is only allowed where the hook has its own
  side effect (begin while running).

## Capabilities

### New Capabilities

- `game-loop`: run one timed Dual N-Back block over the reducer: begin with
  a generated sequence, step the trial schedule, end on stop or unmount,
  full cleanup, stable action identity and latest-value reads, with
  configurable interval and injected rng.

### Modified Capabilities

- (none)

## Impact

- New module `src/hooks/useGameLoop.ts` and colocated
  `src/hooks/useGameLoop.test.ts` (vitest fake timers, per-file jsdom,
  speech globals stubbed with speak-time capture, injected rng; cleanup
  runs before the stubs are removed).
- `src/hooks/` imports the reducer, `generateSequence`, the existing
  speech capability and the settings/level types from `src/domain/`.
- No changes to `src/domain/`, `src/components/`, `src/App.tsx`; no new
  dependencies.
