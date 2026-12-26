# Tasks

## 1. Sequence domain module

- [x] 1.1 Create `src/domain/sequence.ts` exporting `generateSequence(sessionLength: number, nLevel: NLevel, letterSetSize: LetterSetSize, rng: () => number): TrialItem[]`. The `sessionLength` parameter is `number` (not `SessionLength`) so small deterministic scenarios (length 2 consumes 6 draws, length 3, ...) are testable without casts; the app only ever passes `SESSION_LENGTH_OPTIONS` (20/40/60). For each `i` in `0..sessionLength-1`: draw `pos = Math.floor(rng() * 9)` and `letter` from `LETTERS_5` (size 5) or `LETTERS_9` (size 9) via `pool[Math.floor(rng() * pool.length)]`; if `i >= nLevel`, force `pos = seq[i-nLevel].pos` when `rng() < 0.28` and independently force `letter = seq[i-nLevel].letter` when `rng() < 0.28`. Export `TRIAL_MATCH_PROBABILITY = 0.28`. Verify `tsc -b` passes with no errors.
- [x] 1.2 Keep `sequence.ts` pure: no `Math.random`, `Date.now`, React or browser APIs; import only from `src/domain` (`TrialItem`, `NLevel`, `LetterSetSize`, `LETTERS_5`, `LETTERS_9` — no `SessionLength`; the parameter is plain `number`). Verify `npm run lint` applies the `src/domain` boundary rules to the new module with no errors.

## 2. Sequence tests

- [x] 2.1 Create `src/domain/sequence.test.ts` with deterministic scenarios for the kept spec requirements: exact length for 20 and 60; all `pos` in 0..8 over a long seeded run; all letters from the correct pool for sizes 5 and 9 (including a single size-9 trial with RNG 0, 0.99 yielding (pos 0, "T")); identical output for the same seeded RNG series; index 0 is an independent draw (no forcing when `i < nLevel`); exactly 4 draws for sessionLength 2 / nLevel 2; nLevel 2 sessionLength 3 with RNG 0,0,0.5,0.5,0.99,0.99,0.1,0.1 consumes 8 values and item 2 equals item 0 (pos 0, "A"); nLevel 1 sessionLength 3 with RNG 0,0,0.5,0.5,0.9,0.9,0.99,0.99,0.1,0.1 consumes 10 values, item 1 is (pos 4, "C") and item 2 equals item 1 (pos 4, "C"), pinning the forced target to `seq[i - nLevel]`, not item 0; 0.28 forcing applied when match draws are 0.27 and not applied when a match draw is exactly 0.28. Verify `npm test` runs once and the suite passes with no mocks or DOM.
- [x] 2.2 Add scenarios for channel independence (position forced to the N-back item while sound is not), the fixed draw order as the concrete nLevel 1 series (`sessionLength` 2, RNG 0.5,0.3,0.1,0.9,0.1,0.9 → (pos 4, "B") then (pos 4, "K"), exactly 6 values consumed), the case where a match draw is exactly 0.28 (sound channel keeps its base draw), that below-N trials consume only base draws, and accidental-match preservation (constant high RNG yields coincidental matches that are kept, not re-drawn). Verify `npm test` passes.

## 3. Boundary rules still hold

- [x] 3.1 Confirm the `src/domain` boundary rules in `eslint.config.js` (the no-restricted-imports / no-restricted-globals / no-restricted-properties block for `src/domain/**/*.{ts,tsx}`) are unchanged, still ignore `src/domain/**/*.test.ts`, and therefore cover `sequence.ts` but not `sequence.test.ts`. Do not edit `eslint.config.js`; verify `npm run lint` passes.

## 4. Integration checks

- [x] 4.1 Run `npm run lint`, `npm test` and `npm run build` in order; verify all three pass on the new sequence module and its tests.