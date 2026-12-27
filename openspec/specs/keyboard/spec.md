# keyboard Specification

## Purpose

Route physical key presses while a feature is mounted to the callbacks
the caller supplied — position, sound and escape — under code/key,
modifier, repeat and cleanup rules, on any keyboard layout.

## Requirements

### Requirement: the recognized codes and key route each press
While the feature is mounted, a keydown whose `event.code` is "KeyA"
SHALL invoke the position callback, whose `event.code` is "KeyL" the
sound callback, and whose `event.key` is "Escape" the escape callback.
One press invokes exactly one callback.

#### Scenario: code KeyA with key a reaches only the position callback
- **WHEN** a keydown with `event.code` "KeyA" and `event.key` "a" is dispatched to the window while the feature is mounted
- **THEN** the position callback is invoked exactly once and the sound and escape callbacks are not invoked

#### Scenario: code KeyA with a non-Latin key reaches only the position callback
- **WHEN** a keydown with `event.code` "KeyA" and `event.key` "ф" is dispatched to the window while the feature is mounted
- **THEN** the position callback is invoked exactly once and the sound and escape callbacks are not invoked

#### Scenario: code KeyL with a non-Latin key reaches only the sound callback
- **WHEN** a keydown with `event.code` "KeyL" and `event.key` "д" is dispatched to the window while the feature is mounted
- **THEN** the sound callback is invoked exactly once and the position and escape callbacks are not invoked

#### Scenario: code KeyQ with key a reaches no callback
- **WHEN** a keydown with `event.code` "KeyQ" and `event.key` "a" is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

#### Scenario: code KeyK with key l reaches no callback
- **WHEN** a keydown with `event.code` "KeyK" and `event.key` "l" is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

#### Scenario: a remapped Escape key reaches only the escape callback
- **WHEN** a keydown with `event.key` "Escape" and `event.code` "CapsLock" is dispatched to the window while the feature is mounted
- **THEN** the escape callback is invoked exactly once and the position and sound callbacks are not invoked

#### Scenario: code Escape with key CapsLock invokes no callback
- **WHEN** a keydown with `event.code` "Escape" and `event.key` "CapsLock" is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

### Requirement: platform modifiers suppress every callback
When Ctrl, Meta or Alt is held during a keydown, no callback SHALL be
invoked, including for Escape. Shift SHALL not block any key.

#### Scenario: Ctrl held suppresses all callbacks
- **WHEN** a keydown with `event.code` "KeyA", `event.key` "ф" and Ctrl held is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

#### Scenario: Ctrl with KeyL suppresses all callbacks
- **WHEN** a keydown with `event.code` "KeyL", `event.key` "д" and Ctrl held is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

#### Scenario: Ctrl with Escape suppresses all callbacks
- **WHEN** a keydown with `event.key` "Escape", `event.code` "CapsLock" and Ctrl held is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

#### Scenario: Meta held suppresses all callbacks
- **WHEN** a keydown with `event.code` "KeyL", `event.key` "д" and Meta held is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

#### Scenario: Meta with KeyA suppresses all callbacks
- **WHEN** a keydown with `event.code` "KeyA", `event.key` "ф" and Meta held is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

#### Scenario: Meta with Escape suppresses all callbacks
- **WHEN** a keydown with `event.key` "Escape", `event.code` "CapsLock" and Meta held is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

#### Scenario: Alt held suppresses all callbacks, Escape too
- **WHEN** a keydown with `event.key` "Escape", `event.code` "CapsLock" and Alt held is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

#### Scenario: Alt with KeyA suppresses all callbacks
- **WHEN** a keydown with `event.code` "KeyA", `event.key` "ф" and Alt held is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

#### Scenario: Alt with KeyL suppresses all callbacks
- **WHEN** a keydown with `event.code` "KeyL", `event.key` "д" and Alt held is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

#### Scenario: Shift+KeyA with a non-Latin key still reaches the position callback
- **WHEN** a keydown with `event.code` "KeyA", `event.key` "Ф" and Shift held is dispatched to the window while the feature is mounted
- **THEN** the position callback is invoked exactly once and the sound and escape callbacks are not invoked

#### Scenario: Shift+KeyL with a non-Latin key still reaches the sound callback
- **WHEN** a keydown with `event.code` "KeyL", `event.key` "Д" and Shift held is dispatched to the window while the feature is mounted
- **THEN** the sound callback is invoked exactly once and the position and escape callbacks are not invoked

#### Scenario: Shift+Escape still reaches the escape callback
- **WHEN** a keydown with `event.key` "Escape", `event.code` "CapsLock" and Shift held is dispatched to the window while the feature is mounted
- **THEN** the escape callback is invoked exactly once and the position and sound callbacks are not invoked

### Requirement: auto-repeat keydown events are ignored
A keydown with `event.repeat` true SHALL invoke no callback and SHALL
not modify the event. This deliberately differs from the reference app,
which handles repeated presses.

