# Tasks

## 1. Keyboard hook module and test

- [x] 1.1 Create `src/hooks/useKeyboard.ts` — `useKeyboard({ onPosition, onSound, onEscape }): void` — and `src/hooks/useKeyboard.test.ts` in the same task: one window keydown listener while mounted, removed on unmount; `event.code` "KeyA" → onPosition and "KeyL" → onSound on any layout (e.g. key "ф"/"д"), `event.key` "Escape" → onEscape (a remapped key with code "CapsLock" still escapes), while code "Escape" with key "CapsLock" reaches nothing; Ctrl, Meta or Alt held suppresses every callback (Escape too), Shift does not; `event.repeat` ignored for every key; latest callbacks read from refs updated in `useLayoutEffect` (never during render); no `preventDefault`; the spec's replaced-callbacks scenarios (all three replaced, then KeyA/KeyL/Escape pressed; each single callback replaced with the other two identical), unmount, StrictMode (render the hook with `renderHook` and `reactStrictMode: true`) and cancelable-event scenarios are covered, one test per scenario named exactly like the spec scenario; the unrelated KeyB keydown and the repeated KeyA are cancelable and assert no default prevented. Verify: `npm test` runs the new tests green (278 total), `npm run lint` and `npm run format:check` pass on the new files.

## 2. Mutations (apply phase)

Each task applies exactly one mutation to `src/hooks/useKeyboard.ts`,
runs `npm test`, records the failing test names in the task result, then
reverts the mutation. No other code changes. Every mutation is run and
reported with the failing test names; a surviving mutant means the test
is fixed, not the mutation.

