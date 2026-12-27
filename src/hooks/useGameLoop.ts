import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { gameReducer, initialGameState, type GameState } from '../domain/gameReducer'
import { generateSequence } from '../domain/sequence'
import { useSpeech } from './useSpeech'
import type { GameSettings, IntervalMs, NLevel } from '../domain/types'

/**
 * Options for the game loop hook.
 *
 * @param settings the current game settings; session length, letter-set size,
 *   audio flag and voice type are read at begin time.
 * @param initialBestClearedN the best-cleared-N value placed in the initial
 *   reducer state; later argument changes are ignored.
 * @param rng an injected random source; defaults to Math.random.
 */
export interface UseGameLoopOptions {
  settings: GameSettings
  initialBestClearedN: NLevel
  rng?: () => number
}

/**
 * Return value of the game loop hook.
 *
 * The actions keep identity across re-renders and read the latest values.
 * `intervalMs` lives outside the reducer state and cannot change while a
 * block is running.
 *
 * @param state the current reducer state.
 * @param intervalMs the current interval (1500, 2000 or 2500).
 * @param setIntervalMs change the interval; no-op while a block is running.
 * @param setNLevel dispatch a level change; ignored while running.
 * @param start begin a block; no-op while a block is running.
 * @param stop end the block: dispatches Stop, cancels speech, allows a new
 *   start at once.
 * @param pressPos dispatch a position press.
 * @param pressSnd dispatch a sound press.
 */
export interface UseGameLoopReturn {
  state: GameState
  intervalMs: IntervalMs
  setIntervalMs: (value: IntervalMs) => void
  setNLevel: (nLevel: NLevel) => void
  start: () => void
  stop: () => void
  pressPos: () => void
  pressSnd: () => void
}

/** Build the initial reducer state with the given best-cleared-N. */
const initializer = (bestClearedN: NLevel): GameState => ({
  ...initialGameState,
  bestClearedN,
})

/**
 * Run one timed Dual N-Back block over the reducer.
 *
 * The hook owns the trial schedule (hide, evaluate, clear feedback, next
 * trial), speech, and the running guard. It holds no game rules: presses
 * and level changes dispatch unconditionally. The only guard is the hook's
 * own side effect: start and setIntervalMs are no-ops while a block runs.
 *
 * @param options the settings, initial best-cleared-N and optional rng.
 * @returns the state, interval control, and stable actions.
 */
export function useGameLoop({
  settings,
  initialBestClearedN,
  rng = Math.random,
}: UseGameLoopOptions): UseGameLoopReturn {
  const [state, dispatch] = useReducer(gameReducer, initialBestClearedN, initializer)
  const [intervalMs, setIntervalMsState] = useState<IntervalMs>(2000)
  const runningRef = useRef(false)
  const settingsRef = useRef(settings)
  const nLevelRef = useRef(state.nLevel)
  const rngRef = useRef(rng)
  const { speak, cancel } = useSpeech(settings.voiceType)

  useLayoutEffect(() => {
    settingsRef.current = settings
    nLevelRef.current = state.nLevel
    rngRef.current = rng
  }, [settings, state.nLevel, rng])

  const start = useCallback(() => {
    if (runningRef.current) return
    const sequence = generateSequence(
      settingsRef.current.sessionLength,
      nLevelRef.current,
      settingsRef.current.letterSetSize,
      rngRef.current,
    )
    dispatch({ type: 'Start', sequence, audioEnabled: settingsRef.current.audioEnabled })
    runningRef.current = true
  }, [])

  const stop = useCallback(() => {
    dispatch({ type: 'Stop' })
    cancel()
    runningRef.current = false
  }, [cancel])

  const setIntervalGuarded = useCallback((value: IntervalMs) => {
    if (runningRef.current) return
    setIntervalMsState(value)
  }, [])

  const setNLevel = useCallback((nLevel: NLevel) => {
    if (!runningRef.current) nLevelRef.current = nLevel
    dispatch({ type: 'SetNLevel', nLevel })
  }, [])

  const pressPos = useCallback(() => {
    dispatch({ type: 'PressPos' })
  }, [])

  const pressSnd = useCallback(() => {
    dispatch({ type: 'PressSnd' })
  }, [])

  useEffect(() => {
    if (state.phase !== 'running' || state.sequence.length === 0) {
      runningRef.current = false
      return
    }

    if (state.audioEnabled) {
      speak(state.sequence[state.trialIndex].letter)
    }

    const hideAt = Math.round(intervalMs * 0.45)
    const evaluateAt = intervalMs - 240
    const clearAt = evaluateAt + 220
    const nextAt = evaluateAt + 240

    const timers: ReturnType<typeof setTimeout>[] = []
    timers.push(setTimeout(() => dispatch({ type: 'HideStimulus' }), hideAt))
    timers.push(setTimeout(() => dispatch({ type: 'Evaluate' }), evaluateAt))
    timers.push(setTimeout(() => dispatch({ type: 'ClearFeedback' }), clearAt))
    timers.push(setTimeout(() => dispatch({ type: 'NextTrial' }), nextAt))

    return () => {
      timers.forEach(clearTimeout)
    }
  }, [state.phase, state.sequence, state.trialIndex, intervalMs, state.audioEnabled, speak])

  return {
    state,
    intervalMs,
    setIntervalMs: setIntervalGuarded,
    setNLevel,
    start,
    stop,
    pressPos,
    pressSnd,
  }
}
