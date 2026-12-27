# Proposal

## Why

The reference app keeps keyboard handling inline in its App component: a
window keydown effect matches "a"/"A", "l"/"L" (by `event.key`) and
"Escape", skips the handler when a platform modifier is held, and never
checks `event.repeat`. Moving that behavior out of App into a small
colocated hook makes it testable in isolation (jsdom) and keeps App to
composition only, per the layer rules in ARCHITECTURE.md. Two behavior
differences from the reference are intended: position and sound are
matched by `event.code` ("KeyA"/"KeyL") instead of `event.key`, so they
work on any keyboard layout (e.g. Russian); and auto-repeat keydown
events (`event.repeat`) are ignored, which the reference does not do.

## What Changes

- Add a keyboard hook that subscribes to one window keydown listener
  while mounted and removes it on unmount.
- `event.code` "KeyA" routes to the position callback and "KeyL" to the
  sound callback, on any layout; `event.key` "Escape" routes to the
  escape callback (a remapped Escape still works).
- Each press invokes exactly one callback.
- Ctrl, Meta or Alt held suppresses every callback, including Escape;
  Shift does not block.
- Auto-repeat keydown events (`event.repeat`) are ignored.
- The latest callbacks are used after the caller changes them.
- The hook knows nothing about the game, panels or key order; no
  `preventDefault` is called.

## Capabilities

### New Capabilities
- `keyboard`: listening to physical key presses while a feature is
  mounted and routing them to caller-supplied callbacks under code/key,
  modifier, repeat and cleanup rules.

### Modified Capabilities
- (none)

## Impact

- New files: `src/hooks/useKeyboard.ts` and the colocated
  `src/hooks/useKeyboard.test.ts` (jsdom, per ARCHITECTURE.md; hooks
  layer, no game rules).
- App composition (Escape panel order, wiring the hook into App.tsx) is
  out of scope for this change.
- No new dependencies.
