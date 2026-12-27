# Design

## Context

The reference `src/utils/nback.ts` combines parsing with `localStorage`
(`loadSettings`/`saveSettings`, `loadBestClearedN`/`saveBestClearedN`, keys
`dualNBackSettings` and `dualNBackBestN`), and `src/App.tsx` reads settings
and best N lazily in `useState` initializers and writes settings in a
`useEffect` on `[settings]` (mount and every change) while writing best N
only when it improves. The layered project keeps parsing in the domain
(`src/domain/settings.ts`) and puts storage effects in hooks. The hooks
layer may import from domain but holds no game rules and no parsing or
validation of its own — it only calls `parseSettings` /
`parseBestClearedN`. See proposal.md for motivation and specs for the
behavior contract.

## Goals / Non-Goals

**Goals:**
- Hooks `useSettings` and `useSaveBestClearedN` (plus `readStoredBestClearedN`)
  bridge storage and the domain parsers.
- Settings are read from storage only when the app opens; the current value
  is written when the app opens and whenever it changes.
- Best N is read from storage on every load (a plain read, not cached); a
  given best N is written when the app opens and whenever it changes.
- Tolerate unavailable storage (defaults on read, ignore on write).
- Record the intentional deviation from the reference: best N is written on
  open and on every change (the reference writes it only when it improves).

**Non-Goals:**
- Timers, speech, keyboard, the game loop, components, `App.tsx` wiring.
- Parsing or validation rules in hooks (domain owns them).
- Storage keys other than `"dualNBackSettings"` / `"dualNBackBestN"`.
- New dependencies.

## Decisions

- **Two modules.** `src/hooks/useSettings.ts` exports `useSettings()` →
  `{ settings, setSettings }`. `src/hooks/useSaveBestClearedN.ts` exports
  `readStoredBestClearedN()` and `useSaveBestClearedN(value: NLevel)` — a
  void hook that holds no state and writes `String(value)` under the best-N
  key on open and whenever `value` changes. The writer never compares the
  value with the stored value. One module and test per concern.
- **Lazy settings read.** `useSettings` reads storage inside a `useState`
  initializer, so storage is read only when the app opens (once per mount).
  The initializer is idempotent: a second invocation (StrictMode) returns
  the same value from the same stored string, and a getItem failure returns
  defaults without throwing.
- **Best-N read is uncached.** `readStoredBestClearedN` is a plain function
  that reads storage on every call; it is not wrapped in state or a memo,
  so no read-once caching applies to best N.
- **Write on open + change.** A `useEffect` with the value as dependency
  writes when the app opens and whenever the value changes. For settings the
  setter is the state setter, so every change triggers the write. For best
  N, the saver effect depends on the `value` prop, so it writes when the
  app opens and when the passed value changes. This matches the reference's
  settings policy and is the stated deviation for best N.
- **Tolerate unavailable storage.** Read paths catch getItem errors and
  return domain defaults; write paths catch setItem errors and no-op.
- **No parsing in hooks.** Values go through `parseSettings` /
  `parseBestClearedN` only. Best N is written as `String(value)` so the key
  holds `"1"`..`"4"`.
- **StrictMode.** The hooks tolerate the lazy initializer and the mount
  write running more than once: a second pass returns the same value and
  writes the same string under the same key. Tests enable StrictMode by
  passing a `React.StrictMode` wrapper to `renderHook`, only in the
  StrictMode tests; the read-once settings test counts `getItem` calls
  without the wrapper. The per-file `// @vitest-environment jsdom` comment
  supplies the real `localStorage`.

## Risks / Trade-offs

- [Risk] jsdom `localStorage` may not be available on this Node version for
  the hook tests. Mitigation: tests use the per-file jsdom environment and
  the real `localStorage`; if jsdom `localStorage` does not work, report it
  rather than replacing it with a mock.
- [Risk] "Write on open" persists the current value even when it equals the
  stored value (minor redundancy). Mitigation: acceptable; matches the
  reference's settings behavior and is the recorded deviation for best N.
- [Risk] `useSettings` returns an object; the returned settings object
  identity is not guaranteed stable. Mitigation: tests compare by value.

## Migration Plan

No deployed behavior to migrate: the hooks layer does not exist yet in the
layered project. Rollback: delete `src/hooks/useSettings.ts`,
`src/hooks/useSaveBestClearedN.ts` and their tests; nothing depends on them.
