# Design

## Context

The domain layer already has `types.ts` (value types, `GamePhase`,
`TrialItem`, `ChannelStats`, `BlockStats`), `sequence.ts` (trial
generation) and `scoring.ts` (`evaluateTrial`, `accuracy`,
`isBlockCleared`, `updateBestClearedN`). The reducer is the missing piece
that owns phase transitions and per-trial state. See `proposal.md` for
motivation and `specs/game-reducer/spec.md` for the behaviour contract.

The reference App.tsx drives one block through idle, running, stopped and
complete. Start is accepted from idle, stopped and complete. It receives
the generated sequence and the audio flag; the N level comes from
component state. Stop clears the stimulus, feedback, presses and resets
the trial index. Completing a block leaves the trial index at the last
index, hides the stimulus and clears feedback and presses. NextTrial only
runs after Evaluate. SetNLevel also resets the trial index to 0 and
returns to idle.

## Goals / Non-Goals

**Goals:**
- One pure `gameReducer` function in `src/domain/gameReducer.ts` with
  colocated tests in `src/domain/gameReducer.test.ts`.
- Exact `GameState` and `GameAction` types documented below.
- Every spec scenario covered by a concrete action-series test.
- Ignored actions return the same state object (assertable with `toBe`).

**Non-Goals:**
- Timers, keyboard, speech, persistence, UI, App wiring (separate
  changes).
- Hook integration — the reducer is called synchronously by the shell.

## Decisions

- **One module, one reducer.** `gameReducer(state, action)` returns a new
  state object only when a transition applies; otherwise it returns the
  input state unchanged. All action types are discriminated unions on
  `type`.
- **Import `GamePhase` from `types.ts`.** The type is already declared
  there; the reducer does not redeclare it.
- **State shape.** The reducer keeps the full block state in one object:
  `phase`, `sequence`, `trialIndex`, `nLevel`, `audioEnabled`, `stats`,
  `pressed`, `feedback`, `trialEvaluated`, `stimulusVisible`,
  `bestClearedN`.
- **`Start` does not carry N level.** The action carries `sequence` and
  `audioEnabled`; the N level is read from the current state. Start is
  accepted from `idle`, `stopped` and `complete`.
- **`initialGameState.nLevel` is 2.** The reference app initialises N
  level to 2.
- **Cell feedback is position-only.** The grid cell shows feedback from
  the position outcome: `hit` → `"hit"`, `fa` or `miss` → `"miss"`,
  `none` → `null`. The sound channel has no cell feedback.
- **`audioEnabled` is fixed at `Start`.** The flag is stored in state on
  `Start` and never changes during the block. Deviation: the reference
  app may allow toggling mid-block; this reducer ignores `PressSnd` when
  the flag is false.
- **`trialEvaluated` flag.** Prevents double evaluation and suppresses
  presses after evaluation. Deviation: the reference app may still accept
  late presses; this reducer ignores them.
- **`Evaluate` is a separate action.** The hooks decide when to evaluate.
  The reducer only guards against double evaluation.
- **`NextTrial` requires `trialEvaluated`.** Deviation: the reference
  app's timer sequence enforces this ordering; the reducer makes it
  explicit. NextTrial is ignored until the trial is evaluated. A
  NextTrial to a non-last index shows the stimulus; only completion and
  Stop hide it.
- **`Stop` clears transient state.** Sets phase to `stopped`, trial index
  to 0, stimulus hidden, feedback null, presses false, `trialEvaluated`
  false. Preserves sequence, N level, stats and `bestClearedN`.
- **Completion keeps the trial index at the last index.** The final
  `NextTrial` does not increment past the end; it sets phase to
  `complete`, hides the stimulus, clears feedback and presses, and calls
  `updateBestClearedN`.
- **`SetNLevel` returns to `idle` and resets the trial index.** The N
  level can change only when the phase is not `running`.
- **`HideStimulus` and `ClearFeedback` are separate actions** with their
  own guards. They return the same state object when they do not apply.

### Exact types

```typescript
// src/domain/gameReducer.ts

import type { BlockStats, GamePhase, NLevel, TrialItem } from './types'
import { evaluateTrial, isBlockCleared, updateBestClearedN } from './scoring'

export type CellFeedback = 'hit' | 'miss'

export interface GameState {
  phase: GamePhase
  sequence: TrialItem[]
  trialIndex: number
  nLevel: NLevel
  audioEnabled: boolean
  stats: BlockStats
  pressed: { pos: boolean; snd: boolean }
  feedback: CellFeedback | null
  trialEvaluated: boolean
  stimulusVisible: boolean
  bestClearedN: NLevel
}

export type GameAction =
  | { type: 'Start'; sequence: TrialItem[]; audioEnabled: boolean }
  | { type: 'PressPos' }
  | { type: 'PressSnd' }
  | { type: 'Evaluate' }
  | { type: 'NextTrial' }
  | { type: 'Stop' }
  | { type: 'SetNLevel'; nLevel: NLevel }
  | { type: 'HideStimulus' }
  | { type: 'ClearFeedback' }

export const initialGameState: GameState = {
  phase: 'idle',
  sequence: [],
  trialIndex: 0,
  nLevel: 2,
  audioEnabled: true,
  stats: { pos: { hits: 0, misses: 0, fa: 0 }, snd: { hits: 0, misses: 0, fa: 0 } },
  pressed: { pos: false, snd: false },
  feedback: null,
  trialEvaluated: false,
  stimulusVisible: false,
  bestClearedN: 1,
}

export function gameReducer(state: GameState, action: GameAction): GameState
```

## Risks / Trade-offs

- [Risk] The reducer is not yet wired to hooks, so it is untested in
  integration. → Mitigation: domain tests cover every spec scenario and
  every mutation with concrete action series.
- [Risk] `audioEnabled` fixed at `Start` may diverge from the reference
  app if it toggles mid-block. → Mitigation: marked as an intentional
  deviation in the spec; tests pin the fixed-flag behaviour.
- [Risk] `trialEvaluated` is an extra state field that hooks must
  respect. → Mitigation: the spec makes it observable through the
  Evaluate, press and NextTrial guards.

## Migration Plan

N/A — new module, no existing code changes.

## Open Questions

None. All spec-level behaviour was stated in the request and confirmed
against the reference App.tsx.
