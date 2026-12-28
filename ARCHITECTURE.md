# Architecture

Functional core, imperative shell. State transitions are handled by a pure reducer (MVU approach).

## Structure
```
src/
├── domain/       # types, constants, sequence, scoring, game reducer, settings parsing
├── hooks/        # game loop, keyboard, speech, settings storage
├── components/   # UI
├── App.tsx       # composition
└── main.tsx      # entry point
```

## Dependencies
| Layer | May import |
|---|---|
| `domain` | `domain` |
| `hooks` | `domain` |
| `components` | `components`, types from `domain`, values from `domain/constants` |
| `App.tsx` | `hooks`, `components`, `domain` |

## Data flow
1. A hook receives an external event (timer, key press).
2. It dispatches an action to the reducer.
3. The reducer returns the new state without side effects.
4. `App.tsx` passes state to components; hooks run effects that depend on it.

The reducer never reads randomness or time. They are passed in as arguments or action data.

## Testing
| Layer | What is tested | Environment |
|---|---|---|
| `domain` | rules and state transitions | Node, no mocks |
| `hooks` | timers, subscriptions, storage | jsdom, fake timers |
| `components` | rendering by props, callbacks | jsdom, Testing Library |

Tests are colocated with the modules they cover.
