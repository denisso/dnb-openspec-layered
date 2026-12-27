# Design

## Context

The reference `src/utils/nback.ts` (`speakLetter`, `cancelSpeech`) owns the
Web Speech behavior inline: it cancels current speech, builds a
`SpeechSynthesisUtterance` with rate `1.05` and pitch `0.78` (male) /
`1.18` (female), picks a voice from `window.speechSynthesis.getVoices()`
with English voices preferred (lang starting with `"en"`, any case) and a
case-insensitive regex name match, and no-ops when synthesis or the
utterance constructor is missing. The layered project keeps parsing in
the domain and puts browser effects in hooks. See proposal.md for the
motivation and specs for the behavior contract.

## Goals / Non-Goals

**Goals:**
- A hooks module `src/hooks/useSpeech.ts` exposing `useSpeech(voiceType)`
  that returns a speak action and a cancel action.
- Cancel-before-speak, rate `1.05`, pitch `0.78` (male) / `1.18` (female),
  whole-word voice-name matching, English-first candidates with English
  fallback, cancel-on-unmount, graceful no-op when synthesis is
  unavailable.
- Both returned actions keep identity across re-renders while speak uses
  the latest `voiceType`.
- Record two intentional deviations from the reference: whole-word voice
  name matching (the reference regex also matches `"female"` for a male
  type) and English-voice fallback when no name matches (the reference
  leaves the system default, which may be non-English).

**Non-Goals:**
- Timers, the game loop, keyboard, UI, `App.tsx` wiring.
- Deciding whether audio is enabled (the caller decides).
- New dependencies.

## Decisions

- **Module and API.** `src/hooks/useSpeech.ts` exports
  `useSpeech(voiceType: VoiceType): { speak: (letter: string) => void; cancel: () => void }`.
  It imports only `VoiceType` from the domain (a value type, no rules).
- **Voice name lists.** The whole-word name lists per voice type live in
  the module as non-exported data (`VOICE_NAMES: { female: string[]; male: string[] }`).
  They are data, not rules; hooks stay free of game rules.
- **Lazy-latest voice type.** A `useRef` tracks the latest `voiceType` and
  a `useEffect` updates it, so the stable `speak` action always uses the
  current voice type without recreating identity.
- **Stable identity.** `speak` and `cancel` are `useCallback`s with stable
  `useRef`/`useEffect` dependencies, so their references do not change
  across re-renders.
- **Voice selection.** The name lists per voice type are module data
  (`VOICE_NAMES: { female: readonly string[]; male: readonly string[] }`):
  female — `female`, `samantha`, `victoria`, `karen`, `moira`, `tessa`,
  `fiona`, `kate`, `susan`, `zira`; male — `male`, `david`, `mark`,
  `daniel`, `alex`, `george`, `arthur`, `fred`, `james`. A voice name is
  split into runs of letters (on non-letters), so `Google (Male)` and
  `Female-1` match, and each run is compared to a list word ignoring
  case. On speak: `const all = speechSynthesis.getVoices()`; candidates are
  the voices whose `lang.toLowerCase().startsWith("en")`, or all voices
  when none. The first candidate, in the order the voices are listed, that
  matches is picked. If none matches and an English voice exists the first
  English voice is used. If no English voice exists no voice is set and
  the system default voice is kept — the same as the reference, and
  therefore not a deviation. Deviations: whole-word (letter-run) matching
  — the reference regex also matches `"female"` for a male type; and the
  first-English-voice fallback when no name matches — the reference leaves
  the system default, which may be non-English.
- **Speak flow.** `speak(letter)` no-ops when `speechSynthesis` or
  `SpeechSynthesisUtterance` is missing; otherwise it cancels, builds an
  utterance with the letter, rate `1.05`, the pitch for the current voice
  type, the selected voice, and calls `speechSynthesis.speak`. Wrapped so
  a throwing call never escapes.
- **Cancel flow.** `cancel()` no-ops when `speechSynthesis` or the
  `SpeechSynthesisUtterance` constructor is missing; otherwise
  `speechSynthesis.cancel()` wrapped so a throwing call never escapes.
- **Unmount.** A `useEffect` cleanup calls `cancel()` on unmount.
- **StrictMode.** jsdom lacks `speechSynthesis`/`SpeechSynthesisUtterance`,
  so tests stub `window.speechSynthesis` and `window.SpeechSynthesisUtterance`
  per file and restore them after each test (`afterEach`). The hook
  tolerates double invocation: cancel-before-speak is idempotent and the
  stable callbacks are recreated consistently.

## Risks / Trade-offs

- [Risk] jsdom has no Web Speech API. Mitigation: the colocated test stubs
  `window.speechSynthesis` and `window.SpeechSynthesisUtterance` (recorded
  rate/pitch/voice) and restores them after each test. If jsdom cannot
  support the stubs, report it rather than replacing the browser API with
  a mock of the hook.
- [Risk] `getVoices()` returns a snapshot that may be empty before voices
  load. Mitigation: out of scope here (timers/`onvoiceschanged` are out of
  scope); the hook uses the snapshot at speak time.
- [Risk] The whole-word name match changes which voice is picked vs the
  reference for names that merely contain a list word. Mitigation: the
  deviation is recorded in the proposal; scenarios put a female name
  before a male one and a non-English voice before an English one.

## Migration Plan

No deployed behavior to migrate: the hooks layer does not exist yet.
Rollback: delete `src/hooks/useSpeech.ts` and its test; nothing depends on
it.

## Open Questions

- Should `speak` queue when synthesis is busy instead of cancelling first?
  Resolved by the spec: cancel-before-speak (matches the reference).
