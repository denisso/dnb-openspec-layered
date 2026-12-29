# Design

## Context

`src/App.tsx` is a three-line stub and `index.html` is the Vite
placeholder. The pieces already exist: the pure reducer and loop hook
(`src/domain/gameReducer.ts`, `src/hooks/useGameLoop.ts`), the storage
hooks (`src/hooks/useSettings.ts`, `src/hooks/useSaveBestClearedN.ts`
with `readStoredBestClearedN`), the keyboard hook (`useKeyboard`) and
the speech hook (`useSpeech`), and the presentational components
(`Header`, `StimulusGrid`, `ActionBar`, `ProgressPanel`,
`SettingsDrawer`). The reference `src/App.tsx` (denisso/dual-and-back-
stitch) composes these and owns the trial counter, the block session
length, the action-bar audio flag, the progress-panel open state and
the keyboard routing. This change fills in the composition only. See
`proposal.md` for motivation and `specs/game-shell/spec.md` for the
behavior contract.

## Goals / Non-Goals

**Goals:**

- Compose the existing hooks and components in `src/App.tsx` (the
  composition layer per ARCHITECTURE.md). App holds only UI state
  (settings-drawer open, progress-panel open) and derives every
  displayed value from the loop state and the settings on each render.
  No game rules, no trial timing, no storage arithmetic: those live in
  the domain and hooks.