#### Scenario: a repeated KeyA invokes no callback
- **WHEN** a cancelable keydown with `event.code` "KeyA", `event.key` "ф" and `event.repeat` true is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked and the event reports no default prevented

#### Scenario: a repeated KeyL invokes no callback
- **WHEN** a keydown with `event.code` "KeyL", `event.key` "д" and `event.repeat` true is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

#### Scenario: a repeated Escape invokes no callback
- **WHEN** a keydown with `event.key` "Escape", `event.code` "CapsLock" and `event.repeat` true is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked

### Requirement: unrelated codes invoke no callback and modify nothing
A keydown whose `event.code` is not "KeyA" or "KeyL" and whose
`event.key` is not "Escape" SHALL invoke no callback and SHALL not be
modified.

#### Scenario: code KeyB with a non-Latin key invokes no callback
- **WHEN** a cancelable keydown with `event.code` "KeyB" and `event.key` "и" is dispatched to the window while the feature is mounted
- **THEN** none of the position, sound and escape callbacks is invoked and the event reports no default prevented

### Requirement: the latest callbacks are used after the caller changes them
After the caller replaces a callback, the latest value SHALL be used on
the next keydown; callbacks supplied earlier SHALL not be invoked.

#### Scenario: replaced callbacks are used and the old ones are not
- **WHEN** the feature is mounted with one set of position, sound and escape callbacks, the caller then replaces all three, and keydowns with `event.code` "KeyA" (`event.key` "ф"), `event.code` "KeyL" (`event.key` "д") and `event.key` "Escape" (`event.code` "CapsLock") are dispatched in that order
- **THEN** the new position callback is invoked exactly once, the new sound callback exactly once and the new escape callback exactly once, and none of the earlier callbacks is invoked

#### Scenario: only the replaced position callback is used
- **WHEN** the feature is mounted with position, sound and escape callbacks, the caller then replaces only the position callback, and a keydown with `event.code` "KeyA" (`event.key` "ф") is dispatched
- **THEN** the new position callback is invoked exactly once, the earlier position callback is not invoked, and the sound and escape callbacks are not invoked

#### Scenario: only the replaced sound callback is used
- **WHEN** the feature is mounted with position, sound and escape callbacks, the caller then replaces only the sound callback, and a keydown with `event.code` "KeyL" (`event.key` "д") is dispatched
- **THEN** the new sound callback is invoked exactly once, the earlier sound callback is not invoked, and the position and escape callbacks are not invoked

#### Scenario: only the replaced escape callback is used
- **WHEN** the feature is mounted with position, sound and escape callbacks, the caller then replaces only the escape callback, and a keydown with `event.key` "Escape" (`event.code` "CapsLock") is dispatched
- **THEN** the new escape callback is invoked exactly once, the earlier escape callback is not invoked, and the position and sound callbacks are not invoked

### Requirement: keydown events invoke no callback after unmount
After the feature is unmounted, keydown events SHALL invoke no callback;
the single window listener is removed on unmount.

#### Scenario: a key press after unmount invokes no callback
- **WHEN** the feature is unmounted and a keydown with `event.code` "KeyA" and `event.key` "ф" is then dispatched to the window
- **THEN** none of the position, sound and escape callbacks is invoked

### Requirement: one physical press is handled exactly once under StrictMode
One physical key press SHALL be handled exactly once, including when the
feature is mounted under React StrictMode, which runs the mount effect
twice.

#### Scenario: one press under StrictMode invokes the callback once
- **WHEN** the feature is mounted under React StrictMode and one keydown with `event.code` "KeyA" and `event.key` "ф" is dispatched
- **THEN** the position callback is invoked exactly once and the sound and escape callbacks are not invoked

### Requirement: the received event is not modified
The received keydown event SHALL not be modified: `preventDefault` is
not called on it, so a cancelable event reports no default prevented.

#### Scenario: a cancelable KeyA reports no default prevented
- **WHEN** a cancelable keydown with `event.code` "KeyA" and `event.key` "ф" is dispatched to the window while the feature is mounted
- **THEN** the position callback is invoked exactly once, the sound and escape callbacks are not invoked, and the event reports no default prevented

#### Scenario: a cancelable KeyL reports no default prevented
- **WHEN** a cancelable keydown with `event.code` "KeyL" and `event.key` "д" is dispatched to the window while the feature is mounted
- **THEN** the sound callback is invoked exactly once, the position and escape callbacks are not invoked, and the event reports no default prevented

#### Scenario: a cancelable remapped Escape reports no default prevented
- **WHEN** a cancelable keydown with `event.key` "Escape" and `event.code` "CapsLock" is dispatched to the window while the feature is mounted
- **THEN** the escape callback is invoked exactly once, the position and sound callbacks are not invoked, and the event reports no default prevented
