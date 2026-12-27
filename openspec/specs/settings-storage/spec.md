# settings-storage Specification

## Purpose

Load and persist the game settings and the best cleared N in the browser's
settings storage, reading the stored value only when the app is opened and
writing the current value on open and whenever it changes, with all parsing
delegated to the domain and no failure when storage is unavailable.

## Requirements

### Requirement: settings are loaded only when the app is opened
The system SHALL read the settings from storage only when the app is
opened. On that open it reads the string stored under the key
`"dualNBackSettings"` and parses it with the domain settings parser. A
missing key, invalid JSON, non-object JSON, or unavailable storage yields
the domain defaults. While the app stays open, later settings loads SHALL
NOT read storage again.

#### Scenario: a non-default stored settings object is returned as-is
- **WHEN** storage holds `"dualNBackSettings"` =
  `{"audioEnabled":false,"visualHints":true,"letterSetSize":9,"voiceType":"male","sessionLength":60}` and settings are loaded
- **THEN** the loaded settings are `{audioEnabled: false, visualHints: true, letterSetSize: 9, voiceType: "male", sessionLength: 60}`

#### Scenario: string numbers are not accepted and the full default object is returned
- **WHEN** storage holds `"dualNBackSettings"` = `{"letterSetSize":"9","sessionLength":"60"}` and settings are loaded
- **THEN** the loaded settings are `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

#### Scenario: invalid stored JSON yields the domain defaults
- **WHEN** storage holds `"dualNBackSettings"` = `"not json"` and settings are loaded
- **THEN** the loaded settings are `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

#### Scenario: missing key yields the domain defaults
- **WHEN** storage is empty and settings are loaded
- **THEN** the loaded settings are `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

#### Scenario: settings are read once; a later load does not read storage
- **WHEN** storage holds `"dualNBackSettings"` = `{"sessionLength":60}`, settings are loaded, then the app reopens
- **THEN** the first load returns `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 60}` and storage is read only on the open (a later load makes no storage read)

### Requirement: settings are written when the app opens and whenever they change
The system SHALL write the current settings under `"dualNBackSettings"` as
a JSON string when the app opens and whenever the settings change. The
written value is the full five-key object. A write failure SHALL NOT throw.

#### Scenario: the initial value is written on open
- **WHEN** storage is empty and settings are loaded (no change)
- **THEN** `"dualNBackSettings"` holds `{"audioEnabled":true,"visualHints":false,"letterSetSize":5,"voiceType":"female","sessionLength":20}`

#### Scenario: a change is written and survives a reopen
- **WHEN** settings are loaded, the settings are changed to `{audioEnabled: false, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 40}`, then the app is reopened
- **THEN** after reopen settings load `sessionLength: 40` and the stored `"dualNBackSettings"` equals the JSON of that five-key object

#### Scenario: storage write failure does not throw
- **WHEN** writing settings throws and settings are loaded and the settings are changed
- **THEN** no throw escapes

### Requirement: the best cleared N is read from storage on every load
The system SHALL read the best cleared N from storage on every load. It
reads the string stored under the key `"dualNBackBestN"` and parses it with
the domain best-N parser (exactly `"1"`..`"4"`, otherwise 1). A missing key,
invalid value, or unavailable storage yields 1.

#### Scenario: a stored "3" is read as 3
- **WHEN** storage holds `"dualNBackBestN"` = `"3"` and the best cleared N is loaded
- **THEN** the result is 3

#### Scenario: a stored "2abc" is read as 1
- **WHEN** storage holds `"dualNBackBestN"` = `"2abc"` and the best cleared N is loaded
- **THEN** the result is 1

#### Scenario: missing key reads as 1
- **WHEN** storage is empty and the best cleared N is loaded
- **THEN** the result is 1

### Requirement: a given best cleared N is saved when the app opens and whenever it changes
The system SHALL provide a way to save a best cleared N value. The value it
is given is written under `"dualNBackBestN"` as the plain string of the
value when the app opens and whenever the value changes. The saved value is
not compared with the stored value. A write failure SHALL NOT throw.

#### Scenario: empty storage, save 3 is stored as "3"
- **WHEN** storage is empty and the best cleared N saver is given the value 3
- **THEN** the stored `"dualNBackBestN"` is the string `"3"`

#### Scenario: stored "4", save 2 becomes "2"
- **WHEN** storage holds `"dualNBackBestN"` = `"4"` and the best cleared N saver is given the value 2
- **THEN** the stored `"dualNBackBestN"` is the string `"2"`

#### Scenario: the value changes from 2 to 4 and becomes "4"
- **WHEN** the best cleared N saver is first given 2 and then 4
- **THEN** the stored `"dualNBackBestN"` is the string `"4"`

#### Scenario: best-N storage write failure does not throw
- **WHEN** writing best N throws and the best cleared N saver is given a value
- **THEN** no throw escapes

### Requirement: unavailable storage yields defaults on read and is ignored on write
The system SHALL, when reading from storage throws, return the domain
defaults for settings (from a non-default pre-seeded value, the result is
still the defaults) and 1 for best N, and SHALL NOT throw. When writing to
storage throws, the system SHALL NOT throw.

#### Scenario: getItem throwing returns defaults after non-default values were stored
- **WHEN** storage held a non-default `"dualNBackSettings"` = `{"sessionLength":60}`, then reading settings throws, and settings are loaded
- **THEN** the loaded settings are `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

#### Scenario: getItem throwing reads best N as 1
- **WHEN** reading best N throws and the best cleared N is loaded
- **THEN** the result is 1
