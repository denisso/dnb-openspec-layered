# speech Specification

## Purpose

Announce the stimulus letter through the browser speech synthesis,
cancelling any current utterance before speaking and on closing, picking
a voice for the chosen voice type, and doing nothing when synthesis is
unavailable.

## Requirements

### Requirement: a letter is spoken after any current speech is stopped
When asked to speak a letter, the system SHALL stop any current speech
first, then speak the letter. The spoken utterance carries the letter as
its text, rate `1.05`, and pitch `0.78` for a male voice type and `1.18`
for a female voice type.

#### Scenario: a female voice list picks Kate with pitch 1.18
- **WHEN** the voices are `David` (en-US) then `Kate` (en-GB) and the voice type is female
- **THEN** the spoken utterance has text `K`, voice `Kate`, rate `1.05` and pitch `1.18`

#### Scenario: a male voice list picks David although a female name comes first
- **WHEN** the voices are `female Ann` (en-US) then `David` (en-US) and the voice type is male
- **THEN** the spoken utterance has voice `David`, rate `1.05` and pitch `0.78`

#### Scenario: speaking "K" produces text "K"
- **WHEN** the voices are `Kate` (en-GB) and the letter `K` is spoken
- **THEN** the spoken utterance has text `K`, rate `1.05` and pitch `1.18`

#### Scenario: two requests record stop, speak, stop, speak in that order
- **WHEN** a letter is spoken twice
- **THEN** the recorded calls are `stop`, `speak`, `stop`, `speak` in that order

#### Scenario: an empty voice list still speaks with rate and pitch
- **WHEN** the voice list is empty, the voice type is male and a letter is spoken
- **THEN** speak is recorded with rate `1.05` and pitch `0.78`

### Requirement: an explicit stop request stops speech once
The system SHALL provide a stop request that stops current speech once.

#### Scenario: an explicit stop stops speech once
- **WHEN** a stop is requested
- **THEN** the stop count is 1

### Requirement: the voice name lists
The system SHALL use these voice name lists, matched case-insensitively:
male — `male`, `david`, `mark`, `daniel`, `alex`, `george`, `arthur`,
`fred`, `james`; female — `female`, `samantha`, `victoria`, `karen`,
`moira`, `tessa`, `fiona`, `kate`, `susan`, `zira`. A name is split into
runs of letters (on non-letters), so `(Male)` and `Female-1` match. A
voice name matches a type when any letter-run equals a list word.

#### Scenario: a parenthesized name matches as a letter run
- **WHEN** the voices are `John` (en-US) then `Google (Male)` (en-US) and the voice type is male
- **THEN** the spoken utterance has voice `Google (Male)`, rate `1.05` and pitch `0.78`

#### Scenario: Alexandra does not match the Alex list word
- **WHEN** the voices are `Alexandra` then `Alex` (all en-US) and the voice type is male
- **THEN** the spoken utterance has voice `Alex`, rate `1.05` and pitch `0.78`

### Requirement: voices are chosen from English candidates first
Candidates SHALL be only voices whose `lang` starts with `"en"` (any
case); only when no such voice exists are all voices candidates. The
first candidate, in the order the voices are listed, that matches a list
word is picked. Otherwise the first English voice is used. Otherwise no
voice is set and the system default voice is kept, as in the reference.

#### Scenario: a matching non-English voice is skipped
- **WHEN** the voices are `Daniel` (fr-FR) then `John` (en-US) and the voice type is male
- **THEN** the spoken utterance has voice `John`, rate `1.05` and pitch `0.78`

#### Scenario: a non-English voice before an English one is never picked
- **WHEN** the voices are `Anna` (de-DE) then `John` (en-US) and the voice type is female
- **THEN** the spoken utterance has voice `John`, rate `1.05` and pitch `1.18`

#### Scenario: an upper-case English lang is still English
- **WHEN** the voices are `Anna` (de-DE) then `John` (lang `EN-US`) and the voice type is female
- **THEN** the spoken utterance has voice `John`, rate `1.05` and pitch `1.18`

#### Scenario: the first matching voice in list order wins
- **WHEN** the voices are `John` then `Mark` then `David` (all en-US) and the voice type is male
- **THEN** the spoken utterance has voice `Mark`, rate `1.05` and pitch `0.78`

#### Scenario: no match and no English voice sets no voice
- **WHEN** the voices are `Anna` (de-DE) then `Hans` (de-DE) and the voice type is male
- **THEN** the spoken utterance has rate `1.05`, pitch `0.78` and no voice set

### Requirement: speech stops when the feature is closed
The system SHALL stop current speech when the feature is unloaded.

#### Scenario: unload raises the stop count by exactly one
- **WHEN** speech has been started and the feature is then unloaded
- **THEN** the stop count is exactly one more than before the unload

### Requirement: unavailable synthesis does nothing and never throws
The system SHALL, when speech synthesis or the utterance constructor is
missing, or when any speech call throws, do nothing and let no throw
escape.

#### Scenario: a missing utterance constructor calls neither stop nor speak
- **WHEN** the utterance constructor is missing, synthesis is present, and speaking is requested
- **THEN** neither stop nor speak is recorded and no throw escapes

#### Scenario: a missing speech synthesis does not throw
- **WHEN** speech synthesis is unavailable and speaking is requested
- **THEN** no throw escapes and nothing is spoken

#### Scenario: a throwing speak call does not throw
- **WHEN** speaking would throw and speaking is requested
- **THEN** no throw escapes

#### Scenario: a throwing stop call does not throw
- **WHEN** stopping throws and a stop is requested
- **THEN** no throw escapes

### Requirement: the returned actions keep their identity and use the latest voice type
The system SHALL return two actions whose identity is stable across
reloads, and speaking SHALL use the latest voice type.

#### Scenario: the actions are stable across reloads
- **WHEN** the feature is loaded and reloaded with a changed voice type
- **THEN** both returned actions keep the same identity

#### Scenario: a reloaded voice type is used for the next speak
- **WHEN** the feature is loaded with voice type female (voices `Kate`, `David`), reloaded with male, and a letter is spoken
- **THEN** the utterance has voice `David`, rate `1.05` and pitch `0.78`
