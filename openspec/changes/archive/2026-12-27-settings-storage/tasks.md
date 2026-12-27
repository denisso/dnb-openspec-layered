# Tasks

## 1. Hook modules and tests

Tests use the per-file jsdom environment (`// @vitest-environment jsdom` at
the top of each test file), `renderHook` from `@testing-library/react`,
explicit `cleanup()` after each test, and `localStorage.clear()` before each
test. They pre-seed non-default stored values and assert concrete returned
objects and exact stored keys/strings. If jsdom `localStorage` does not work
on this Node version, report it instead of replacing it with a mock.

StrictMode: the `React.StrictMode` wrapper is passed to `renderHook` only in
the StrictMode tests. The settings read-once test counts `getItem` calls
without the wrapper.

- [x] 1.1 Create `src/hooks/useSettings.ts` exporting `useSettings()` returning `{ settings, setSettings }`, and the colocated `src/hooks/useSettings.test.ts`; verify `npm test` runs the new suite green. The suite covers: a non-default stored settings object is returned as-is; `{"letterSetSize":"9","sessionLength":"60"}` loads as the full default object; invalid stored JSON loads defaults; missing key loads defaults; a settings read touches storage only on open (count `getItem`, no StrictMode, a reload makes no extra `getItem`); the initial value is written on open; a change is written and survives a reopen; storage write failure does not throw; `getItem` throwing after a non-default seed still returns the defaults; a StrictMode open of `{"sessionLength":60}` loads `sessionLength: 60` and storage holds the full five-key object with `sessionLength: 60`.
- [x] 1.2 Create `src/hooks/useSaveBestClearedN.ts` exporting `readStoredBestClearedN()` (a plain read on every call, not cached) and `useSaveBestClearedN(value: NLevel)` (a void writer, no state), and the colocated `src/hooks/useSaveBestClearedN.test.ts`; verify `npm test` runs the new suite green. The suite covers: a stored `"3"` loads as 3; `"2abc"` loads as 1; missing key loads as 1; `getItem` throwing loads as 1; empty storage, save 3 stores `"3"`; stored `"4"`, save 2 stores `"2"`; changing 2 to 4 stores `"4"`; best-N write failure does not throw; a StrictMode open/save of `"4"` keeps `"4"`.

## 2. Mutation checks

For each mutation: edit the module, run `npm test`, confirm at least one
test fails and record the failing test's name, then revert the edit. A
mutation that survives (no test fails) means a test is missing: add the
failing test to the colocated test file, say so in the change summary, and
keep the test (do not revert it). Each task is one mutation in one module.

- [x] 2.1 Wrong settings key: change the settings storage key from `"dualNBackSettings"` to a different string in `useSettings`; run `npm test`, name the failing test, revert.
- [x] 2.2 Wrong best-N key: change the best-N storage key from `"dualNBackBestN"` to a different string in `useSaveBestClearedN`; run `npm test`, name the failing test, revert.
- [x] 2.3 Skip the write (settings): remove the open/change `useEffect` write from `useSettings`; run `npm test`, name the failing test, revert.
- [x] 2.4 Skip the write (best N): remove the open/change `useEffect` write from `useSaveBestClearedN`; run `npm test`, name the failing test, revert.
- [x] 2.5 Read on every render (settings): move the settings storage read out of the lazy open initializer in `useSettings` so it runs on every render; run `npm test`, name the failing test (the getItem-count read-once test), revert.
- [x] 2.6 Write only on mount (settings): empty the settings `useEffect` dependency array so it writes only on mount; run `npm test`, name the failing test (a change is not written), revert.
- [x] 2.7 Write only on mount (best N): empty the best-N saver `useEffect` dependency array so it writes only on mount; run `npm test`, name the failing test (a value change is not written), revert.
- [x] 2.8 Bypass parseSettings: make `useSettings` not call `parseSettings` (e.g. spread parsed JSON directly); run `npm test`, name the failing test, revert.
- [x] 2.9 Bypass parseBestClearedN: make the best-N read not call `parseBestClearedN`; run `npm test`, name the failing test, revert.
- [x] 2.10 Remove the read try/catch in `useSettings` (getItem path); run `npm test`, name the failing test, revert.
- [x] 2.11 Remove the write try/catch in `useSettings` (setItem path); run `npm test`, name the failing test, revert.
- [x] 2.12 Remove the read try/catch in `useSaveBestClearedN` (getItem path, including `readStoredBestClearedN`); run `npm test`, name the failing test, revert.
- [x] 2.13 Remove the write try/catch in `useSaveBestClearedN` (setItem path); run `npm test`, name the failing test, revert.

## 3. Verification

- [x] 3.1 Run `npm run format:check`, `npm run lint`, `npm test`, `npm run build` and `openspec validate settings-storage --strict`; all pass.
