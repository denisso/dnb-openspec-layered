# Tasks

## 1. Sequence domain module

- [ ] 1.1 Create `src/domain/sequence.ts` exporting `generateSequence(sessionLength: SessionLength, nLevel: NLevel, letterSetSize: LetterSetSize, rng: () => number): TrialItem[]`. For each `i` in `0..sessionLength-1`: draw `pos = Math.floor(rng() * 9)` and `letter` from `LETTERS_5` (size 5) or `LETTERS_9` (size 9) via `pool[Math.floor(rng() * pool.length)]`; if `i >= nLevel`, force `pos = seq[i-nLevel].pos` when `rng() < 0.28` and independently force `letter = seq[i-nLevel].letter` when `rng() < 0.28`. Export `TRIAL_MATCH_PROBABILITY = 0.28`. Verify `tsc -b` passes with no errors.
- [ ] 1.2 Keep `sequence.ts` pure: no `Math.random`, `Date.now`, React or browser APIs; import only from `src/domain` (`TrialItem`, `NLevel`, `SessionLength`, `LetterSetSize`, `LETTERS_5`, `LETTERS_9`). Verify `npm run lint` applies the `src/domain` boundary rules to the new module with no errors.

## 2. Sequence tests

- [ ] 2.1 Create `src/domain/sequence.test.ts` with deterministic scenarios for the kept spec requirements: exact length for 20 and 60; all `pos` in 0..8 over a long seeded run; all letters from the correct pool for sizes 5 and 9; identical output for the same seeded RNG series; index 0 is an independent draw (no forcing when `i < nLevel`); 0.28 forcing applied when match draws are 0.27 and not applied when a match draw is exactly 0.28. Verify `npm test` runs once and the suite passes with no mocks or DOM.
- [ ] 2.2 Add scenarios for channel independence (position forced while sound is not), the fixed draw order as a concrete case (`sessionLength` 2, `nLevel` 1, `letterSetSize` 5 with RNG values 0.5, 0.3, 0.1, 0.9, 0.1, 0.9 producing items (pos 4, "B") and (pos 4, "K") and consuming exactly 6 values), that below-N trials consume only base draws (`sessionLength` 2, `nLevel` 2 consumes exactly 4 values, two per trial), and accidental-match preservation (constant high RNG yields coincidental matches that are kept, not re-drawn). Verify `npm test` passes.

## 3. Boundary rules still hold

- [ ] 3.1 Confirm the `src/domain` boundary rules in `eslint.config.js` (the no-restricted-imports / no-restricted-globals / no-restricted-properties block for `src/domain/**/*.{ts,tsx}`) are unchanged, still ignore `src/domain/**/*.test.ts`, and therefore cover `sequence.ts` but not `sequence.test.ts`. Do not edit `eslint.config.js`; verify `npm run lint` passes.

## 4. Integration checks

- [ ] 4.1 Run `npm run lint`, `npm test` and `npm run build` in order; verify all three pass on the new sequence module and its tests.