- [x] 2.1 Swap onPosition and onSound in the handler. Verify: `npm test` fails; record the failing test names. Failing tests: code KeyA with key a reaches only the position callback; code KeyA with a non-Latin key reaches only the position callback; code KeyL with a non-Latin key reaches only the sound callback; Shift+KeyA with a non-Latin key still reaches the position callback; one press under StrictMode invokes the callback once; a cancelable KeyA reports no default prevented; a cancelable KeyL reports no default prevented.
- [x] 2.2 Drop the Ctrl modifier check. Verify: `npm test` fails; record the failing test names. Failing tests: Ctrl held suppresses all callbacks.
- [x] 2.3 Drop the Meta modifier check. Verify: `npm test` fails; record the failing test names. Failing tests: Meta held suppresses all callbacks.
- [x] 2.4 Drop the Alt modifier check. Verify: `npm test` fails; record the failing test names. Failing tests: Alt held suppresses all callbacks, Escape too.
- [x] 2.5 Match position by `event.key` instead of `event.code`. Verify: `npm test` fails; record the failing test names. Failing tests: code KeyA with a non-Latin key reaches only the position callback; code KeyQ with key a reaches no callback; Shift+KeyA with a non-Latin key still reaches the position callback; replaced callbacks are used and the old ones are not; one press under StrictMode invokes the callback once; a cancelable KeyA reports no default prevented.
- [x] 2.6 Match sound by `event.key` instead of `event.code`. Verify: `npm test` fails; record the failing test names. Failing tests: code KeyL with a non-Latin key reaches only the sound callback; code KeyK with key l reaches no callback; replaced callbacks are used and the old ones are not; a cancelable KeyL reports no default prevented.
- [x] 2.7 Match position by `event.code` OR `event.key`. Verify: `npm test` fails; record the failing test names. Failing tests: code KeyQ with key a reaches no callback.
- [x] 2.8 Match sound by `event.code` OR `event.key`. Verify: `npm test` fails; record the failing test names. Failing tests: code KeyK with key l reaches no callback.
- [x] 2.9 Drop the `event.repeat` check. Verify: `npm test` fails; record the failing test names. Failing tests: a repeated KeyA invokes no callback; a repeated KeyL invokes no callback; a repeated Escape invokes no callback.
- [x] 2.10 Capture the callbacks at mount instead of reading the latest. Verify: `npm test` fails; record the failing test names. Failing tests: replaced callbacks are used and the old ones are not.
- [x] 2.11 Handle Escape before the modifier check. Verify: `npm test` fails; record the failing test names. Failing tests: Alt held suppresses all callbacks, Escape too.
- [x] 2.12 Add shiftKey to the modifier check. Verify: `npm test` fails; record the failing test names. Failing tests: Shift+KeyA with a non-Latin key still reaches the position callback.
- [x] 2.13 Apply the repeat check to KeyA only. Verify: `npm test` fails; record the failing test names. Failing tests: a repeated KeyL invokes no callback; a repeated Escape invokes no callback.
- [x] 2.14 Keep onPosition latest, but capture onSound and onEscape at mount. Verify: `npm test` fails; record the failing test names. Failing tests: replaced callbacks are used and the old ones are not.
- [x] 2.15 Call `preventDefault` in the Escape branch only. Verify: `npm test` fails; record the failing test names. Failing tests: a cancelable remapped Escape reports no default prevented.
- [x] 2.16 Match Escape by `event.code` instead of `event.key`. Verify: `npm test` fails; record the failing test names. Failing tests: a remapped Escape key reaches only the escape callback; code Escape with key CapsLock invokes no callback; replaced callbacks are used and the old ones are not; a cancelable remapped Escape reports no default prevented.
- [x] 2.17 Do not remove the listener on unmount. Verify: `npm test` fails; record the failing test names. Failing tests: a key press after unmount invokes no callback; one press under StrictMode invokes the callback once.
- [x] 2.18 Match Escape by `event.key` OR `event.code`. Verify: `npm test` fails; record the failing test names. Failing tests: code Escape with key CapsLock invokes no callback.
- [x] 2.19 Check Ctrl only for KeyA (suppress only when `event.ctrlKey` and `event.code` "KeyA"). Verify: `npm test` fails; record the failing test names. Failing tests: Ctrl with KeyL suppresses all callbacks; Ctrl with Escape suppresses all callbacks; Meta held suppresses all callbacks; Meta with KeyA suppresses all callbacks; Meta with Escape suppresses all callbacks; Alt held suppresses all callbacks, Escape too; Alt with KeyA suppresses all callbacks; Alt with KeyL suppresses all callbacks.
- [x] 2.20 Check Meta only for KeyL (suppress only when `event.metaKey` and `event.code` "KeyL"). Verify: `npm test` fails; record the failing test names. Failing tests: Ctrl held suppresses all callbacks; Ctrl with KeyL suppresses all callbacks; Ctrl with Escape suppresses all callbacks; Meta with KeyA suppresses all callbacks; Meta with Escape suppresses all callbacks; Alt held suppresses all callbacks, Escape too; Alt with KeyA suppresses all callbacks; Alt with KeyL suppresses all callbacks.
- [x] 2.21 Check Alt only for Escape (suppress only when `event.altKey` and `event.key` "Escape"). Verify: `npm test` fails; record the failing test names. Failing tests: Ctrl held suppresses all callbacks; Ctrl with KeyL suppresses all callbacks; Ctrl with Escape suppresses all callbacks; Meta held suppresses all callbacks; Meta with KeyA suppresses all callbacks; Meta with Escape suppresses all callbacks; Alt with KeyA suppresses all callbacks; Alt with KeyL suppresses all callbacks.
- [x] 2.22 Shift blocks KeyL (suppress when `event.shiftKey` and `event.code` "KeyL"). Verify: `npm test` fails; record the failing test names. Failing tests: Shift+KeyL with a non-Latin key still reaches the sound callback.
- [x] 2.23 The `useLayoutEffect` deps contain only `onPosition`. Verify: `npm test` fails; record the failing test names. Failing tests: only the replaced sound callback is used; only the replaced escape callback is used.
- [x] 2.24 Call `preventDefault` for unrelated keys. Verify: `npm test` fails; record the failing test names. Failing tests: code KeyB with a non-Latin key invokes no callback.
- [x] 2.25 Call `preventDefault` for repeat events. Verify: `npm test` fails; record the failing test names. Failing tests: a repeated KeyA invokes no callback.

## 3. Verification

- [x] 3.1 Run `npm run format:check`, `npm run lint`, `npm test`, `npm run build` and `openspec validate keyboard --strict` from the project root; all pass.

## Workflow follow-up

- Archive the change after the project's review requirements are satisfied.
- Verify the archived result.
