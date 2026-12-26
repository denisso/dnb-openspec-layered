# Design

## Context

`src/domain/` exists but is empty (`.gitkeep` only). The reference app
defines its core vocabulary in `src/types/game.ts`; its values were read
directly from that file (raw source: `https://raw.githubusercontent.com/
denisso/dual-and-back-stitch/main/src/types/game.ts`). This change ports
those values into the domain layer as fresh modules — it does not copy the
file, and it adds nothing the reference does not define. The later domain
changes (sequence, scoring, reducer, settings parsing) import these.

## Goals / Non-Goals

**Goals:**

- Define the value types from the reference: `NLevel`, `GamePhase`,
  `IntervalMs`, `SessionLength`, `LetterSetSize`, `VoiceType`, `TrialItem`,
  `ChannelStats`, `BlockStats`, `GameSettings`.
- Define the value-set constants from the reference: `N_LEVELS`,
  `SPEED_OPTIONS`, `SESSION_LENGTH_OPTIONS`, `LETTERS_5`, `LETTERS_9`,
  `DEFAULT_SETTINGS`.
- Keep every value identical to the reference; no invented values.
- Keep the modules pure (no React, no browser, no clock/random), honoring
  the `src/domain` boundary rules in `eslint.config.js`.
- Test the constant values with a colocated domain test (no mocks, no DOM).

**Non-Goals:**

- Sequence generation, scoring, the reducer, settings parsing, storage, UI.
- `CellFeedback` (hit/miss feedback) — belongs to `input-and-feedback`.
- Behavior beyond exposing the types and constants.

## Decisions

- **Two modules, not one.** Split `types` (compile-time-only) from
  `constants` (runtime values). The constants module is the only runtime
  surface and the only one needing tests; the types module is verified by
  `tsc -b`. Alternative considered: a single `game.ts` mirroring the
  reference — rejected because it would invite copying and would mix
  type-only declarations with testable values.
- **Spec scope: runtime-testable value sets only.** The delta spec covers
  the values testable at runtime — the level, interval and session-length
  option sets, the letter sets, and the default settings. The remaining
  reference types (`VoiceType`, `GamePhase`, `TrialItem`, `ChannelStats`,
  `BlockStats`, `GameSettings`) stay declared in `types.ts` as compile-time
  contracts verified by `tsc -b` (and by the `src/domain` boundary lint);
  they are deliberately not spec requirements because they have no runtime
  behavior to assert without a validator, which belongs to `settings`.
  Alternative considered: spec every type — rejected as inventing runtime
  behavior the domain does not yet have.
- **Literal union types, not loose `number`/`string`.** `NLevel` is
  `1 | 2 | 3 | 4`, `IntervalMs` is `2500 | 2000 | 1500`, etc. This makes an
  out-of-range value (e.g. level 5) a compile error, which is the strongest
  form of the "valid values" spec requirement. Alternative considered:
  branded types — rejected as over-engineering for a greenfield contract
  with no validation function yet (validation belongs to `settings`).
- **`readonly` arrays for the option lists.** The reference exports
  `readonly` arrays; the constants mirror that so consumers cannot mutate
  the option lists. Alternative considered: mutable arrays — rejected to
  match the reference and keep the option sets immutable.
- **Defaults live in the constants module.** `DEFAULT_SETTINGS` is a
  runtime value, so it sits next to the other constants and is asserted in
  `constants.test.ts`. Alternative considered: a `defaults.ts` — rejected
  as a needless third module for one record.
- **Order of option lists preserved from the reference.** `N_LEVELS` and
  `SESSION_LENGTH_OPTIONS` ascending; `SPEED_OPTIONS` descending; the
  letter sets in reference order. Tests assert the exact order.
- **No `index.ts` barrel.** Layers import from the concrete module path so
  the dependency graph stays explicit. Alternative considered: a barrel —
  rejected to avoid re-export coupling this early.

## Risks / Trade-offs

- [Risk] A pure type module (`types.ts`) has no runtime and therefore no
  colocated test, which slightly loosens "every domain module has a
  colocated test." → Mitigation: the testable facts (values, defaults) all
  live in `constants.ts`, which is fully tested; `types.ts` is verified by
  `tsc -b` and by the boundary lint rules.
- [Risk] Porting values by hand could drift from the reference. →
  Mitigation: each spec requirement pins one value-set with a concrete
  scenario; the colocated test asserts the exact arrays and defaults, so a
  divergence fails `npm test`.
- [Risk] Adding `DEFAULT_SETTINGS` now fixes defaults before settings
  parsing exists. → Mitigation: defaults are taken verbatim from the
  reference; the later `settings-persist` change parses user input and
  falls back to these, so no behavior is invented here.

## Migration Plan

Greenfield: no existing domain behavior to migrate. Steps: create
`src/domain/types.ts`, create `src/domain/constants.ts` and
`src/domain/constants.test.ts`, run `tsc -b`, `npm run lint`, `npm test`,
`npm run build`. Rollback is `git revert` of the change commit.

## Open Questions

None. The value sets are fully determined by the reference file; where the
reference is silent (e.g. `CellFeedback`), the change stays silent.