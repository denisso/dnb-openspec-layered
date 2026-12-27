# Design

## Context

The reference app (denisso/dual-and-back-stitch, `src/App.tsx`) keeps an
inline window keydown effect: it matches "a"/"A" and "l"/"L" by
`event.key`, matches "Escape", returns early when `metaKey`/`ctrlKey`/
`altKey` are held, and never checks `event.repeat`. The callbacks and
the panel-open flags are in the effect dependency array, so the handler
is re-created with the latest values and nothing goes stale. The
motivation for this change is not a defect: keyboard handling moves out
of App into a small, testable hook so App stays composition-only
(ARCHITECTURE.md). Two behavior differences from the reference are
intended: letters are matched by `event.code` ("KeyA"/"KeyL") instead of
`event.key`, and `event.repeat` presses are ignored. See `proposal.md` —
Why.

## Goals / Non-Goals

Goals: one window keydown listener while mounted, removed on unmount;
the latest callbacks used after the caller changes them; the code/key,
modifier, repeat and unmount rules in the spec.
Non-Goals: game rules and scoring; the order in which Escape closes
panels (belongs to App, out of scope); DOM rendering; `preventDefault`;
keyup handling; IME composition.

## Decisions

- **Layer**: hooks, `src/hooks/useKeyboard.ts`. ARCHITECTURE.md lists
  keyboard under hooks ("Effects and time: timers, keyboard, ...");
  the hook dispatches nothing to the reducer and holds no game rules.
  Colocated `src/hooks/useKeyboard.test.ts`; the default test
  environment is `node`, so the file sets the jsdom override like the
  other hook tests. The StrictMode test renders the hook through
  `renderHook` with `reactStrictMode: true`, not a manual remount.
- **Single listener, cleanup on unmount**: the handler is defined inside
  the effect and the cleanup removes the reference that was added, so a
  StrictMode mount (effect runs twice, with a cleanup in between)
  registers exactly one listener — the spec's "handled exactly once"
  requirement. Not removing the listener is mutation 2.17 and must fail
  the unmount and StrictMode tests.
- **Matching by code for letters, by key for Escape**: position is
  `event.code === "KeyA"`, sound is `event.code === "KeyL"`, escape is
  `event.key === "Escape"`. Code matching makes the bindings follow the
  physical key, so a Russian "ф"/"д" press on KeyA/KeyL works — the
  second intentional deviation from the reference, which matches
  `event.key`. Escape keeps `event.key` so a remapped Escape (code
  "CapsLock") still escapes. Matching letters by `event.key` is
  mutations 2.5/2.6, matching by code-or-key is 2.7/2.8, and matching
  Escape by code is 2.16; each must fail the layout scenarios (b)/(c),
  (d)/(e) and the remapped-Escape scenario respectively.
- **Trade-off**: the binding is to physical key positions, not to the
  printed letters. On layouts such as AZERTY the physical KeyA position
  carries a different label, so the "a" press a player expects is not
  the key at code "KeyA"; the player must use the physical position,
  not the key that displays the letter.
- **Latest callbacks via refs**: the handler reads the current callbacks
  from refs. The refs are updated in a `useLayoutEffect` (as
  `useGameLoop` updates its settings/level refs), never during render —
  `react-hooks/refs` rejects ref writes in the render body. Capturing at
  mount is mutation 2.10; keeping only `onPosition` latest while
  capturing the other two is mutation 2.14; both must fail the
  replaced-callbacks test.
- **Modifiers**: `e.ctrlKey || e.metaKey || e.altKey` returns before any
  callback is considered; `shiftKey` is never checked, so Shift+KeyA
  works. The check covers Escape too — mutation 2.11 moves the Escape
  branch ahead of it and must fail; mutation 2.12 adds `shiftKey` and
  must fail the Shift scenario.
- **Repeat**: `if (e.repeat) return` before any callback. Deliberate
  deviation from the reference app, which handles auto-repeat presses;
  recorded as an ADDED requirement in the spec. Applying it to KeyA
  only is mutation 2.13 and must fail the repeated-KeyL and repeated
  Escape scenarios.
- **Escape ordering**: out of scope for the hook. It only invokes the
  escape callback; App decides which panel closes first, as in the
  reference (settings drawer before progress panel).
- **No new dependencies**; ESM, TypeScript strict mode, `export function`
  with JSDoc per AGENTS.md.

## Risks / Trade-offs

- [Risk] jsdom `KeyboardEvent` init: `code`, `repeat`, modifier flags
  and `cancelable` must survive the constructor init dict. → Mitigation:
  the test builds `KeyboardEvent('keydown', { key, code, repeat,
  ctrlKey, metaKey, altKey, shiftKey, cancelable: true })` and asserts
  the flags and `defaultPrevented` on the dispatched event.
- [Risk] StrictMode double effect: if cleanup does not remove the
  listener, two handlers remain and one press calls twice. →
  Mitigation: the StrictMode scenario asserts exactly one call.
- [Risk] Stale closures: capturing callbacks in the effect deps would
  use old callbacks after a rerender. → Mitigation: refs updated in
  `useLayoutEffect`, plus the replaced-callbacks scenario.

## Migration Plan

None: a new module. Nothing existing changes until App wiring, which is
a separate change.

## Open Questions

None that change the specs. Whether App should also bind keyup is out
of scope for this change.
