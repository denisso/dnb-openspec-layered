# stimulus-grid Specification

## Purpose

Render a labeled 3 by 3 stimulus grid whose cells expose their state,
selection and optional hint markers, with a phase-dependent hint line under
the grid.

## Requirements

### Requirement: nine cells in index order inside a named grid
The feature SHALL render a grid container with an accessible name and
exactly nine cell children in index order 0 to 8, each exposing
`data-state` as "idle", "lit", "hit" or "miss".

#### Scenario: nothing active leaves all cells idle
- **WHEN** the feature is rendered with no active cell, no feedback and hints off
- **THEN** the grid container exposes the accessible name "3 by 3 stimulus grid" and all nine cells, in order 0 to 8, expose `data-state` "idle" and `aria-selected` false

#### Scenario: an active cell lights only itself
- **WHEN** the feature is rendered with the active cell 3, no feedback and hints off
- **THEN** cell 3 exposes `data-state` "lit" and `aria-selected` true, and cells 0, 1, 2, 4, 5, 6, 7 and 8 expose `data-state` "idle" and `aria-selected` false

### Requirement: the active cell is selected and feedback is never selected
The active cell SHALL expose `aria-selected` true and every other cell
false. The feedback cell SHALL show its kind ("hit" or "miss") and SHALL
never be selected, including when it is also the active cell; a different
active cell stays lit. Feedback of either kind always wins over the lit
state. The feedback cell index is supplied separately from the feedback
kind because the domain state carries only the kind.

#### Scenario: a hit feedback cell shows its kind and is not selected
- **WHEN** the feature is rendered with no active cell, feedback on cell 5 with kind "hit" and hints off
- **THEN** cell 5 exposes `data-state` "hit" and `aria-selected` false, and cells 0, 1, 2, 3, 4, 6, 7 and 8 expose `data-state` "idle" and `aria-selected` false

#### Scenario: a miss feedback cell shows its kind and is not selected
- **WHEN** the feature is rendered with no active cell, feedback on cell 7 with kind "miss" and hints off
- **THEN** cell 7 exposes `data-state` "miss" and `aria-selected` false, and cells 0, 1, 2, 3, 4, 5, 6 and 8 expose `data-state` "idle" and `aria-selected` false

#### Scenario: feedback on the active cell shows its kind and is not selected
- **WHEN** the feature is rendered with the active cell 5, feedback on cell 5 with kind "hit" and hints off
- **THEN** cell 5 exposes `data-state` "hit" and `aria-selected` false, and cells 0, 1, 2, 3, 4, 6, 7 and 8 expose `data-state` "idle" and `aria-selected` false

#### Scenario: miss feedback on the active cell shows its kind and is not selected
- **WHEN** the feature is rendered with the active cell 7, feedback on cell 7 with kind "miss" and hints off
- **THEN** cell 7 exposes `data-state` "miss" and `aria-selected` false, and cells 0, 1, 2, 3, 4, 5, 6 and 8 expose `data-state` "idle" and `aria-selected` false

#### Scenario: feedback and an active cell on different cells
- **WHEN** the feature is rendered with the active cell 3, feedback on cell 5 with kind "miss" and hints off
- **THEN** cell 3 exposes `data-state` "lit" and `aria-selected` true, cell 5 exposes `data-state` "miss" and `aria-selected` false, and cells 0, 1, 2, 4, 6, 7 and 8 expose `data-state` "idle" and `aria-selected` false

#### Scenario: an active cell is selected and the others are not
- **WHEN** the feature is rendered with the active cell 6, no feedback and hints off
- **THEN** cell 6 exposes `data-state` "lit" and `aria-selected` true, and cells 0, 1, 2, 3, 4, 5, 7 and 8 expose `data-state` "idle" and `aria-selected` false

### Requirement: the hint marker is present only on a lit cell when hints are on
The hint marker SHALL be present only on a cell whose state is "lit" and
only when hints are on, so a feedback cell never has it, even when it is
the active cell, while a lit cell elsewhere keeps it. "No hint marker"
SHALL mean the attribute is absent on the cell.

#### Scenario: hints on with feedback on the active cell marks no cell
- **WHEN** the feature is rendered with the active cell 3, feedback on cell 3 with kind "miss" and hints on
- **THEN** cell 3 exposes `data-state` "miss" and `aria-selected` false and no `data-hint` attribute, cells 0, 1, 2, 4, 5, 6, 7 and 8 expose `data-state` "idle" and `aria-selected` false, and cells 0 to 8 expose no `data-hint` attribute

