# domain-model Specification

## Purpose

Define the core value types, value-set constants and default settings that
every game layer (domain, hooks, components) agrees on, taken from the
reference app.

## Requirements

### Requirement: N-back levels are exactly 1, 2, 3 and 4
The game SHALL support exactly four N-back levels and no others. Valid
level values are 1, 2, 3 and 4.

#### Scenario: Level set enumeration
- **WHEN** the supported level set is read
- **THEN** it is exactly 1, 2, 3 and 4 in ascending order

### Requirement: Trial intervals are exactly 2500, 2000 and 1500 ms
The game SHALL offer exactly three trial intervals: 2500, 2000 and
1500 milliseconds.

#### Scenario: Interval set enumeration
- **WHEN** the trial-interval set is read
- **THEN** it is exactly 2500, 2000 and 1500 in descending order

### Requirement: Session lengths are exactly 20, 40 and 60 trials
The game SHALL offer exactly three session lengths: 20, 40 and 60 trials.

#### Scenario: Session-length set enumeration
- **WHEN** the session-length set is read
- **THEN** it is exactly 20, 40 and 60 in ascending order

### Requirement: Letter sets hold fixed letters
The game SHALL use a 5-letter set of exactly A, B, C, G, K and a 9-letter
set of exactly A, B, C, G, K, L, M, R, T.

#### Scenario: Five-letter set content
- **WHEN** the 5-letter set is read
- **THEN** it is exactly A, B, C, G, K in this order

#### Scenario: Nine-letter set content
- **WHEN** the 9-letter set is read
- **THEN** it is exactly A, B, C, G, K, L, M, R, T in this order

### Requirement: Default settings are fixed values
The game SHALL default `audioEnabled` to true, `visualHints` to false,
`letterSetSize` to 5, `voiceType` to female and `sessionLength` to 20.

#### Scenario: Default settings values
- **WHEN** the default settings are read
- **THEN** `audioEnabled` is true, `visualHints` is false, `letterSetSize`
  is 5, `voiceType` is female and `sessionLength` is 20