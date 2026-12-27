# settings-parsing Specification

## Purpose

Pure domain parsing of stored settings and best-cleared-N raw strings into
typed GameSettings and NLevel results with per-field defaults and no
throwing.

## Requirements

### Requirement: parseSettings returns fresh defaults for missing, invalid JSON or non-object input
The system SHALL, when `raw` is null, is not valid JSON, or parses to a
non-object value, return a fresh GameSettings object equal to the default
settings.

#### Scenario: null input returns the full default object
- **WHEN** `raw` is null
- **THEN** the result is `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

#### Scenario: invalid JSON returns the full default object
- **WHEN** `raw` is `"not json"`
- **THEN** the result is `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

#### Scenario: JSON null returns the full default object
- **WHEN** `raw` is the string `"null"`
- **THEN** the result is `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

#### Scenario: JSON array returns the full default object
- **WHEN** `raw` is the string `"[]"`
- **THEN** the result is `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

#### Scenario: JSON number returns the full default object
- **WHEN** `raw` is the string `"42"`
- **THEN** the result is `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

#### Scenario: JSON string returns the full default object
- **WHEN** `raw` is the string `'"abc"'`
- **THEN** the result is `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

### Requirement: parseSettings never throws and never returns the DEFAULT_SETTINGS object itself
The system SHALL return a distinct fresh object for every call so that
mutating a result never mutates the module-level defaults and never
changes a later call's result.

#### Scenario: result is not the DEFAULT_SETTINGS object
- **WHEN** `parseSettings` is called with null
- **THEN** the returned object is not the `DEFAULT_SETTINGS` object itself

#### Scenario: mutating a result does not mutate the defaults
- **WHEN** `parseSettings(null)` returns an object and its `audioEnabled` is set to false
- **THEN** a later `parseSettings(null)` call still returns `audioEnabled: true`

#### Scenario: two calls return distinct objects
- **WHEN** `parseSettings(null)` is called twice
- **THEN** the two returned objects are not the same reference

#### Scenario: parsing "not json" twice returns non-default distinct objects
- **WHEN** `raw` is `"not json"` and `parseSettings` is called twice
- **THEN** neither result is the `DEFAULT_SETTINGS` object and the two results are not the same reference

#### Scenario: parsing "[]" twice returns non-default distinct objects
- **WHEN** `raw` is `"[]"` and `parseSettings` is called twice
- **THEN** neither result is the `DEFAULT_SETTINGS` object and the two results are not the same reference

#### Scenario: parsing "42" twice returns non-default distinct objects
- **WHEN** `raw` is `"42"` and `parseSettings` is called twice
- **THEN** neither result is the `DEFAULT_SETTINGS` object and the two results are not the same reference

#### Scenario: invalid JSON does not throw
- **WHEN** `raw` is `"not json"`
- **THEN** the call returns the default object and does not throw

### Requirement: each field is validated independently and an invalid field falls back to its default
The system SHALL, when `raw` parses to an object, apply each valid field
and keep the default for each invalid or missing field, leaving the other
fields unaffected. Unknown keys are dropped: the result has exactly the
five `GameSettings` keys.

#### Scenario: one invalid field among valid ones keeps its default
- **WHEN** `raw` is `{"audioEnabled":false,"visualHints":true,"letterSetSize":"9","voiceType":"male","sessionLength":40}`
- **THEN** the result is `{audioEnabled: false, visualHints: true, letterSetSize: 5, voiceType: "male", sessionLength: 40}`

#### Scenario: a missing field keeps its default
- **WHEN** `raw` is `{"audioEnabled":false}`
- **THEN** the result is `{audioEnabled: false, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

#### Scenario: all fields invalid keeps every default
- **WHEN** `raw` is `{"audioEnabled":"no","visualHints":"yes","letterSetSize":7,"voiceType":"robot","sessionLength":30}`
- **THEN** the result is `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

#### Scenario: unknown keys are dropped, leaving exactly the five GameSettings keys
- **WHEN** `raw` is `{"audioEnabled":false,"extra":1}`
- **THEN** the result has exactly the keys `audioEnabled`, `visualHints`, `letterSetSize`, `voiceType` and `sessionLength`, with `audioEnabled: false` and the other four at their defaults

### Requirement: audioEnabled and visualHints accept booleans only
The system SHALL keep the default for `audioEnabled` unless the parsed
value is a boolean, and keep the default for `visualHints` unless the
parsed value is a boolean.

#### Scenario: boolean false is applied
- **WHEN** `raw` is `{"audioEnabled":false}`
- **THEN** the result has `audioEnabled: false` and the other fields are defaults

#### Scenario: boolean true is applied
- **WHEN** `raw` is `{"visualHints":true}`
- **THEN** the result has `visualHints: true` and the other fields are defaults

#### Scenario: string boolean is ignored for audioEnabled
- **WHEN** `raw` is `{"audioEnabled":"false"}`
- **THEN** the result has `audioEnabled: true` (the default)

#### Scenario: string boolean is ignored for visualHints
- **WHEN** `raw` is `{"visualHints":"true"}`
- **THEN** the result has `visualHints: false` (the default)

