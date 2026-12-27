# Proposal

## Why

The game keeps settings and the best cleared N level in `localStorage`. Today
the layered project has no hooks, so persistence is absent and no hooks-layer
module owns reading/writing stored values. Putting parsing in the domain
(`parseSettings`, `parseBestClearedN`) is not enough on its own: a hooks
module must bridge `localStorage` and the domain functions so the UI can read
on first render and persist on every change.

## What Changes

- Two storage keys: `"dualNBackSettings"` (a JSON string) and
  `"dualNBackBestN"` (the literal strings `"1"`..`"4"`).
- `src/hooks/useSettings.ts`:
  - `useSettings()` returns `{ settings, setSettings }`.
  - The settings are read **once, on first render**, via `parseSettings` on the
    stored string; missing/invalid/unavailable storage yields the domain
    defaults.
  - The current value is written on mount and on every change via
    `JSON.stringify`.
- `src/hooks/useSaveBestClearedN.ts`:
  - `readStoredBestClearedN()` reads and parses the stored best-N string from
    storage on every call (a plain read, not cached) and returns an initial
    value App can use.
  - `useSaveBestClearedN(value: NLevel)` is a void hook that holds no state:
    it writes `String(value)` under the best-N key on mount and whenever
    `value` changes. It does not compare with the stored value.
- Storage may be unavailable: `getItem` throwing yields the domain defaults on
  read; `setItem` throwing is ignored on write. No throw escapes the hooks.
- No parsing or validation rules live in the hooks: both delegate to the
  domain `parseSettings` / `parseBestClearedN`.
- Out of scope: timers, speech, keyboard, the game loop, UI, `App.tsx`
  wiring.
- **Intentional deviation:** the reference writes best N only when it
  improves; these hooks write the given best N on mount and on every change
  (same policy as settings).

## Capabilities

### New Capabilities

- `settings-storage`: Persist settings and best-cleared-N in `localStorage`
  via hooks that read lazily on first render, write on mount and every change,
  and tolerate unavailable storage, delegating parsing to the domain.

### Modified Capabilities

- (none)

## Impact

- New hooks modules `src/hooks/useSettings.ts` and `src/hooks/useSaveBestClearedN.ts`
  with colocated `*.test.ts` files (jsdom per-file, `renderHook`, explicit
  cleanup, cleared `localStorage`).
- `src/hooks/` begins importing from `src/domain/` (parseSettings,
  parseBestClearedN).
- No changes to `src/domain/`, `src/components/`, `src/App.tsx`; no new
  dependencies.
