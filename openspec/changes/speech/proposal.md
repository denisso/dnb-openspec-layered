# Proposal

## Why

The game announces each stimulus letter through the Web Speech API. The
layered project has no hooks layer yet, so nothing owns speaking or
cancelling speech, and the reference implementation (`speakLetter` /
`cancelSpeech` in `src/utils/nback.ts`) mixes the voice lists, pitch and
rate constants, and the synthesis calls into the same utility file. A
hooks module should own the browser speech effects (cancelling before
speaking, picking a voice, cancelling on unmount, tolerating unavailable
synthesis) while keeping the browser call sites in one place. Whether
audio is enabled stays the caller's decision — this module only performs
speech when asked.

## What Changes

- New hooks module `src/hooks/useSpeech.ts` exporting `useSpeech(voiceType)`
  returning `{ speak, cancel }`. Both callbacks keep the same identity
  across re-renders; `speak` always uses the latest `voiceType`.
- Speaking cancels current speech first, then speaks the letter at rate
  `1.05` and pitch `0.78` (male) or `1.18` (female).
- Voice candidates are the voices whose `lang` starts with `"en"` (any
  case); only if there are none are all voices used. The first candidate
  whose name whole-word matches a name from the voice type's list is
  picked.
- Speech is cancelled when the hook unmounts.
- If `speechSynthesis` or the utterance constructor is missing, or any
  call throws, nothing happens and nothing throws.
- **Intentional deviation 1:** voice names match as whole words. The
  reference regex `/male|david|.../i` also matches `"female"`, so a male
  voice type could pick a female voice.
- **Intentional deviation 2:** when no name matches but an English voice
  exists, the first English voice is used. The reference leaves the system
  default, which may be non-English.
- No other selection deviation: when no name matches and no English voice
  exists, no voice is set and the system default voice is kept, exactly as
  in the reference.

## Capabilities

### New Capabilities

- `speech`: Speak the stimulus letter through the Web Speech API, with
  voice selection, rate/pitch, cancel-before-speak, cancel-on-unmount, and
  graceful degradation when synthesis is unavailable, delegating nothing
  to the domain beyond the `VoiceType` value.

### Modified Capabilities

- (none)

## Impact

- New hooks module `src/hooks/useSpeech.ts` and colocated
  `src/hooks/useSpeech.test.ts` (jsdom per-file; speech globals stubbed
  and restored each test).
- `src/hooks/useSpeech.ts` imports the `VoiceType` type from `src/domain/`
  (a value type; no domain rules); the voice name lists are module data.
- No changes to `src/domain/`, `src/components/`, `src/App.tsx`; no new
  dependencies.