#### Scenario: number is ignored for audioEnabled
- **WHEN** `raw` is `{"audioEnabled":1}`
- **THEN** the result has `audioEnabled: true` (the default)

#### Scenario: the number 0 is ignored for audioEnabled and yields the full default object
- **WHEN** `raw` is `{"audioEnabled":0}`
- **THEN** the result is `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

### Requirement: letterSetSize accepts only the numbers 5 or 9, and numbers as strings are invalid
The system SHALL set `letterSetSize` to 5 or 9 only when the parsed value
is that number, and keep its default 5 for any other value including the
strings `"5"` and `"9"`.

#### Scenario: 9 is applied
- **WHEN** `raw` is `{"letterSetSize":9}`
- **THEN** the result has `letterSetSize: 9` and the other fields are defaults

#### Scenario: 5 is applied
- **WHEN** `raw` is `{"letterSetSize":5}`
- **THEN** the result has `letterSetSize: 5` and the other fields are defaults

#### Scenario: the string "9" is ignored
- **WHEN** `raw` is `{"letterSetSize":"9"}`
- **THEN** the result has `letterSetSize: 5` (the default)

#### Scenario: the string "5" is ignored
- **WHEN** `raw` is `{"letterSetSize":"5"}`
- **THEN** the result has `letterSetSize: 5` (the default)

#### Scenario: an out-of-range number is ignored
- **WHEN** `raw` is `{"letterSetSize":7}`
- **THEN** the result has `letterSetSize: 5` (the default)

### Requirement: voiceType accepts only "female" or "male"
The system SHALL set `voiceType` to `"female"` or `"male"` only when the
parsed value is exactly that string, and keep its default `"female"` for
any other value.

#### Scenario: "male" is applied
- **WHEN** `raw` is `{"voiceType":"male"}`
- **THEN** the result has `voiceType: "male"` and the other fields are defaults

#### Scenario: "female" is applied
- **WHEN** `raw` is `{"voiceType":"female"}`
- **THEN** the result has `voiceType: "female"` and the other fields are defaults

#### Scenario: different case is ignored
- **WHEN** `raw` is `{"voiceType":"Female"}`
- **THEN** the result has `voiceType: "female"` (the default)

#### Scenario: capitalized "Male" is ignored and yields the full default object
- **WHEN** `raw` is `{"voiceType":"Male"}`
- **THEN** the result is `{audioEnabled: true, visualHints: false, letterSetSize: 5, voiceType: "female", sessionLength: 20}`

#### Scenario: unknown string is ignored
- **WHEN** `raw` is `{"voiceType":"robot"}`
- **THEN** the result has `voiceType: "female"` (the default)

### Requirement: sessionLength accepts only 20, 40 or 60, and numbers as strings are invalid
The system SHALL set `sessionLength` to 20, 40 or 60 only when the parsed
value is that number, and keep its default 20 for any other value
including the string `"20"`.

#### Scenario: 40 is applied
- **WHEN** `raw` is `{"sessionLength":40}`
- **THEN** the result has `sessionLength: 40` and the other fields are defaults

#### Scenario: 60 is applied
- **WHEN** `raw` is `{"sessionLength":60}`
- **THEN** the result has `sessionLength: 60` and the other fields are defaults

#### Scenario: the string "60" is ignored
- **WHEN** `raw` is `{"sessionLength":"60"}`
- **THEN** the result has `sessionLength: 20` (the default)

#### Scenario: an out-of-range number is ignored
- **WHEN** `raw` is `{"sessionLength":30}`
- **THEN** the result has `sessionLength: 20` (the default)

### Requirement: parseBestClearedN accepts exactly "1" to "4", otherwise 1
The system SHALL return the NLevel 1, 2, 3 or 4 when `raw` is exactly the
string `"1"`, `"2"`, `"3"` or `"4"`, and return 1 for any other value.

#### Scenario: "1" returns 1
- **WHEN** `raw` is `"1"`
- **THEN** the result is 1

#### Scenario: "2" returns 2
- **WHEN** `raw` is `"2"`
- **THEN** the result is 2

#### Scenario: "3" returns 3
- **WHEN** `raw` is `"3"`
- **THEN** the result is 3

#### Scenario: "4" returns 4
- **WHEN** `raw` is `"4"`
- **THEN** the result is 4

#### Scenario: "2abc" returns 1
- **WHEN** `raw` is `"2abc"`
- **THEN** the result is 1

#### Scenario: "0" returns 1
- **WHEN** `raw` is `"0"`
- **THEN** the result is 1

#### Scenario: "5" returns 1
- **WHEN** `raw` is `"5"`
- **THEN** the result is 1

#### Scenario: empty string returns 1
- **WHEN** `raw` is `""`
- **THEN** the result is 1

#### Scenario: null returns 1
- **WHEN** `raw` is null
- **THEN** the result is 1

#### Scenario: a number string with padding returns 1
- **WHEN** `raw` is `" 2 "`
- **THEN** the result is 1
