# Tasks

## 1. Domain types module

- [x] 1.1 Create `src/domain/types.ts` defining the value types taken from the reference `src/types/game.ts`: `NLevel` (`1 | 2 | 3 | 4`), `GamePhase` (`'idle' | 'running' | 'stopped' | 'complete'`), `IntervalMs` (`2500 | 2000 | 1500`), `SessionLength` (`20 | 40 | 60`), `LetterSetSize` (`5 | 9`), `VoiceType` (`'female' | 'male'`), `TrialItem` (`{ pos: number; letter: string }`), `ChannelStats` (`{ hits: number; misses: number; fa: number }`), `BlockStats` (`{ pos: ChannelStats; snd: ChannelStats }`), `GameSettings` (`{ audioEnabled: boolean; visualHints: boolean; letterSetSize: LetterSetSize; voiceType: VoiceType; sessionLength: SessionLength }`). Verify `tsc -b` passes with no errors.
- [x] 1.2 Confirm `types.ts` is type-only (imports nothing runtime) and stays pure: no React, browser APIs, `Math.random()` or `Date.now()`. Verify `npm run lint` applies the `src/domain` boundary rules to the new file with no errors.

## 2. Domain constants module and tests

- [x] 2.1 Create `src/domain/constants.ts` with `N_LEVELS = [1, 2, 3, 4]`, `SPEED_OPTIONS = [2500, 2000, 1500]`, `SESSION_LENGTH_OPTIONS = [20, 40, 60]`, `LETTERS_5 = ['A', 'B', 'C', 'G', 'K']`, `LETTERS_9 = ['A', 'B', 'C', 'G', 'K', 'L', 'M', 'R', 'T']`, and `DEFAULT_SETTINGS = { audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: 'female', sessionLength: 20 }`. Export the option lists as `readonly`. Verify `tsc -b` passes.
- [x] 2.2 Create `src/domain/constants.test.ts` asserting the runtime-testable values from the spec: the exact arrays and order of `N_LEVELS`, `SPEED_OPTIONS`, `SESSION_LENGTH_OPTIONS`, `LETTERS_5`, `LETTERS_9`, and the exact field values of `DEFAULT_SETTINGS`. Verify `npm test` runs once and the new suite passes with no mocks or DOM.

## 3. Boundary rules still hold

- [x] 3.1 Confirm the `src/domain` boundary rules in `eslint.config.js` (no-restricted-imports / no-restricted-globals / no-restricted-properties) are unchanged and now cover `types.ts` and `constants.ts`; verify `npm run lint` passes.

## 4. Integration checks

- [x] 4.1 Run `npm run lint`, `npm test` and `npm run build` in order; verify all three pass on the new domain modules.