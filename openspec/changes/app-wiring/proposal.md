# Proposal

## Why

The layered game has the pure reducer, the loop hook, the storage hooks,
the keyboard hook, the speech hook and every presentational component
(header, stimulus grid, action bar, progress panel, settings drawer),
but `src/App.tsx` is still a three-line stub and `index.html` still has
the Vite placeholder title and no body styling. Nothing composes the
hooks and components into the running game shell, and the page document
has no title, description, fonts or body classes. Without the shell the
components cannot be driven together, so no end-to-end behavior
(trial counter, block session length, action-bar audio, progress panel
open state, settings persistence, keyboard routing) exists yet.

## What Changes

- `src/App.tsx` composes the existing hooks (`useGameLoop`, `useSettings`,
  `useSaveBestClearedN`, `useKeyboard`) and the existing components
  (`Header`, `StimulusGrid`, `ActionBar`, `ProgressPanel`,
  `SettingsDrawer`). It holds only UI state (settings drawer open,
  progress panel open) and derives every displayed value from the loop
  state and the settings. No game rules, no timing, no storage logic:
  those live in the domain and hooks.
- The page shell (`index.html`) gets the reference document title
  "Dual N-Back", the description and Open Graph / Twitter metas, the
  font preconnects and Google Fonts link (IBM Plex Mono, Inter, Plus
  Jakarta Sans), and the body classes `bg-surface text-on-surface
  font-body antialiased selection:bg-surface-variant
  selection:text-on-surface` around the `#root` div.
- Derived values, all recomputed on render (no extra state):
  - header trial number: trial index + 1 while a block is running or
    complete, otherwise 0;
  - header session length: the block's length (the started sequence
    length) while running or complete, otherwise the current
    session-length setting;
  - action-bar audio: the block's audio flag while running, otherwise
    the current audio setting;
  - stimulus grid active cell: the current trial's position while the
    stimulus is visible, else null; position feedback is drawn on the
    current trial's cell;
  - progress panel accuracies: position accuracy and sound accuracy
    (the round of hits over total times 100);
  - progress panel stats and audio state come from the finished block;
    level, session length and interval follow the current values.
- The progress panel opens when a block completes and stays open until
  it is closed or a new block starts; changing the level or speed does
  not close it.
- Settings changes are persisted; the best cleared N is read from
  storage once on open and persisted when it changes.
- Keyboard: A routes to position press, L to sound press, Escape closes
  the settings drawer first and then the progress panel.

## Out of scope

- New domain, hook or component modules; changes to `src/domain/`,
  `src/hooks/`, `src/components/`, `src/main.tsx`, `src/index.css`.
- Game rules, trial timing, sequence generation, scoring arithmetic,
  speech rules, storage parsing (already covered by `game-loop`,
  `game-reducer`, `scoring`, `speech`, `settings-storage`).
- Focus trapping in the drawer/panel (presentational concerns).

## Capabilities

### New Capabilities

- `game-shell`: compose the existing hooks and components into the
  running Dual N-Back game shell: drive the header, grid, action bar,
  progress panel and settings drawer from the loop state and settings,
  persist settings and best cleared N, route the keyboard, and give the
  page its document title, description, fonts and body classes.

### Modified Capabilities

- (none)

## Impact

- `src/App.tsx` is rewritten from the stub; `src/App.test.tsx` is added
  (integration test: real hooks and components, vitest fake timers, a
  stubbed `Math.random` and speech synthesis, cleared storage).
- `src/indexHtml.test.ts` is added (jsdom page-shell test: imports
  `../index.html?raw`, parses with `DOMParser`, asserts the title, the
  description/OG/Twitter metas, the font preconnects, the Google Fonts
  link and the body classes).
- `index.html` is replaced with the reference page shell content (the
  existing favicon link is kept).
- No changes to `src/domain/`, `src/hooks/`, `src/components/`,
  `src/main.tsx`, `src/index.css`; no new dependencies.
- Three intentional deviations from the reference `App.tsx`
  (denisso/dual-and-back-stitch) are recorded in `design.md`: the
  progress panel's audio state, the header's session length and the
  action-bar audio while running come from the finished/running block
  rather than the current settings.
