# Proposal

## Why

Stored settings and best-cleared-N values arrive from persistence as raw
strings that may be missing, malformed or only partially valid. The domain
layer needs one pure place to turn them into typed `GameSettings` and
`NLevel` values without throwing, so hooks stay thin and never duplicate
parsing rules.

## What Changes

- Add a domain module with two pure functions: `parseSettings(raw: string | null): GameSettings` and `parseBestClearedN(raw: string | null): NLevel`.
- Missing, invalid JSON or non-object input yields the defaults; each field is validated on its own and an invalid field falls back to its default.
- `audioEnabled` and `visualHints` accept booleans only.
- `letterSetSize` accepts 5 or 9; `voiceType` accepts `"female"` or `"male"`; `sessionLength` accepts 20, 40 or 60. Numbers as strings are invalid.
- `parseBestClearedN` accepts exactly `"1"` to `"4"`, otherwise 1. **Intentional deviation:** the reference uses `parseInt` and accepts `"2abc"`; this implementation rejects it.
- The functions never throw and never return the module-level `DEFAULT_SETTINGS` object itself. **Intentional deviation:** the reference `loadSettings` returns the shared `DEFAULT_SETTINGS` object itself for empty storage and in its `catch`; this implementation always returns a fresh object.
- Out of scope: `localStorage` access, storage keys, hooks, UI.

## Capabilities

### New Capabilities

- `settings-parsing`: Parse stored raw strings into typed settings and best-cleared-N values with per-field defaults and no throwing.

### Modified Capabilities

- (none)

## Impact

- New domain module `src/domain/settings.ts` with a colocated `src/domain/settings.test.ts`.
- `src/domain/constants.ts` keeps `DEFAULT_SETTINGS` as the single source of default values; the parser returns fresh copies.
- No changes to hooks, components or `App.tsx`; no new dependencies.
