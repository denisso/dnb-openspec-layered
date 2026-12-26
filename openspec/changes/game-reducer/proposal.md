# Proposal

## Why

The domain layer has sequence generation and scoring but no game reducer.
Without a pure reducer that owns phase transitions, trial progression, and
per-trial press handling, the hooks and components cannot dispatch actions
and the game rules cannot be tested without a running app.

## What Changes

- Add a pure `gameReducer` module in `src/domain/` with:
  - `type GameState` — the full block state: phase, sequence, trial index,
    N level, audio flag, stats, pressed channels, cell feedback, evaluated
    flag, stimulus visibility, best cleared N.
  - `type GameAction` — `Start`, `PressPos`, `PressSnd`, `Evaluate`,
    `NextTrial`, `Stop`, `SetNLevel`, `HideStimulus`, `ClearFeedback`.
  - `function gameReducer(state: GameState, action: GameAction): GameState`
    — a pure function that returns the next state without side effects.
    When an action does not apply in the current phase it returns the same
    state object.
  - Reuses `evaluateTrial`, `isBlockCleared` and `updateBestClearedN`
    from `scoring.ts`. Imports `GamePhase` from `types.ts`.
- Add colocated tests in `src/domain/gameReducer.test.ts` covering every
  spec scenario and every mutation listed in tasks.md.
- Out of scope: timers, keyboard, speech, persistence, UI, App wiring.

## Capabilities

### New Capabilities

- `game-reducer`: a pure domain reducer that drives one block through the
  idle, running, stopped and complete phases, handles per-trial presses,
  evaluation, trial progression, stop, N-level changes, stimulus hiding
  and feedback clearing.

### Modified Capabilities

- (none)

## Impact

- New file `src/domain/gameReducer.ts` and its test
  `src/domain/gameReducer.test.ts`.
- No changes to existing modules; no new dependencies.
