# Design

## Context

The reference `src/App.tsx` (`startBlock`, `stopBlock`, `runTrial`,
`evaluateTrial`) owns the block schedule: on start it generates the
sequence and opens the reducer block; each trial decides the stimulus
show/hide, evaluation and advancement by milliseconds derived from the
interval; the last trial completes the block; stop and unmount clear
timers and cancel speech. That code is tangled with UI refs and
components. The layered project already has the pure reducer
(`src/domain/gameReducer.ts`), the domain sequence generator
(`src/domain/sequence.ts`, rng passed in) and the speech capability in
hooks. This change adds a loop module over them. See proposal.md for
motivation and specs for the behavior contract.

## Goals / Non-Goals

**Goals:**
- A loop module that runs one timed block over the reducer: initial
  best-cleared-N in the lazy reducer initializer, interval (1500/2000/2500,
  default 2000) kept outside state, begin generates the sequence with the
  injected rng and opens the block with the current audio flag, the trial
  schedule (hide at `round(interval * 0.45)`, evaluate at
  `interval - 240`, clear feedback +220, next trial +240), completion after the
  last trial with no timer left, stop dispatches the stop action, cancels
  speech and resets the running ref; unmount clears timers and cancels
  speech (no stop action, no second cancel), restart after stop with full
  timing and no stale timers, voice changes apply from the next trial,
  audio/session/letter-set changes ignored while running, stable action
  identity and latest-value reads, StrictMode tolerance.
- No game rules in the loop: it only dispatches (level change, presses,
  start/stop). The only guard is its own side effect: a begin while running
  is a no-op (no rng draws, no speech cancel).

**Non-Goals:**
- Keyboard, UI, panels, `App.tsx` wiring, reading or writing storage,
  speech voice matching/rate/pitch rules (the existing speech capability
  owns them), sequence generation rules (domain).

## Decisions

- **Module and API.** `src/hooks/useGameLoop.ts` exports
  `useGameLoop({ settings, initialBestClearedN, rng = Math.random })`,
  returning `{ state, intervalMs, setIntervalMs, setNLevel, start, stop,
  pressPos, pressSnd }`. The interval lives in `useState` outside the
  reducer state; level/audio come from reducer state and the settings
  object. Reads of settings values happen at begin time (audio flag) and
  per trial (voice type), so "latest value" is the value at the call.
- **Lazy initial state.** The reducer initializer returns the state with
  `bestClearedN` from the first `initialBestClearedN` argument. React may
  invoke the initializer twice (StrictMode); it is pure and idempotent, so
  the value is stable, and later argument changes are ignored because the
  initializer only runs on mount.
- **Four delays, one effect.** The trial effect is keyed on the running
  phase, the generated sequence and the trial index only. When the phase
  is `running` and `state.sequence` is non-empty, the effect speaks the
  current trial's letter (audio flag captured at begin) and schedules
  exactly four delays: hide at `round(interval * 0.45)`, evaluate at
  `interval - 240`, clear feedback at `+220`, next trial at `+240`. The
  effect lists every value it reads in its dependencies: phase, sequence,
  trialIndex, intervalMs, audioEnabled, speak. All but the first three are
  constant during a block. There is no "show" step: the `Start`
  action sets `stimulusVisible: true` at t = 0. The effect's cleanup clears
  all four timers. `start` and `stop` dispatch actions only; they schedule
  nothing.
- **No handles map.** The effect keeps the timer ids in a local array
  inside the effect callback; the cleanup clears them. There is no
  handles map and no clear-before-schedule: the previous effect
  invocation's cleanup already ran before the current one schedules.
- **Running ref.** One synchronous ref (`runningRef`) guards `start` and
  `setIntervalMs`. It is set to `true` in `start` and `false` in `stop`,
  and synced to `false` when the block completes (the effect reads the
  phase after the last `NextTrial`). The guard reads the ref, not the
  rendered state, so a `stop` + `start` in the same update batch begins a
  new block, and a `start` + `start` in the same batch draws the sequence
  once. The hooks lint rule is not weakened to achieve this.
- **Speech.** Letters are spoken through `useSpeech(settings.voiceType)`,
  which keeps the `speak` function stable across re-renders and reads the
  latest voice type internally. The loop does not wrap `voiceType` or
  `speak` in a ref. The letter is spoken only when the block's audio
  flag captured at begin is on; the audio flag is not re-read at trial
  time. `stop` dispatches the stop action, cancels speech and resets the
  running ref. Unmount: the effect cleanup clears timers and `useSpeech`
  cancels speech; the loop does not dispatch the stop action on unmount
  and does not call `cancel` a second time.
- **Stable identity.** The returned actions are wrapped so their identity
  is stable across re-renders and they read the latest values (interval
  and level via state setter dependencies; the begin reads the latest
  settings at call time). The begin path guards its own side effect: while
  the running ref is `true`, begin returns without touching rng or speech.
- **Not a game rule.** No reducer guards are re-checked in the loop
  (`pressPos`/`pressSnd` dispatch unconditionally; level change dispatches
  unconditionally).
- **StrictMode.** Double effect runs are tolerated: the lazy initializer
  is pure (same initial state), the begin guard prevents a second sequence
  generation/speech cancel within the same mounted instance, and cleanup
  clears timers idempotently so setup→cleanup→setup does not stack
  duplicate timeouts.

## Risks / Trade-offs

- [Risk] Fake timers + jsdom speech stubs: tests use `vi.useFakeTimers()`
  with `@vitest-environment jsdom`; the speech globals are stubbed with a
  speak-time utterance capture and removed only after `cleanup()`. If jsdom
  `localStorage`/speech stubs break on this Node version, report it.
- [Risk] "1500/2500 not only 2000" coverage: scenarios pin 1500 and 2500
  boundaries (675/1260/1480/1500 and 1125/2260/2480/2500) in addition to
  the default 2000 (900/1760/1980/2000).
- [Risk] Stop+begin in one batch: covered by the "stop and start in one
  batch" scenario.

## Migration Plan

No deployed behavior to migrate: the loop module is new. Rollback: delete
`src/hooks/useGameLoop.ts` and its test; nothing else depends on them.

## Open Questions

- Should the interval bounds (1500/2000/2500) live in domain constants if
  other layers need them? Deferrable: they are module data here.
