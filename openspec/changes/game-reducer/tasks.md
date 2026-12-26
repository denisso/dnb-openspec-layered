# Tasks

## 1. Game reducer module

- [x] 1.1 Create `src/domain/gameReducer.ts` with the `GameState`,
      `GameAction`, `initialGameState` and `gameReducer` exports shown in
      design.md, importing `GamePhase` from `./types` and
      `evaluateTrial`, `isBlockCleared` and `updateBestClearedN` from
      `./scoring`; create `src/domain/gameReducer.test.ts` covering every
      spec scenario with concrete action series and expected state,
      including the added scenarios (press after Evaluate ignored,
      completion with a cleared block raises best N, completion with a
      failed block does not, audio-off block cleared by position only
      with snd stats empty); verify both files exist, imports are
      domain-only and `npm test` passes

## 2. Mutation checks

- [x] 2.1 For each mutation below, apply it temporarily, confirm a test
      fails, restore the original, and report the mutation name:
      `Start` accepted during running; `Start` carries N level instead
      of reading from state; `initialGameState.nLevel` is 1; `Start`
      not accepted from `complete`; `Start` not accepted from
      `stopped`; `PressPos` accepted outside running; `PressSnd`
      accepted when audio is off; second `PressPos` in the same trial
      accepted; `PressPos` after Evaluate accepted; `Evaluate` accepted
      when `trialEvaluated` is true; `Evaluate` accepted outside
      running; `NextTrial` accepted when `trialEvaluated` is false;
      `NextTrial` accepted outside running; `NextTrial` does not reset
      `pressed`/`feedback`/`trialEvaluated`; `NextTrial` on the last
      trial does not set `complete`; `NextTrial` on the last trial
      increments `trialIndex` past the end; last `NextTrial` skips
      `updateBestClearedN`; completion with a cleared block does not
      raise `bestClearedN`; completion with a failed block raises
      `bestClearedN`; audio-off block cleared by snd stats; `NextTrial`
      to a non-last index hides the stimulus; `Evaluate` uses `nLevel`
      1 instead of the state N level; `Evaluate` passes `audioEnabled:
      true` regardless of state; `Stop` does not reset `trialIndex`;
      `Stop` does not hide the stimulus; `Stop` does not clear
      feedback; `Stop` does not reset presses; `Stop` changes
      `bestClearedN`; `Stop` outside running accepted; `SetNLevel`
      accepted during running; `SetNLevel` does not return to `idle`;
      `SetNLevel` does not reset `trialIndex`; `HideStimulus` accepted
      outside running; `ClearFeedback` accepted when feedback is null;
      an ignored action returns a new state object; feedback maps `fa`
      to `"hit"`; feedback maps `none` to `"miss"`; sound outcome
      feeds the cell feedback

## 3. Verification

- [x] 3.1 Run `npm run lint`, `npm run format:check`, `npm test`,
      `npm run build` and verify all pass
