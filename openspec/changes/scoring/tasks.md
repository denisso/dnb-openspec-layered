# Tasks

## 1. Scoring module

- [ ] 1.1 Create `src/domain/scoring.ts` with `evaluateTrial`,
      `accuracy`, `isBlockCleared`, `updateBestClearedN` and the
      `ChannelOutcome` / `TrialResult` types, and verify the file exists
      and imports only from domain
- [ ] 1.2 Create `src/domain/scoring.test.ts` covering every spec scenario
      and verify `npm test` passes

## 2. Mutation checks

- [ ] 2.1 For each mutation below, apply it temporarily, confirm a test
      fails, restore the original, and report the mutation name:
      seq[i-N] -> seq[i-1]; -> seq[0]; index >= N -> index > N;
      round -> floor; round -> ceil; >= 80 -> > 80; && -> || between
      channels; audio off -> always cleared; audioEnabled ignored in
      evaluateTrial; best N without the "higher" check

## 3. Verification

- [ ] 3.1 Run `npm run lint`, `npm run format:check`, `npm test`,
      `npm run build` and verify all pass
