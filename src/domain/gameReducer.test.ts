import { describe, expect, it } from 'vitest'
import { gameReducer, initialGameState } from './gameReducer'
import type { GameState } from './gameReducer'

const seq = (items: [number, string][]): { pos: number; letter: string }[] =>
  items.map(([pos, letter]) => ({ pos, letter }))

const emptyStats = () => ({
  pos: { hits: 0, misses: 0, fa: 0 },
  snd: { hits: 0, misses: 0, fa: 0 },
})

describe('domain gameReducer', () => {
  describe('Start', () => {
    it('Start from idle with a concrete sequence', () => {
      const state: GameState = { ...initialGameState, nLevel: 2 }
      const next = gameReducer(state, {
        type: 'Start',
        sequence: seq([
          [0, 'A'],
          [1, 'B'],
          [2, 'A'],
        ]),
        audioEnabled: true,
      })
      expect(next.phase).toBe('running')
      expect(next.trialIndex).toBe(0)
      expect(next.stats).toEqual(emptyStats())
      expect(next.pressed).toEqual({ pos: false, snd: false })
      expect(next.feedback).toBeNull()
      expect(next.trialEvaluated).toBe(false)
      expect(next.stimulusVisible).toBe(true)
      expect(next.nLevel).toBe(2)
    })

    it('Start from stopped overwrites prior stats', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'stopped',
        stats: { pos: { hits: 3, misses: 1, fa: 0 }, snd: { hits: 0, misses: 0, fa: 0 } },
      }
      const next = gameReducer(state, {
        type: 'Start',
        sequence: seq([
          [3, 'C'],
          [4, 'D'],
        ]),
        audioEnabled: false,
      })
      expect(next.phase).toBe('running')
      expect(next.stats).toEqual(emptyStats())
      expect(next.trialIndex).toBe(0)
    })

    it('Start from complete is accepted', () => {
      const state: GameState = { ...initialGameState, phase: 'complete' }
      const next = gameReducer(state, {
        type: 'Start',
        sequence: seq([
          [0, 'A'],
          [1, 'B'],
        ]),
        audioEnabled: true,
      })
      expect(next.phase).toBe('running')
      expect(next.trialIndex).toBe(0)
    })

    it('Start during running is ignored and returns the same state', () => {
      const state: GameState = { ...initialGameState, phase: 'running' }
      const next = gameReducer(state, {
        type: 'Start',
        sequence: seq([[0, 'A']]),
        audioEnabled: true,
      })
      expect(next).toBe(state)
    })

    it('Start from complete with audio off resets a dirty state', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'complete',
        trialIndex: 1,
        audioEnabled: true,
        pressed: { pos: true, snd: true },
        feedback: 'hit',
        trialEvaluated: true,
        sequence: seq([[0, 'A']]),
      }
      const next = gameReducer(state, {
        type: 'Start',
        sequence: seq([
          [0, 'A'],
          [1, 'B'],
        ]),
        audioEnabled: false,
      })
      expect(next).toEqual({
        ...initialGameState,
        phase: 'running',
        trialIndex: 0,
        audioEnabled: false,
        sequence: seq([
          [0, 'A'],
          [1, 'B'],
        ]),
        pressed: { pos: false, snd: false },
        feedback: null,
        trialEvaluated: false,
        stimulusVisible: true,
        stats: emptyStats(),
      })
    })
  })

  describe('presses', () => {
    it('PressPos accepted while running before evaluation', () => {
      const state: GameState = { ...initialGameState, phase: 'running' }
      const next = gameReducer(state, { type: 'PressPos' })
      expect(next.pressed.pos).toBe(true)
    })

    it('second PressPos in the same trial is ignored', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        pressed: { pos: true, snd: false },
      }
      const next = gameReducer(state, { type: 'PressPos' })
      expect(next).toBe(state)
    })

    it('PressSnd accepted while running before evaluation with audio on', () => {
      const state: GameState = { ...initialGameState, phase: 'running', audioEnabled: true }
      const next = gameReducer(state, { type: 'PressSnd' })
      expect(next.pressed.snd).toBe(true)
    })

    it('PressSnd with audio off is ignored', () => {
      const state: GameState = { ...initialGameState, phase: 'running', audioEnabled: false }
      const next = gameReducer(state, { type: 'PressSnd' })
      expect(next).toBe(state)
      expect(next.pressed.snd).toBe(false)
    })

    it('press after Evaluate is ignored', () => {
      const state: GameState = { ...initialGameState, phase: 'running', trialEvaluated: true }
      const next = gameReducer(state, { type: 'PressPos' })
      expect(next).toBe(state)
      expect(next.pressed.pos).toBe(false)
    })

    it('press in idle is ignored', () => {
      const state: GameState = { ...initialGameState, phase: 'idle' }
      const next = gameReducer(state, { type: 'PressPos' })
      expect(next).toBe(state)
    })

    it('PressSnd in idle returns the same object', () => {
      const state: GameState = { ...initialGameState, phase: 'idle' }
      const next = gameReducer(state, { type: 'PressSnd' })
      expect(next).toBe(state)
    })

    it('PressSnd after Evaluate returns the same object', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        trialEvaluated: true,
        audioEnabled: true,
      }
      const next = gameReducer(state, { type: 'PressSnd' })
      expect(next).toBe(state)
    })

    it('PressSnd when snd is already pressed returns the same object', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        audioEnabled: true,
        pressed: { pos: false, snd: true },
      }
      const next = gameReducer(state, { type: 'PressSnd' })
      expect(next).toBe(state)
    })
  })

  describe('Evaluate', () => {
    it('hit produces "hit" feedback', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        sequence: seq([
          [0, 'A'],
          [0, 'A'],
        ]),
        trialIndex: 1,
        nLevel: 1,
        pressed: { pos: true, snd: false },
      }
      const next = gameReducer(state, { type: 'Evaluate' })
      expect(next.feedback).toBe('hit')
      expect(next.stats.pos.hits).toBe(1)
      expect(next.trialEvaluated).toBe(true)
    })

    it('fa produces "miss" feedback', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        sequence: seq([
          [0, 'A'],
          [1, 'B'],
        ]),
        trialIndex: 1,
        nLevel: 1,
        pressed: { pos: true, snd: false },
      }
      const next = gameReducer(state, { type: 'Evaluate' })
      expect(next.feedback).toBe('miss')
      expect(next.stats.pos.fa).toBe(1)
      expect(next.trialEvaluated).toBe(true)
    })

    it('miss produces "miss" feedback', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        sequence: seq([
          [0, 'A'],
          [0, 'A'],
        ]),
        trialIndex: 1,
        nLevel: 1,
        pressed: { pos: false, snd: false },
      }
      const next = gameReducer(state, { type: 'Evaluate' })
      expect(next.feedback).toBe('miss')
      expect(next.stats.pos.misses).toBe(1)
      expect(next.trialEvaluated).toBe(true)
    })

    it('none produces no feedback', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        sequence: seq([
          [0, 'A'],
          [1, 'B'],
        ]),
        trialIndex: 1,
        nLevel: 1,
        pressed: { pos: false, snd: false },
      }
      const next = gameReducer(state, { type: 'Evaluate' })
      expect(next.feedback).toBeNull()
      expect(next.stats.pos).toEqual({ hits: 0, misses: 0, fa: 0 })
      expect(next.trialEvaluated).toBe(true)
    })

    it('nLevel 2, pos match at index 2 produces hit', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        sequence: seq([
          [0, 'A'],
          [1, 'B'],
          [0, 'C'],
        ]),
        trialIndex: 2,
        nLevel: 2,
        pressed: { pos: true, snd: false },
      }
      const next = gameReducer(state, { type: 'Evaluate' })
      expect(next.feedback).toBe('hit')
      expect(next.stats.pos.hits).toBe(1)
      expect(next.trialEvaluated).toBe(true)
    })

    it('nLevel 1, snd match at index 1 increments snd hits and leaves feedback null', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        sequence: seq([
          [0, 'A'],
          [1, 'A'],
        ]),
        trialIndex: 1,
        nLevel: 1,
        audioEnabled: true,
        pressed: { pos: false, snd: true },
      }
      const next = gameReducer(state, { type: 'Evaluate' })
      expect(next.stats.snd.hits).toBe(1)
      expect(next.feedback).toBeNull()
      expect(next.trialEvaluated).toBe(true)
    })

    it('audio off, Evaluate leaves snd stats empty', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        sequence: seq([
          [0, 'A'],
          [1, 'A'],
        ]),
        trialIndex: 1,
        nLevel: 1,
        audioEnabled: false,
        pressed: { pos: false, snd: true },
      }
      const next = gameReducer(state, { type: 'Evaluate' })
      expect(next.stats.snd).toEqual({ hits: 0, misses: 0, fa: 0 })
      expect(next.feedback).toBeNull()
      expect(next.trialEvaluated).toBe(true)
    })

    it('Evaluate after the trial was already evaluated is ignored', () => {
      const state: GameState = { ...initialGameState, phase: 'running', trialEvaluated: true }
      const next = gameReducer(state, { type: 'Evaluate' })
      expect(next).toBe(state)
    })

    it('Evaluate outside running is ignored', () => {
      const state: GameState = { ...initialGameState, phase: 'idle' }
      const next = gameReducer(state, { type: 'Evaluate' })
      expect(next).toBe(state)
    })
  })

  describe('NextTrial', () => {
    it('NextTrial after evaluate moves to the next index and shows the stimulus', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        sequence: seq([
          [0, 'A'],
          [1, 'B'],
          [2, 'C'],
        ]),
        trialIndex: 0,
        trialEvaluated: true,
        stimulusVisible: false,
      }
      const next = gameReducer(state, { type: 'NextTrial' })
      expect(next.trialIndex).toBe(1)
      expect(next.pressed).toEqual({ pos: false, snd: false })
      expect(next.feedback).toBeNull()
      expect(next.trialEvaluated).toBe(false)
      expect(next.stimulusVisible).toBe(true)
    })

    it('NextTrial before evaluate is ignored', () => {
      const state: GameState = { ...initialGameState, phase: 'running', trialEvaluated: false }
      const next = gameReducer(state, { type: 'NextTrial' })
      expect(next).toBe(state)
    })

    it('NextTrial outside running is ignored', () => {
      const state: GameState = { ...initialGameState, phase: 'idle' }
      const next = gameReducer(state, { type: 'NextTrial' })
      expect(next).toBe(state)
    })

    it('NextTrial in stopped with trialEvaluated true returns the same object', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'stopped',
        trialEvaluated: true,
      }
      const next = gameReducer(state, { type: 'NextTrial' })
      expect(next).toBe(state)
    })

    it('NextTrial to the next index clears feedback "hit"', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        sequence: seq([
          [0, 'A'],
          [1, 'B'],
          [2, 'C'],
        ]),
        trialIndex: 0,
        trialEvaluated: true,
        feedback: 'hit',
        pressed: { pos: true, snd: false },
      }
      const next = gameReducer(state, { type: 'NextTrial' })
      expect(next.trialIndex).toBe(1)
      expect(next.feedback).toBeNull()
      expect(next.pressed).toEqual({ pos: false, snd: false })
      expect(next.trialEvaluated).toBe(false)
      expect(next.stimulusVisible).toBe(true)
    })

    it('NextTrial on the last trial completes the block', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        sequence: seq([
          [0, 'A'],
          [1, 'B'],
        ]),
        trialIndex: 1,
        trialEvaluated: true,
        stimulusVisible: true,
        feedback: 'hit',
        pressed: { pos: true, snd: false },
      }
      const next = gameReducer(state, { type: 'NextTrial' })
      expect(next.phase).toBe('complete')
      expect(next.trialIndex).toBe(1)
      expect(next.stimulusVisible).toBe(false)
      expect(next.feedback).toBeNull()
      expect(next.pressed).toEqual({ pos: false, snd: false })
      expect(next.trialEvaluated).toBe(false)
    })

    it('completion with a cleared block raises best N', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        sequence: seq([[0, 'A']]),
        trialIndex: 0,
        trialEvaluated: true,
        stats: { pos: { hits: 4, misses: 1, fa: 0 }, snd: { hits: 4, misses: 1, fa: 0 } },
        audioEnabled: true,
        nLevel: 3,
        bestClearedN: 2,
      }
      const next = gameReducer(state, { type: 'NextTrial' })
      expect(next.phase).toBe('complete')
      expect(next.bestClearedN).toBe(3)
    })

    it('completion with a failed block does not raise best N', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        sequence: seq([[0, 'A']]),
        trialIndex: 0,
        trialEvaluated: true,
        stats: { pos: { hits: 3, misses: 8, fa: 0 }, snd: { hits: 0, misses: 0, fa: 0 } },
        audioEnabled: true,
        nLevel: 3,
        bestClearedN: 2,
      }
      const next = gameReducer(state, { type: 'NextTrial' })
      expect(next.phase).toBe('complete')
      expect(next.bestClearedN).toBe(2)
    })

    it('a block started with audio off is cleared by position only and snd stats stay empty', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        sequence: seq([[0, 'A']]),
        trialIndex: 0,
        trialEvaluated: true,
        audioEnabled: false,
        stats: { pos: { hits: 4, misses: 1, fa: 0 }, snd: { hits: 0, misses: 0, fa: 5 } },
        nLevel: 2,
        bestClearedN: 1,
      }
      const next = gameReducer(state, { type: 'NextTrial' })
      expect(next.phase).toBe('complete')
      expect(next.bestClearedN).toBe(2)
      expect(next.stats.snd).toEqual({ hits: 0, misses: 0, fa: 5 })
    })

    it('full action series from initialGameState', () => {
      let state = gameReducer(initialGameState, { type: 'SetNLevel', nLevel: 1 })
      state = gameReducer(state, {
        type: 'Start',
        sequence: seq([
          [0, 'A'],
          [0, 'B'],
          [0, 'B'],
        ]),
        audioEnabled: true,
      })
      state = gameReducer(state, { type: 'Evaluate' })
      state = gameReducer(state, { type: 'NextTrial' })
      expect(state.stimulusVisible).toBe(true)
      expect(state.trialIndex).toBe(1)
      state = gameReducer(state, { type: 'PressPos' })
      state = gameReducer(state, { type: 'Evaluate' })
      state = gameReducer(state, { type: 'NextTrial' })
      state = gameReducer(state, { type: 'PressSnd' })
      state = gameReducer(state, { type: 'Evaluate' })
      state = gameReducer(state, { type: 'NextTrial' })
      expect(state.phase).toBe('complete')
      expect(state.stats.pos).toEqual({ hits: 1, misses: 1, fa: 0 })
      expect(state.stats.snd).toEqual({ hits: 1, misses: 0, fa: 0 })
      expect(state.bestClearedN).toBe(1)
    })
  })

  describe('Stop', () => {
    it('Stop from running', () => {
      const state: GameState = {
        ...initialGameState,
        phase: 'running',
        trialIndex: 3,
        stimulusVisible: true,
        feedback: 'hit',
        pressed: { pos: true, snd: false },
        trialEvaluated: true,
      }
      const next = gameReducer(state, { type: 'Stop' })
      expect(next.phase).toBe('stopped')
      expect(next.trialIndex).toBe(0)
      expect(next.stimulusVisible).toBe(false)
      expect(next.feedback).toBeNull()
      expect(next.pressed.pos).toBe(false)
      expect(next.trialEvaluated).toBe(false)
    })

    it('Stop preserves bestClearedN', () => {
      const state: GameState = { ...initialGameState, phase: 'running', bestClearedN: 3 }
      const next = gameReducer(state, { type: 'Stop' })
      expect(next.bestClearedN).toBe(3)
    })

    it('Stop outside running is ignored', () => {
      const state: GameState = { ...initialGameState, phase: 'complete' }
      const next = gameReducer(state, { type: 'Stop' })
      expect(next).toBe(state)
    })
  })

  describe('SetNLevel', () => {
    it('SetNLevel from idle', () => {
      const state: GameState = { ...initialGameState, phase: 'idle', trialIndex: 0 }
      const next = gameReducer(state, { type: 'SetNLevel', nLevel: 3 })
      expect(next.nLevel).toBe(3)
      expect(next.phase).toBe('idle')
      expect(next.trialIndex).toBe(0)
    })

    it('SetNLevel from stopped resets trial index', () => {
      const state: GameState = { ...initialGameState, phase: 'stopped', trialIndex: 5 }
      const next = gameReducer(state, { type: 'SetNLevel', nLevel: 4 })
      expect(next.nLevel).toBe(4)
      expect(next.phase).toBe('idle')
      expect(next.trialIndex).toBe(0)
    })

    it('SetNLevel from running is ignored', () => {
      const state: GameState = { ...initialGameState, phase: 'running' }
      const next = gameReducer(state, { type: 'SetNLevel', nLevel: 4 })
      expect(next).toBe(state)
      expect(next.nLevel).toBe(2)
      expect(next.phase).toBe('running')
    })
  })

  describe('HideStimulus and ClearFeedback', () => {
    it('HideStimulus hides the stimulus', () => {
      const state: GameState = { ...initialGameState, phase: 'running', stimulusVisible: true }
      const next = gameReducer(state, { type: 'HideStimulus' })
      expect(next.stimulusVisible).toBe(false)
    })

    it('HideStimulus outside running is ignored', () => {
      const state: GameState = { ...initialGameState, phase: 'idle' }
      const next = gameReducer(state, { type: 'HideStimulus' })
      expect(next).toBe(state)
    })

    it('ClearFeedback removes the feedback', () => {
      const state: GameState = { ...initialGameState, feedback: 'hit' }
      const next = gameReducer(state, { type: 'ClearFeedback' })
      expect(next.feedback).toBeNull()
    })

    it('ClearFeedback with no feedback is ignored', () => {
      const state: GameState = { ...initialGameState, feedback: null }
      const next = gameReducer(state, { type: 'ClearFeedback' })
      expect(next).toBe(state)
    })
  })

  describe('ignored actions return the same object', () => {
    it('every ignored action returns the same object', () => {
      const running = { ...initialGameState, phase: 'running' as const }
      const runningNoAudio = { ...initialGameState, phase: 'running' as const, audioEnabled: false }
      const idle = { ...initialGameState, phase: 'idle' as const }
      const complete = { ...initialGameState, phase: 'complete' as const }

      expect(gameReducer(running, { type: 'Start', sequence: [], audioEnabled: true })).toBe(
        running,
      )
      expect(gameReducer(idle, { type: 'PressPos' })).toBe(idle)
      expect(gameReducer(runningNoAudio, { type: 'PressSnd' })).toBe(runningNoAudio)
      expect(gameReducer(idle, { type: 'Evaluate' })).toBe(idle)
      expect(gameReducer(idle, { type: 'NextTrial' })).toBe(idle)
      expect(gameReducer(complete, { type: 'Stop' })).toBe(complete)
      expect(gameReducer(running, { type: 'SetNLevel', nLevel: 4 })).toBe(running)
      expect(gameReducer(idle, { type: 'HideStimulus' })).toBe(idle)
      expect(gameReducer(idle, { type: 'ClearFeedback' })).toBe(idle)
    })
  })
})
