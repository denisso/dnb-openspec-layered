import type { BlockStats, GamePhase, NLevel, TrialItem } from './types'
import { evaluateTrial, isBlockCleared, updateBestClearedN } from './scoring'

/** Feedback shown on the position cell: 'hit' or 'miss'. */
export type CellFeedback = 'hit' | 'miss'

/** The full state of one Dual N-Back block, driven by `gameReducer`. */
export interface GameState {
  /** Current phase of the block. */
  phase: GamePhase
  /** The trial sequence for the current block. */
  sequence: TrialItem[]
  /** Index of the current trial within the sequence. */
  trialIndex: number
  /** Current N-back level. */
  nLevel: NLevel
  /** Whether the sound channel is active for this block. */
  audioEnabled: boolean
  /** Accumulated position and sound stats for the block. */
  stats: BlockStats
  /** Which channels the user pressed on the current trial. */
  pressed: { pos: boolean; snd: boolean }
  /** Cell feedback derived from the position outcome, or null. */
  feedback: CellFeedback | null
  /** Whether the current trial has been evaluated. */
  trialEvaluated: boolean
  /** Whether the stimulus is currently visible. */
  stimulusVisible: boolean
  /** Highest N level cleared so far. */
  bestClearedN: NLevel
}

/** Actions that drive the game reducer. */
export type GameAction =
  | { type: 'Start'; sequence: TrialItem[]; audioEnabled: boolean }
  | { type: 'PressPos' }
  | { type: 'PressSnd' }
  | { type: 'Evaluate' }
  | { type: 'NextTrial' }
  | { type: 'Stop' }
  | { type: 'SetNLevel'; nLevel: NLevel }
  | { type: 'HideStimulus' }
  | { type: 'ClearFeedback' }

/** The initial state of the game reducer: idle, N level 2, empty stats. */
export const initialGameState: GameState = {
  phase: 'idle',
  sequence: [],
  trialIndex: 0,
  nLevel: 2,
  audioEnabled: true,
  stats: { pos: { hits: 0, misses: 0, fa: 0 }, snd: { hits: 0, misses: 0, fa: 0 } },
  pressed: { pos: false, snd: false },
  feedback: null,
  trialEvaluated: false,
  stimulusVisible: false,
  bestClearedN: 1,
}

/**
 * Pure reducer for one Dual N-Back block. Returns the next state for a
 * given action, or the same state object when the action does not apply
 * in the current phase.
 *
 * @param state the current block state
 * @param action the action to apply
 * @returns the next state, or the input state when the action is ignored
 */
export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'Start':
      if (state.phase !== 'idle' && state.phase !== 'stopped' && state.phase !== 'complete') {
        return state
      }
      return {
        ...state,
        phase: 'running',
        sequence: action.sequence,
        trialIndex: 0,
        audioEnabled: action.audioEnabled,
        stats: { pos: { hits: 0, misses: 0, fa: 0 }, snd: { hits: 0, misses: 0, fa: 0 } },
        pressed: { pos: false, snd: false },
        feedback: null,
        trialEvaluated: false,
        stimulusVisible: true,
      }

    case 'PressPos':
      if (state.phase !== 'running' || state.trialEvaluated) return state
      if (state.pressed.pos) return state
      return { ...state, pressed: { ...state.pressed, pos: true } }

    case 'PressSnd':
      if (state.phase !== 'running' || state.trialEvaluated || !state.audioEnabled) return state
      if (state.pressed.snd) return state
      return { ...state, pressed: { ...state.pressed, snd: true } }

    case 'Evaluate':
      if (state.phase !== 'running' || state.trialEvaluated) return state
      {
        const result = evaluateTrial(
          state.sequence,
          state.trialIndex,
          state.nLevel,
          state.pressed,
          state.audioEnabled,
          state.stats,
        )
        const posOutcome = result.outcomes.pos
        let feedback: CellFeedback | null = null
        if (posOutcome === 'hit') feedback = 'hit'
        else if (posOutcome === 'fa' || posOutcome === 'miss') feedback = 'miss'
        return {
          ...state,
          stats: result.stats,
          feedback,
          trialEvaluated: true,
        }
      }

    case 'NextTrial':
      if (state.phase !== 'running' || !state.trialEvaluated) return state
      if (state.trialIndex >= state.sequence.length - 1) {
        const cleared = isBlockCleared(state.stats, state.audioEnabled)
        return {
          ...state,
          phase: 'complete',
          trialIndex: state.trialIndex,
          stimulusVisible: false,
          feedback: null,
          pressed: { pos: false, snd: false },
          trialEvaluated: false,
          bestClearedN: updateBestClearedN(state.bestClearedN, state.nLevel, cleared),
        }
      }
      return {
        ...state,
        trialIndex: state.trialIndex + 1,
        pressed: { pos: false, snd: false },
        feedback: null,
        trialEvaluated: false,
        stimulusVisible: true,
      }

    case 'Stop':
      if (state.phase !== 'running') return state
      return {
        ...state,
        phase: 'stopped',
        trialIndex: 0,
        stimulusVisible: false,
        feedback: null,
        pressed: { pos: false, snd: false },
        trialEvaluated: false,
      }

    case 'SetNLevel':
      if (state.phase === 'running') return state
      return {
        ...state,
        nLevel: action.nLevel,
        phase: 'idle',
        trialIndex: 0,
      }

    case 'HideStimulus':
      if (state.phase !== 'running') return state
      return { ...state, stimulusVisible: false }

    case 'ClearFeedback':
      if (state.feedback === null) return state
      return { ...state, feedback: null }

    default:
      return state
  }
}
