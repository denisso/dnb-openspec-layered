# Tasks

## 1. Scoring module

- [ ] 1.1 Create `src/domain/scoring.ts` with `evaluateTrial`,
      `accuracy`, `isBlockCleared`, `updateBestClearedN` and the
      `ChannelOutcome` / `TrialResult` types, and its test
      `src/domain/scoring.test.ts` covering every spec scenario; verify
      the file exists, imports only from domain, and `npm test` passes

## 2. Mutation checks

- [ ] 2.1 For each mutation below, apply it temporarily, confirm a test
      fails, restore the original, and report the mutation name:
      seq[i-N] -> seq[i-1]; -> seq[0]; index >= N -> index > N;
      round -> floor; round -> ceil; >= 80 -> > 80; && -> || between
      channels; audio off -> always cleared; audioEnabled ignored in
      evaluateTrial; best N without the "higher" check; pressed.pos and
      pressed.snd swapped

## 3. Verification

- [ ] 3.1 Run `npm run lint`, `npm run format:check`, `npm test`,
      `npm run build` and verify all pass
