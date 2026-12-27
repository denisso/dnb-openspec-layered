# Tasks

## 1. Speech hook

Tests use the per-file jsdom environment (`// @vitest-environment jsdom` at
the top of the test file). jsdom has no Web Speech API, so stubbing
`window.speechSynthesis` and `window.SpeechSynthesisUtterance` is
expected; restore the stubs after each test. The stub records the
utterance's text, voice, rate and pitch, plus the order and count of stop
and speak calls. Voice lists use `(name, lang)` pairs from the spec and
the expected voice, pitch and rate; scenarios put a female voice before a
male one and a non-English voice before an English one.

- [x] 1.1 Create `src/hooks/useSpeech.ts` exporting `useSpeech(voiceType)` returning `{ speak, cancel }` — stable action identity, speak uses the latest voice type, cancel-before-speak (rate 1.05, pitch 0.78 male / 1.18 female), letter-run whole-word name matching (case-insensitive) with English-first candidates, first-English-voice fallback when no name matches (no voice set and the system default kept otherwise, as in the reference), stop on unload, explicit stop, and no-op/no-throw when synthesis or the utterance constructor is missing or any call throws — and the colocated `src/hooks/useSpeech.test.ts`; verify `npm test` runs the new suite green.

## 2. Mutation checks

For each mutation: edit the module, run `npm test`, confirm at least one
test fails and record the failing test's name, then revert the edit. A
mutation that survives (no test fails) means a test is missing: add the
failing test to the colocated test file, say so in the change summary, and
keep the test (do not revert it). Each task is one mutation in one module.

- [x] 2.1 Substring match instead of whole word: match list words as substrings of the voice name; run `npm test`, name the failing test, revert.
- [x] 2.2 Drop the English filter: consider all voices as candidates regardless of `lang`; run `npm test`, name the failing test, revert.
- [x] 2.3 Drop the English fallback: when no name matches, set no voice even though an English voice exists; run `npm test`, name the failing test (the first-English-voice scenario), revert.
- [x] 2.4 Swap pitches: write `0.78` for female and `1.18` for male; run `npm test`, name the failing test, revert.
- [x] 2.5 Change rate: use a rate other than `1.05` (e.g. `1.0`); run `npm test`, name the failing test, revert.
- [x] 2.6 Skip cancel before speak: remove the pre-speak stop call; run `npm test`, name the failing test, revert.
- [x] 2.7 Speak before cancel: stop after speaking instead of before; run `npm test`, name the failing test (the call-order scenario), revert.
- [x] 2.8 Skip cancel on unload: remove the unload cleanup that stops speech; run `npm test`, name the failing test, revert.
- [x] 2.9 Capture voiceType once: read `voiceType` at hook creation instead of the latest value; run `npm test`, name the failing test, revert.
- [x] 2.10 Unstable function identity: recreate `speak`/`cancel` on every reload; run `npm test`, name the failing test, revert.
- [x] 2.11 Remove the availability check for the utterance constructor only: call the constructor without the missing-API guard. The missing `speechSynthesis` guard is equivalent under try/catch (same no-op, no throw), so it is not a separate mutation; say so in the summary. Run `npm test`, name the failing test (the missing-constructor scenario), revert.
- [x] 2.12 Remove the speak try/catch: let a throwing speak call escape; run `npm test`, name the failing test, revert.
- [x] 2.13 Remove the cancel try/catch: let a throwing stop call escape; run `npm test`, name the failing test, revert.
- [x] 2.14 Last match instead of first: pick the last matching candidate rather than the first; run `npm test`, name the failing test (the first-in-list-order scenario), revert.
- [x] 2.15 Pick by name-list order: iterate the name list, picking the first voice whose letter-run equals a list word, instead of the first matching candidate in voice order; run `npm test`, name the failing test, revert.
- [x] 2.16 Compare `lang` case-sensitively: treat `EN-US` as non-English; run `npm test`, name the failing test (the upper-case-lang scenario), revert.
- [x] 2.17 Skip speak when the voice list is empty: do not speak when `getVoices()` returns no voices; run `npm test`, name the failing test (the empty-voice-list scenario), revert.
- [x] 2.18 Speak a constant instead of the letter: utter a fixed letter regardless of the argument; run `npm test`, name the failing test (the "K" text scenario), revert.
- [x] 2.19 Explicit cancel does nothing: make the explicit stop request a no-op; run `npm test`, name the failing test (the explicit-stop scenario), revert.

## 3. Verification

- [x] 3.1 Run `npm run format:check`, `npm run lint`, `npm test`, `npm run build` and `openspec validate speech --strict`; all pass.