#### Scenario: hints on with feedback and active on different cells marks only the lit cell
- **WHEN** the feature is rendered with the active cell 6, feedback on cell 2 with kind "miss" and hints on
- **THEN** cell 6 exposes `data-state` "lit", `aria-selected` true and a `data-hint` attribute, cells 0, 1, 3, 4, 5, 7 and 8 expose `data-state` "idle", `aria-selected` false and no `data-hint` attribute, and cell 2 exposes `data-state` "miss", `aria-selected` false and no `data-hint` attribute

#### Scenario: hints on marks only the lit cell
- **WHEN** the feature is rendered with the active cell 3, no feedback and hints on
- **THEN** cell 3 exposes `data-state` "lit", `aria-selected` true and a `data-hint` marker, and cells 0, 1, 2, 4, 5, 6, 7 and 8 expose `data-state` "idle", `aria-selected` false and no `data-hint` marker

#### Scenario: hints off marks no cell
- **WHEN** the feature is rendered with the active cell 3, no feedback and hints off
- **THEN** cell 3 exposes `data-state` "lit" and `aria-selected` true, cells 0, 1, 2, 4, 5, 6, 7 and 8 expose `data-state` "idle" and `aria-selected` false, and cells 0 to 8 expose no `data-hint` attribute

#### Scenario: hints on with no active cell marks no cell
- **WHEN** the feature is rendered with no active cell, no feedback and hints on
- **THEN** cells 0 to 8 expose `data-state` "idle", `aria-selected` false and no `data-hint` attribute

### Requirement: the hint line shows one exact text per phase and n-level
The feature SHALL show a hint line under the grid whose text depends on
the phase and n-level and SHALL match the expected text exactly, not as a
substring.

#### Scenario: the idle phase with n-level 3 shows the start hint
- **WHEN** the feature is rendered in phase "idle" with n-level 3, no active cell and hints off
- **THEN** the hint line reads "Press Start to begin a 3-back block. Match Position (A) or Sound (L).", cells 0 to 8 expose `data-state` "idle" and `aria-selected` false and no grid cell exposes a `data-hint` attribute

#### Scenario: the idle phase with n-level 4 shows the start hint
- **WHEN** the feature is rendered in phase "idle" with n-level 4, no active cell and hints off
- **THEN** the hint line reads "Press Start to begin a 4-back block. Match Position (A) or Sound (L).", cells 0 to 8 expose `data-state` "idle" and `aria-selected` false and no grid cell exposes a `data-hint` attribute

#### Scenario: the running phase shows the matching hint with n-level 4
- **WHEN** the feature is rendered in phase "running" with n-level 4, active cell 3 and hints off
- **THEN** the hint line reads "Matching 4 steps back. Stay focused on the grid.", cell 3 exposes `data-state` "lit" and `aria-selected` true, and cells 0, 1, 2, 4, 5, 6, 7 and 8 expose `data-state` "idle" and `aria-selected` false

#### Scenario: the running phase shows the matching hint with n-level 3
- **WHEN** the feature is rendered in phase "running" with n-level 3, active cell 3 and hints off
- **THEN** the hint line reads "Matching 3 steps back. Stay focused on the grid.", cell 3 exposes `data-state` "lit" and `aria-selected` true, and cells 0, 1, 2, 4, 5, 6, 7 and 8 expose `data-state` "idle" and `aria-selected` false

#### Scenario: the stopped phase shows the stopped hint with n-level 3
- **WHEN** the feature is rendered in phase "stopped" with n-level 3, no active cell and hints off
- **THEN** the hint line reads "Block stopped. Press Start to begin a 3-back block.", cells 0 to 8 expose `data-state` "idle" and `aria-selected` false and no grid cell exposes a `data-hint` attribute

#### Scenario: the stopped phase shows the stopped hint with n-level 4
- **WHEN** the feature is rendered in phase "stopped" with n-level 4, no active cell and hints off
- **THEN** the hint line reads "Block stopped. Press Start to begin a 4-back block.", cells 0 to 8 expose `data-state` "idle" and `aria-selected` false and no grid cell exposes a `data-hint` attribute

#### Scenario: the complete phase shows the complete hint
- **WHEN** the feature is rendered in phase "complete" with n-level 4, no active cell and hints off
- **THEN** the hint line reads "Block complete. Review your channel scores below.", cells 0 to 8 expose `data-state` "idle" and `aria-selected` false and no grid cell exposes a `data-hint` attribute
