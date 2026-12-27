# Tasks

## 1. Game loop module and tests

Tests use vitest fake timers (`vi.useFakeTimers()`), the per-file jsdom
environment (`// @vitest-environment jsdom`), and stubbed speech globals
whose `speak` records the utterance at call time and whose `cancel`
counts calls. The speech capability's `speak` itself calls `cancel`
before speaking, so cancel counts are measured as a delta around the
action, not as an absolute count. `cleanup()` runs before the speech
stubs are removed. No reducer spy and no `useSpeech` mock: the suite
asserts the reducer state and the stubbed speech globals. Each suite
injects a rng helper that yields a chosen trial list, respecting the draw
order of `generateSequence` (pos, letter, pos-match, snd-match per
trial) so that adjacent letters differ; the helper is not a constant
function. The suite uses non-default initial values (best cleared N 3,
N level 2, male voice, intervals 1500 and 2500 as well as the default
2000), and `advanceTimersByTime` drives the clock. Boundaries are
checked on both sides (t - 1 and t).

- [x] 1.1 Create `src/hooks/useGameLoop.ts` (see proposal) and `src/hooks/useGameLoop.test.ts`; verify `npm test` runs the new suite green. The suite covers, with concrete times and both sides of each boundary: the initial best N 3 in the initial state and that a later argument change to 4 is ignored; interval 2500 honored while running when changed to 1500, default 2000 when unset, and 1500 honored; begin generates one sequence equal to the domain sequence generator(20, 3, 9, rng), opens the block with the audio flag, speaks only with audio on, and a begin while running draws no rng and cancels no speech; the 2000 schedule (hide 900, evaluate 1760, clear 1980, next 2000) each not at the earlier tick; the 2500 schedule (1125, 2260, 2480, 2500) likewise; the 1500 schedule (675, 1260, 1480, 1500) likewise; a 20-trial 1500 block not complete at 29999, complete at 30000 with no pending timer; stop at 400 then restart with 2500 full timing (stimulus visible at 275, not evaluated at 860, trialIndex 0 at 1100, hide at 1125) with no stale timer and speech cancelled; stop and start in one batch at t 400: the new block's first letter (different from the old) is spoken once, the stimulus is still visible 275 ms after the restart, and the stimulus hides 675 ms after the restart not at 674; unmount at 900 cancels speech once and leaves no timer; no event from a leftover 1500 timeout fires inside a 2500 block (1125/2500 vs 675/1500); audio turned off after begin does not silence the first letter; audio on turned off during trial 1: trial 2 still spoken; audio off turned on during trial 1: trial 2 silent; voice change applies from the next trial; level change to 3 updates nLevel to 3; position and sound presses update pressed.pos and pressed.snd; returned actions keep identity when the caller updates settings and arguments, and a caller update of session length 20→40 and letter set 9→5 produces a sequence equal to the domain sequence generator(40, 2, 5, rng) with the same random values; StrictMode double effects generate the sequence once and speak once; stop grows the cancel count; unmount grows the cancel count by exactly 1.

## 2. Mutation checks

For each mutation: edit the module, run `npm test`, confirm at least one
test fails and record the failing test's name, then revert the edit. A
mutation that survives (no test fails) means a test is missing: add the
failing test to the colocated test file, say so in the change summary,
and keep the test (do not revert it). Each task is one mutation in one
module.