- Wire every derived value: header trial number (trial index + 1 while
  running/complete, else 0), header session length (the block's started
  length while running/complete, else the setting), action-bar audio
  (the block's flag while running, else the setting), grid active cell
  and feedback cell, panel stats/audio from the finished block, panel
  level/session-length/interval from the current values, panel
  accuracies from the domain `accuracy` function.
- Open the progress panel on block completion and keep it open until
  closed or a new block starts; level/speed changes do not close it.
- Persist settings; read best cleared N from storage once on open and
  persist it.
- Route A, L and Escape (Escape closes the settings drawer first, then
  the progress panel).
- Replace `index.html` with the reference page shell verbatim: title
  "Dual N-Back", the description/OG/Twitter metas, the font preconnects
  and Google Fonts link, and the body classes around `#root`.

**Non-Goals:**

- New domain, hook or component modules; changes to `src/domain/`,
  `src/hooks/`, `src/components/`, `src/main.tsx`, `src/index.css`.
- Game rules, trial timing, sequence generation, scoring arithmetic,
  speech rules, storage parsing (already covered by `game-loop`,
  `game-reducer`, `scoring`, `speech`, `settings-storage`).
- Focus trapping in the drawer/panel (presentational concerns).

## Decisions

- **Layers.** `src/App.tsx` is the composition root: it imports from
  `src/hooks/` (`useGameLoop`, `useSettings`, `useSaveBestClearedN`,
  `readStoredBestClearedN`, `useKeyboard`), from `src/components/`
  (the five presentational components) and from `src/domain/scoring`
  (`accuracy`). App is allowed to import domain functions; the
  components are not (they take only types and `domain/constants`
  values). No new module is added to any layer.
- **Block state from the reducer, not local state.** The phase, trial
  index, sequence, audio flag, stats, pressed flags, feedback,
  stimulus visibility, level and best cleared N all come from the
  `useGameLoop` state. App adds only the two UI flags (drawer open,
  panel open) that are not block state.
- **Panel open state is independent `useState`, adjusted during render.**
  It is NOT derived as `phase === 'complete'`, because that would reopen
  the panel whenever the phase is still `complete` after the user closes
  it, and it would close the panel on a level/speed change if it were
  derived from those. Instead `progressPanelOpen` starts `false`, and a
  second `useState` holds the previously seen phase. On each render,
  when the seen phase differs from `state.phase`, the new phase is stored
  and, if it is `complete`, the panel is opened. The close control / Start
  set the panel false. React-hooks compliance: both `useState` calls are
  declared unconditionally at the top of the component (never inside a
  branch, callback or loop), and the render-time adjustment is idempotent
  (storing the same phase again is a no-op), so StrictMode
  double-invocation is harmless. No effect and no ref are used, so the
  `react-hooks/set-state-in-effect` rule is not triggered. A level/speed
  change does not change `state.phase`, so it cannot reopen or close the
  panel, and closing it while `phase` stays `complete` does not reopen it.
- **Block session length is derived, not stored.** While the phase is
  `running` or `complete` the header session length is the block's
  started length, found as `SESSION_LENGTH_OPTIONS.find(n => n ===
  state.sequence.length)` and falling back to `settings.sessionLength`;
  otherwise it is `settings.sessionLength`. This is a plain render
  derivation (a local `const`), not a hook, so it cannot violate the
  rules of hooks and it needs no effect or state. The `find` returns a
  `SessionLength | undefined`, and the fallback makes the result always
  a `SessionLength`, so no cast is needed. The sequence is generated
  from a `SessionLength` (20|40|60), so `state.sequence.length` is
  always one of 20|40|60 and the `find` always matches.
- **Three recorded deviations from the reference `App.tsx`:**
  1. Progress-panel audio state comes from the finished block
     (`state.audioEnabled`, captured at begin and held in the reducer
     state) instead of the reference's current `settings.audioEnabled`.
     The panel only opens on completion, so the block's audio flag is
     the value to show; a later settings change must not flip an open
     panel's sound card.
  2. Header session length comes from the block (`state.sequence.length`)
     while running/complete instead of the reference's always-current
     `settings.sessionLength`. After a 20-trial block completes,
     changing the session-length setting to 60 must leave the header at
     20.
  3. Action-bar audio follows the same block-while-running rule: while a
     block is running the sound toggle is enabled exactly when the
     block's audio flag is on, instead of the reference's always-current
     `settings.audioEnabled`. Outside a block the current audio setting
     is used.
- **Accuracies in App, not in the panel.** App imports
  `accuracy` from `src/domain/scoring` and computes `posAccuracy =
  accuracy(state.stats.pos)` and `sndAccuracy = accuracy(state.stats.snd)`.
  The panel receives them as props and does no arithmetic (components
  import only types/constants from domain). The panel already shows
  "Muted" and "Silent mode" when the block's audio was off, so a 0
  accuracy would be unobservable; the sound accuracy is therefore passed
  without a condition.
- **Settings and best N.** `useSettings()` lazily reads storage once on
  mount and persists every change (its own effect). Best cleared N is
  read once via `readStoredBestClearedN()` in App's lazy `useState`
  initializer and passed to `useGameLoop` as `initialBestClearedN`; the
  reducer updates `state.bestClearedN` on a clear, and
  `useSaveBestClearedN(state.bestClearedN)` persists it. Reading in the
  lazy initializer (not a top-level call site effect) means storage is
  read once per mount; the initializer is pure and idempotent, so
  StrictMode double-invocation is harmless.
- **Start/Stop/Next-block and keyboard are thin wrappers.** Start when
  not running closes the drawer and panel then calls the loop's
  `start`; Stop calls the loop's `stop`. "Next block" reuses the Start
  path. `useKeyboard` receives `pressPos`/`pressSnd` (reducer-guarded)
  and an Escape callback that closes the drawer first, then the panel.
- **index.html is content, not behavior.** It is replaced verbatim with
  the reference shell (title, metas, fonts, body classes, `#root`).
  `src/main.tsx` and `src/index.css` are unchanged.
- **The page content is wrapped in the reference root div, not a fragment.**
  App renders a single root `<div>` whose class list is exactly
  `min-h-screen flex flex-col justify-between px-4 py-6 md:px-8 md:py-6 max-w-5xl mx-auto relative overflow-x-hidden`
  and the header, stimulus grid and action bar are children of that div, so
  the shell is centred in a limited-width column on every viewport.
- **Test harness (recorded for `tasks.md`).** The integration suite
  renders `<App />` with the real hooks and components in jsdom, uses
  `vi.useFakeTimers()`, stubs `window.localStorage` (cleared), stubs
  `Math.random` with a controlled series and stubs `window.speechSynthesis`
  / `SpeechSynthesisUtterance`. A helper builds the random series from
  explicit positions and letters (draw order: position, letter, and from
  index `nLevel` two match draws; the helper always returns 0.99 for
  match draws), so hits, misses and false alarms all occur. Storage
  starts from non-default stored settings where the scenario allows.
  One test per scenario, named like the spec scenario; timers are
  advanced inside `act`.

## Risks / Trade-offs

- [Risk] Deriving the panel-open flag from `state.phase` would reopen
  it after a close. → Mitigation: independent `useState` opened only by
  the render-time phase adjustment; close/start set it false directly.
- [Risk] Deriving the header session length from `settings.sessionLength`
  while a block is running/complete would show a changed setting mid/after
  a block. → Mitigation: derive from `state.sequence.length` (matched
  against `SESSION_LENGTH_OPTIONS`) while running/complete.
- [Risk] A render-time state adjustment that runs on every render could
  loop. → Mitigation: the adjustment stores the new phase only when it
  differs from the seen phase, and storing the same phase is a no-op, so
  the adjustment is idempotent and cannot re-open the panel.
- [Risk] `state.sequence.length` might not be a valid session length. →
  Mitigation: `SESSION_LENGTH_OPTIONS.find(n => n === state.sequence.length)`
  falls back to `settings.sessionLength`, and the integration test asserts
  the header shows 20/20 and 40/40 for the block lengths, so a wrong
  length fails the test.
- [Risk] Reading best cleared N or settings in an effect (after first
  paint) would flash a default. → Mitigation: both are lazy `useState`
  initializers, read before first paint.
- [Risk] Stubbing `Math.random` globally could leak between tests. →
  Mitigation: restore it in `afterEach`/`cleanup`; each test seeds its
  own controlled series.

## Migration Plan

None: `src/App.tsx` is a stub with no callers and `index.html` is the
placeholder shell; the change is additive wiring plus a page-shell
content replacement. No rollback beyond reverting the two files.

## Open Questions

None.
