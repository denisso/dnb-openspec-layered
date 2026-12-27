# Design

## Context

The domain layer (`src/domain/`) holds pure types, constants and functions.
`src/domain/constants.ts` already exports `DEFAULT_SETTINGS: GameSettings`
and `src/domain/types.ts` defines `GameSettings`, `NLevel`, `SessionLength`,
`LetterSetSize` and `VoiceType`. The reference `src/utils/nback.ts`
(`loadSettings`, `loadBestClearedN`) mixes parsing with `localStorage`; this
change extracts the pure parsing part into the domain so hooks stay thin.
See proposal.md for motivation and specs for the behavior contract.

## Goals / Non-Goals

**Goals:**
- One pure domain module that parses stored raw strings into typed values.
- Per-field validation with independent defaults; never throw; never return the shared `DEFAULT_SETTINGS` object.
- Record both intentional deviations from the reference: `parseBestClearedN` exact-match (vs `parseInt`) and always returning a fresh object (vs returning the shared `DEFAULT_SETTINGS`).

**Non-Goals:**
- `localStorage` access and storage keys (hooks own that).
- Hooks, components, `App.tsx` wiring.
- New dependencies.

## Decisions

- **New module `src/domain/settings.ts`.** Two exported pure functions:
  `parseSettings(raw: string | null): GameSettings` and
  `parseBestClearedN(raw: string | null): NLevel`. Domain-only; no browser
  APIs, no randomness, no clock. Alternative: put parsing in a hook — rejected
  because hooks must contain no rules and the domain must be testable without
  mocks or DOM.
- **Copy-then-override.** Build the result as a shallow copy of
  `DEFAULT_SETTINGS` (`{ ...DEFAULT_SETTINGS, ...overrides }`), so the return
  is never the module-level object and each call is a fresh reference. The
  copy is a fresh object; the per-field guards decide each override.
  Alternative: build the object field-by-field from defaults — equivalent but
  more verbose; the spread keeps the default list in one place.
- **Exact-match for parseBestClearedN.** Compare `raw` to the exact strings
  `"1"`..`"4"` and return 1 otherwise. This is the intentional deviation:
  the reference's `parseInt` accepts `"2abc"`. No `parseInt`, no trim, no
  numeric coercion. Alternative: `parseInt` + range check — rejected because
  it accepts `"2abc"`, which the spec forbids.
- **Strict value guards.** Booleans: `typeof value === 'boolean'`. Enumerated
  numbers/strings: `===` against each allowed literal, so strings like `"9"`
  or `"60"` are rejected. Alternative: truthiness or `Number(value)` —
  rejected because it would accept numeric strings.
- **Always a fresh object, never the shared defaults.** The reference
  `loadSettings` returns the module-level `DEFAULT_SETTINGS` object itself for
  empty storage and in its `catch`. This implementation returns a fresh copy
  every time, so mutating a result never mutates the shared defaults. This is
  the second intentional deviation, alongside the `parseBestClearedN`
  exact-match deviation. Alternative: return `DEFAULT_SETTINGS` directly when
  input is empty/invalid — rejected because callers could then mutate shared
  state.
- **Never throw.** `parseSettings` wraps `JSON.parse` in try/catch and
  treats parse failure, non-object results (`null`, arrays, numbers, strings)
  and `null` input uniformly as "return fresh defaults". `parseBestClearedN`
  only does string equality, so it cannot throw for `string | null` input.

## Risks / Trade-offs

- [Risk] `parseSettings` must not return the shared `DEFAULT_SETTINGS` object even for invalid input. A fresh copy is returned for every call, including the catch path and non-object parse results. Arrays take the object path: they pass `typeof "object"` and are not `null`, so `"[]"` is parsed as an object but has no matching keys and every field keeps its default — still a fresh object, never the shared one. Mitigation: the result is always built as a new object, and tests assert the result is not `DEFAULT_SETTINGS` and that two calls return distinct references.
- [Risk] The exact-match deviation could surprise callers used to the reference's `parseInt`. Mitigation: the deviation is stated in the spec and tests cover `"2abc"` → 1.
- [Risk] Returning copies means callers cannot accidentally mutate shared defaults, but a caller that wants to persist must still serialize. Mitigation: out of scope here; hooks handle storage.

## Migration Plan

No deployed behavior to migrate: this is a new domain module. Hooks switch
from inline parsing to `parseSettings`/`parseBestClearedN` in a later change
(the storage-key and hook work is explicitly out of scope here). Rollback:
delete `src/domain/settings.ts` and its test; nothing else depends on it.