- [x] 2.1 Hide offset +1 ms: `round(interval * 0.45)` becomes `+ 1`; run `npm test`, name the failing test, revert.
- [x] 2.2 Evaluate offset +1 ms: `interval - 240` becomes `- 239`; run `npm test`, name the failing test, revert.
- [x] 2.3 Clear-feedback offset +1 ms: `+ 220` becomes `+ 221`; run `npm test`, name the failing test, revert.
- [x] 2.4 Next-trial offset +1 ms: `+ 240` becomes `+ 241`; run `npm test`, name the failing test, revert.
- [x] 2.6 Hide ratio 0.5: `0.45` becomes `0.5`; run `npm test`, name the failing test, revert.
- [x] 2.7 Default interval 1500: the default is 1500 instead of 2000; run `npm test`, name the failing test (default-2000), revert.
- [x] 2.8 Ignore the interval: always use 2000; run `npm test`, name the failing test (2500/1500 timing), revert.
- [x] 2.9 Interval changeable while running: drop the running guard so intervalMs updates mid-block; run `npm test`, name the failing test, revert.
- [x] 2.10 Effect cleanup does not clear timers: the effect cleanup no-op; run `npm test`, name the failing test (restart/no-stale-timer and unmount leaves no timer), revert.
- [x] 2.12 No speech cancel on stop: the stop path no longer cancels speech; run `npm test`, name the failing test, revert.
- [x] 2.13 Speak with audio off: the audio flag is ignored when speaking a letter; run `npm test`, name the failing test (audio off speaks no letter), revert.
- [x] 2.14 Read settings.audioEnabled live instead of the block's: read audio from the current settings at trial time instead of the value captured at begin; run `npm test`, name the failing test (audio turned off after begin still speaks the first letter), revert.
- [x] 2.15 Capture voiceType once: read voiceType at begin instead of the latest at each trial; run `npm test`, name the failing test (voice change applies from the next trial), revert.
- [x] 2.16 Start not ignored while running: remove the running guard so begin re-runs; run `npm test`, name the failing test (begin while running draws no rng, cancels no speech), revert.
- [x] 2.17 Ignore initialBestClearedN: keep the reducer default instead of the argument; run `npm test`, name the failing test (initial best N 3 in initial state), revert.
- [x] 2.18 Reset best N on argument change: use the latest argument value in the initial state; run `npm test`, name the failing test (later change to 4 is ignored), revert.
- [x] 2.19 Unstable function identity: recreate the returned actions on every render; run `npm test`, name the failing test (returned actions keep identity when the caller updates its values), revert.
- [x] 2.20 Add `voiceType` to the trial effect dependencies: the trial schedule effect reruns when the voice changes; run `npm test`, name the failing test (a voice change at t 300 does not re-speak or move the hide boundary), revert.
- [x] 2.21 Add the whole state to the trial effect dependencies: the trial schedule effect reruns on any state change; run `npm test`, name the failing test (a position press at t 300 does not re-speak or move hide/evaluate), revert.
- [x] 2.22 Do not reset the running flag when the block completes: after the last trial the loop still treats the block as running; run `npm test`, name the failing test (after a completed block a begin starts a new block and the interval control applies), revert.
- [x] 2.23 Interval-guard reads rendered state instead of the ref: the `setIntervalMs` guard reads the rendered running flag rather than the shared synchronous ref; run `npm test`, name the failing test (an end followed by an interval change in one batch applies the change), revert.
- [x] 2.24 Speak the previous trial's letter: the effect speaks the letter of trialIndex - 1; run `npm test`, name the failing test (each trial speaks its own letter, adjacent letters differ), revert.
- [x] 2.25 Wrong session length: begin uses the previous session length instead of the latest; run `npm test`, name the failing test (caller-updated session length 20→40 is used by the next start), revert.
- [x] 2.26 Wrong level: begin uses the previous N level instead of the latest; run `npm test`, name the failing test (start uses level 3 and the state's sequence equals generateSequence with the same random values), revert.
- [x] 2.27 Wrong letter set: begin uses the previous letter set instead of the latest; run `npm test`, name the failing test (caller-updated letter set 9→5 is used by the next start), revert.
- [x] 2.28 Effect without state.sequence in deps: the trial effect omits `state.sequence` from its dependency array; run `npm test`, name the failing test (stop and start in one batch: the new block's first letter is spoken once, the stimulus hides 675 ms after the restart), revert.
- [x] 2.29 Start guard reads rendered state: the begin guard reads the rendered phase rather than the synchronous ref; run `npm test`, name the failing test (two starts in one batch draw the sequence once), revert.
- [x] 2.30 Settings captured at mount: the loop reads settings only at mount, not at begin time; run `npm test`, name the failing test (caller-updated session length and letter set are used by the next start), revert.
- [x] 2.31 Stop does not dispatch the stop action: the stop path skips the stop dispatch; run `npm test`, name the failing test (stop grows the cancel count and the phase becomes stopped), revert.

## 3. Verification

- [x] 3.1 Run `npm run format:check`, `npm run lint`, `npm test`, `npm run build` and `openspec validate game-loop --strict`; all pass.
