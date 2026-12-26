# Design

## Context

`src/domain/` holds the `domain-model` types and constants but no behavior.
The reference app generates a block's trial sequence in
`src/utils/nback.ts` (`generateSequence`). Its raw source was fetched from
`https://raw.githubusercontent.com/denisso/dual-and-back-stitch/main/src/utils/nback.ts`
and read directly; values and the draw algorithm are taken from it, not
copied. The reference draws `pos` from 0..8, `letter` from the selected
pool, and for `i >= nLevel` independently forces each channel to equal the
N-back value with probability 0.28, keeping the random draw otherwise
(including accidental matches). `domain-model` already provides `TrialItem`,
the level/session/letter-set enums and `LETTERS_5`/`LETTERS_9`.

## Goals / Non-Goals

**Goals:**

- Port `generateSequence` into a pure domain module `src/domain/sequence.ts`
  with signature
  `generateSequence(sessionLength: number, nLevel: NLevel, letterSetSize: LetterSetSize, rng: () => number): TrialItem[]`.
  `sessionLength` is plain `number` (not the `SessionLength` literal) so
  small deterministic scenarios (length 2 consumes 6 draws; length 3) are
  testable without casts; the app only ever passes `SESSION_LENGTH_OPTIONS`
  (20/40/60). Behavior is unchanged for those values.
- Inject the RNG (`Math.random`-compatible `() => number` in [0,1)) so the
  output is deterministic and testable; the module calls no clock or
  randomness itself.
- Match the reference exactly: pos range 0..8, pool membership, the
  independent 0.28 per-channel match forcing for `i >= nLevel`, no
  suppression of accidental matches, and the identical RNG draw order
  (pos, letter, then pos-match and letter-match when `i >= nLevel`).
- Export the 0.28 match probability as a named constant so it is
  spec-testable.
- Colocate `src/domain/sequence.test.ts` with deterministic seeded-RNG
  scenarios (no mocks, no DOM).

**Non-Goals:**

- Scoring (`calculateChannelAccuracy`) — belongs to `scoring`.
- Speech (`speakLetter`, `cancelSpeech`) — belongs to `audio-speech`.
- Settings and best-N storage (`loadSettings`, `saveSettings`,
  `loadBestClearedN`, `saveBestClearedN`) — belongs to `settings-persist`.
- Response match detection, the reducer, timers, components and App
  wiring, deployment.
- The session/keyboard loop.

## Decisions

- **RNG is injected, not captured.** The function takes `rng: () => number`
  instead of calling `Math.random`. This is the architecture rule for the
  domain layer ("RNG and time are passed in") and what makes the behavior
  unit-testable with a seeded generator. Alternative considered: read
  `Math.random` inside the module — rejected because it would break purity,
  domain tests, and the boundary rules.
- **Draw order is frozen to the reference order.** Per trial the RNG is
  consumed as: `pos` draw, `letter` draw, then (only when `i >= nLevel`)
  the position-match draw and the sound-match draw, in that order. This is
  observable behavior: two runs with the same RNG series must return the
  same sequence, and only this order reproduces the reference for identical
  draws. Alternative considered: drawing match decisions before the base
  values — rejected because it changes the consumed series and hence the
  produced sequence for a given RNG.
- **0.28 match probability is a named exported constant**, not a magic
  literal. It equals the reference's literal `0.28` (read from the source,
  not invented). Exporting it lets the spec scenario assert the exact
  threshold without hard-coding the test. Alternative considered: inlining
  `0.28` — rejected as untestable and easy to drift.
- **No accidental-match suppression.** When the 0.28 draw does not fire,
  the random draw is kept even if it equals the N-back value, exactly as
  the reference (which never re-draws). The spec pins this so a "helpful"
  suppression cannot be introduced silently.
- **Channels are independent draws.** Reference calls two separate
  `Math.random()` checks (one for pos, one for letter); the port keeps
  them as two independent draws so one channel may match while the other
  does not.
- **`pos` range is 0..8 by construction** (`floor(rng() * 9)`), mirroring
  the reference. The letter is `pool[floor(rng() * pool.length)]`.
- **Pool selection mirrors the reference**: `LETTERS_9` when
  `letterSetSize === 9`, otherwise `LETTERS_5`.
- **No module-level state.** The function is pure given the RNG; no
  module-level caches, counters or storage.
- **Spec scope: generation behavior only.** The delta spec covers the
  observable sequence contract (length, ranges, pool membership,
  determinism, 0.28 forcing, channel independence, draw order, accidental
  matches). What is not runtime-testable without a validator stays out of
  the spec here (there is none); the algorithm itself is fully pinned by
  scenarios and the colocated tests.

## Risks / Trade-offs

- [Risk] Porting the algorithm by hand could drift from the reference
  (e.g. wrong draw order, off-by-one in the 0..8 range). → Mitigation:
  the spec pins each behavior with a deterministic seeded-RNG scenario,
  and the colocated tests implement them; a mismatch fails `npm test`.
- [Risk] The 0.28 value is a literal in the reference; if it ever changes
  upstream this port silently diverges. → Mitigation: the value is an
  exported constant asserted in the test, so a divergence is visible.
- [Risk] "No match forcing before N" for `nLevel 1` overlaps the first
  trial boundary. → Mitigation: `NLevel` is `1..4` (from `domain-model`),
  so `i < nLevel` always yields at least the first trial unforced; the
  spec scenario pins index 0 as an independent draw.
- [Risk] Importing `LETTERS_*` and the enums from `domain-model` modules
  creates an intra-domain dependency (`sequence.ts` → `constants.ts`,
  `types.ts`), which the boundary rules allow (domain may import domain).

## Migration Plan

Greenfield behavior: no existing domain sequence logic to migrate. Steps:
create `src/domain/sequence.ts` and `src/domain/sequence.test.ts`, run
`tsc -b`, `npm run lint`, `npm test`, `npm run build`. Rollback is
`git revert` of the change commit.

## Open Questions

None. The reference algorithm was read directly; the values (0.28, 0..8,
pool selection) come from it. The only freedom — the RNG injection shape —
is fixed by the existing domain architecture and the spec.