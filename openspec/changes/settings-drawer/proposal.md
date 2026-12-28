# Proposal

## Why

The game shell has no surface for changing settings: audio cues, visual
hints, the letter set, the spoken voice and the session length. A
presentational settings drawer owns that layout: the open state, every
setting value and the footer note come from props, each control reports
only its own callback, and the drawer renders nothing while closed. The
reference app keeps these controls as a dedicated presentational drawer.

## What Changes

- Add a presentational settings drawer: a modal dialog named "Settings"
  with a heading, a "Close settings" button, two switches ("Audio cues"
  and "Visual hints"), three button groups (letter set 5 and 9, voice
  Female and Male, session length 20, 40 and 60) and a footer note.
- The drawer renders nothing while closed. The backdrop and the close
  button call the close report; a click inside the dialog does not.
- Each switch's `aria-checked` follows its setting and carries its
  reference description as the accessible description. Each group
  option's `aria-pressed` follows the matching setting, and a click
  reports only its own callback with the chosen value, also for the
  already selected option.
- The close icon is `aria-hidden` (the reference renders it that way;
  the installed lucide-react version does not add it by default, so the
  drawer sets it explicitly).

### Out of scope

- Escape key handling.
- Focus management and focus trapping.
- App wiring of the drawer into the game shell.
- Persistence: reading or writing settings.

## Capabilities

### New Capabilities

- `settings-drawer`: rendering the settings drawer — open/closed
  rendering, the settings dialog with heading, close button, two
  switches, three button groups and footer note, backdrop and close
  closing, per-control click reporting, and fully controlled settings
  values, all driven by props.

### Modified Capabilities

- (none)

## Impact

- New files: `src/components/SettingsDrawer.tsx` and the colocated
  `src/components/SettingsDrawer.test.tsx` (jsdom, Testing Library, per
  ARCHITECTURE.md).
- No new dependencies; no existing module changes beyond the new
  component and its test.
- ARCHITECTURE.md dependency table and the components boundary rule are
  unchanged (the drawer imports only types from domain and the session
  length options from domain/constants).
