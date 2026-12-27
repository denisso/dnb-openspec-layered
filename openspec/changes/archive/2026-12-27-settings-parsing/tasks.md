# Tasks

## 1. Domain settings parser

- [x] 1.1 Create `src/domain/settings.ts` exporting `parseSettings(raw: string | null): GameSettings` and `parseBestClearedN(raw: string | null): NLevel` per the spec, and the colocated `src/domain/settings.test.ts`; verify `npm test` runs the new suite green.

## 2. Mutation checks

For each mutation: edit `src/domain/settings.ts`, run `npm test`, confirm at
least one test fails and record the failing test's name, then revert the
edit. A mutation that survives (no test fails) means a test is missing: add
the failing test to `src/domain/settings.test.ts`, say so in the change
summary, and keep the test (do not revert it).

### 2.1 Return DEFAULT_SETTINGS itself

- [x] 2.1.1 Make `parseSettings` return `DEFAULT_SETTINGS` itself for null input; run `npm test`, name the failing test, revert.
- [x] 2.1.2 Make `parseSettings` return `DEFAULT_SETTINGS` itself in the `catch` path; run `npm test`, name the failing test, revert.
- [x] 2.1.3 Make `parseSettings` return `DEFAULT_SETTINGS` itself for non-object input (e.g. `"42"`); run `npm test`, name the failing test, revert.

### 2.2 Always return the default for a field, ignoring input

- [x] 2.2.1 Make `audioEnabled` always return its default, ignoring the parsed value; run `npm test`, name the failing test, revert.
- [x] 2.2.2 Make `visualHints` always return its default, ignoring the parsed value; run `npm test`, name the failing test, revert.
- [x] 2.2.3 Make `letterSetSize` always return its default, ignoring the parsed value; run `npm test`, name the failing test, revert.
- [x] 2.2.4 Make `voiceType` always return its default, ignoring the parsed value; run `npm test`, name the failing test, revert.
- [x] 2.2.5 Make `sessionLength` always return its default, ignoring the parsed value; run `npm test`, name the failing test, revert.

### 2.3 Spread the parsed object into the result before the guarded fields

- [x] 2.3.1 Spread the parsed object into the result before the guarded fields (so an unknown or unguarded key leaks through); run `npm test`, name the failing test, revert.

### 2.4 Coerce boolean fields with Boolean() when present

- [x] 2.4.1 Coerce `audioEnabled` with `Boolean()` when the key is present; run `npm test`, name the failing test, revert.
- [x] 2.4.2 Coerce `visualHints` with `Boolean()` when the key is present; run `npm test`, name the failing test, revert.

### 2.5 Coerce numeric fields with Number() when present

- [x] 2.5.1 Coerce `letterSetSize` with `Number()` when the key is present; run `npm test`, name the failing test, revert.
- [x] 2.5.2 Coerce `sessionLength` with `Number()` when the key is present; run `npm test`, name the failing test, revert.

### 2.6 Lowercase voiceType before comparing

- [x] 2.6.1 Lowercase `voiceType` before comparing against `"female"`/`"male"`; run `npm test`, name the failing test, revert.

### 2.7 parseBestClearedN coercions

- [x] 2.7.1 In `parseBestClearedN`, use `parseInt` instead of exact match; run `npm test`, name the failing test, revert.
- [x] 2.7.2 In `parseBestClearedN`, use `Number()` instead of exact match; run `npm test`, name the failing test, revert.
- [x] 2.7.3 In `parseBestClearedN`, trim the input before comparing; run `npm test`, name the failing test, revert.

Do not add a mutation for an array check: it is equivalent to the non-object
case already covered by 2.1.3.

## 3. Verification

- [x] 3.1 Run `npm run lint`, `npm test`, `npm run build`, `npm run format:check` and `openspec validate settings-parsing --strict`; all pass.
