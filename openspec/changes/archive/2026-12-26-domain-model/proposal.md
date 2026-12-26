# Proposal

## Why

The `project-setup` change leaves an empty `src/domain/` layer. Every later
game change (sequence generation, scoring, the reducer, settings parsing)
needs a shared vocabulary of value types and constants before any of it can
be built or tested. Without it, each change would invent its own levels,
intervals, letter sets and settings shape and the layers could not agree on
a contract. This change defines that contract from the reference app so the
later domain changes have a stable, tested core to build on.

## What Changes

- Add a pure domain types module (`src/domain/types.ts`) defining the value
  types taken from the reference `src/types/game.ts`. The module declares
  all of the reference types (compile-time contracts verified by `tsc -b`):
  `NLevel`, `GamePhase`, `IntervalMs`, `SessionLength`, `LetterSetSize`,
  `VoiceType`, `TrialItem`, `ChannelStats`, `BlockStats`, `GameSettings`.
- Add a pure domain constants module (`src/domain/constants.ts`) with the
  runtime-testable values taken from the reference. These are the values the
  delta spec pins and the colocated tests assert: `N_LEVELS`, `SPEED_OPTIONS`,
  `SESSION_LENGTH_OPTIONS`, `LETTERS_5`, `LETTERS_9` and `DEFAULT_SETTINGS`.
- Add colocated tests (`src/domain/constants.test.ts`) asserting the
  constant values and the default-settings shape.
- Keep the modules pure: no React, no browser APIs, no `Math.random()` /
  `Date.now()`. The `eslint.config.js` `src/domain` boundary rules already
  enforce this.

Out of scope: sequence generation, scoring, the reducer, settings parsing,
storage, UI. `CellFeedback` (hit/miss feedback) belongs to the later
`input-and-feedback` change and is not defined here.

## Capabilities

### New Capabilities

- `domain-model`: the core value types, value-set constants and default
  settings the game layers agree on. The `types.ts` module declares all of
  the reference value types as compile-time contracts; the delta spec and
  the colocated tests cover the runtime-testable value sets (N-levels,
  trial intervals, session lengths, letter sets, default settings). Owns no
  runtime behavior beyond exposing the constants. Verified by colocated
  domain tests (no mocks, no DOM) and by `tsc -b` for the type-only module.

### Modified Capabilities

None. No existing spec's requirements change.

## Impact

- `src/domain/types.ts` (new) and `src/domain/constants.ts` (new): pure
  domain modules.
- `src/domain/constants.test.ts` (new): colocated domain tests.
- `openspec/specs/domain-model/spec.md` (created on sync/archive): the new
  capability's main spec; `openspec/specs/` is otherwise untouched.
- No dependency is added beyond what `project-setup` already installed.
- Out of scope: `src/hooks/`, `src/components/`, `src/App.tsx`.