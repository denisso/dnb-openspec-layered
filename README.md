# Dual N-Back (layered)

A browser-based Dual N-Back working-memory training game, rebuilt from scratch with **spec-driven development** ([OpenSpec](https://github.com/Fission-AI/OpenSpec)) and a **layered architecture** (functional core, imperative shell).

This project is one half of an experiment. The reference game is [`denisso/dual-and-back-stitch`](https://github.com/denisso/dual-and-back-stitch), which uses a flat, layer-by-type structure with game logic living in `App.tsx`. The same game is built twice from the same specs: once as a flat clone of the reference, and once here with the layered architecture described below. The goal is to see what the architecture changes in practice, mainly testability and how well an AI coding agent stays within boundaries.

> **Status:** work in progress. Specs are written and archived change by change; the implementation follows them.

## Game

Dual N-Back shows a stimulus on a 3×3 grid and plays a spoken letter on every trial. You respond when the current stimulus matches the one from **N trials ago**, separately for two channels:

- **Position**: the highlighted cell is the same as N trials back.
- **Sound**: the spoken letter is the same as N trials back.

Behavior follows the reference game:

- N-back level from 1 to 4
- Three trial speeds
- Two letter sets (5 or 9 letters)
- Session length of 20, 40 or 60 trials
- A block is cleared when accuracy is at least 80 % on **both** channels
- Settings and best N level are persisted in `localStorage`
- Keyboard controls for the two channels, plus a key to stop the session

## Architecture

The code is split by one criterion: **does it have side effects or not?** Rules of the game are pure functions. Everything that touches time, the browser or React state is a thin shell around them. State changes follow an MVU-style (Model-View-Update) reducer.

```
src/
├── main.tsx
├── App.tsx                 # composition only: hooks -> components
├── index.css               # Tailwind, design tokens
│
├── domain/                 # CORE: pure, no React, no browser APIs
│   ├── types.ts            # NLevel, GamePhase, Settings, Trial, BlockResult, ...
│   ├── constants.ts        # match probability, pass threshold, letter sets
│   ├── sequence.ts         # generateSequence, match detection
│   ├── scoring.ts          # accuracy, isBlockCleared
│   ├── game.ts             # gameReducer: phase transitions, response handling
│   ├── settings.ts         # defaults, parseSettings(raw: unknown)
│   └── *.test.ts
│
├── hooks/                  # SHELL: time, browser, effects
│   ├── useGameLoop.ts      # trial timers, dispatch into the reducer
│   ├── useSettings.ts      # localStorage read/write
│   ├── useSpeech.ts        # Web Speech API
│   ├── useKeyboard.ts      # key bindings
│   └── *.test.ts(x)
│
└── components/             # VIEW: presentational, props in, callbacks out
    ├── Header.tsx
    ├── StimulusGrid.tsx
    ├── ActionBar.tsx
    ├── ProgressPanel.tsx
    ├── SettingsDrawer.tsx
    └── *.test.tsx
```

### Layers

| Layer | Responsibility | May import |
|---|---|---|
| `domain/` | Types and rules of the game. Pure functions only. | nothing from `src` |
| `hooks/` | Timers, keyboard, speech, `localStorage`, React state. Sends messages to the reducer, makes no rule decisions. | `domain/` |
| `components/` | Rendering from props. No game logic. | types from `domain/` |
| `App.tsx` | Wires hooks to components. | everything above |

The dependency rule is enforced with ESLint (`no-restricted-imports` for `src/domain/**`), so a violation fails the lint step instead of relying on convention.

### Data flow

```
keyboard / timer
      │ events
      ▼
   hooks ── dispatch(action) ──► gameReducer (domain, pure)
      ▲                                  │
      │                             new state
      └────── effects by state ◄─────────┤
              (speech, persistence)      ▼
                                    components
```

### Design decisions

- **Randomness is injected.** `generateSequence` takes an `rng` parameter. The app passes `Math.random`, tests pass a seeded generator, so sequences are reproducible.
- **The reducer knows nothing about timers.** A hook sends `NEXT_TRIAL` on schedule; the reducer decides what that means.
- **Settings are validated in the core.** `parseSettings` is pure, so corrupted or unknown stored values fall back to defaults and are testable without a browser.

## Testing

The split exists to make tests cheap and the specs checkable.

| Layer | What is tested | Environment |
|---|---|---|
| `domain/` | Rules, transitions, parsing. Most scenarios from the specs live here. | Node, no mocks |
| `hooks/` | Timers, subscriptions, storage and speech integration | jsdom + fake timers |
| `components/` | Rendering from props, callbacks | jsdom + Testing Library |

Tooling: [Vitest](https://vitest.dev/) and [Testing Library](https://testing-library.com/). Because randomness and time are injected, a test for a rule such as "a position match is flagged exactly when the cell equals the cell N trials back" needs no timers and no browser globals.

## Spec-driven workflow

Specifications live in [`openspec/`](./openspec). Every capability is introduced by a *change* that goes through the full cycle:

```
propose  ->  review the artifacts by hand  ->  apply  ->  verify  ->  archive
```

- `openspec/config.yaml`: project context, stack and architecture rules given to the agent
- `openspec/specs/`: the current, archived source of truth per capability
- `openspec/changes/`: changes in progress; `changes/archive/` holds finished ones

Planned changes, in order:

1. `domain-model`: types and constants
2. `sequence-engine`: sequence generation and match detection
3. `scoring`: accuracy and block-cleared rule
4. `game-loop`: reducer and trial scheduling
5. `input-and-feedback`: keyboard input and hit/miss feedback
6. `audio-speech`: spoken letters
7. `ui-shell`: header, grid, action bar
8. `block-summary`: per-channel results
9. `settings-persist`: settings drawer and storage
10. `deploy`: GitHub Pages

Scenarios in the specs are written as "input -> result" so each one maps directly to a test on its layer.

## Tech stack

React, TypeScript, Vite, Tailwind CSS, Vitest, Testing Library.

## Getting started

```bash
npm install
npm run dev       # start the dev server
npm run build     # production build
npm test          # run the test suite
npm run lint      # type check and lint
```

## Related

- Reference game: [`denisso/dual-and-back-stitch`](https://github.com/denisso/dual-and-back-stitch)
- Flat-structure clone built from the same specs: [`denisso/dual-and-back-openspec`](https://github.com/denisso/dual-and-back-openspec)

## License

TBD.
