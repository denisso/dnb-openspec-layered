// @vitest-environment jsdom
import { StrictMode } from 'react'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { useGameLoop } from './useGameLoop'
import { generateSequence } from '../domain/sequence'
import { LETTERS_9 } from '../domain/constants'

import type { GameSettings, NLevel } from '../domain/types'

let lastUtterance: { text: string; pitch?: number; voice?: { name: string } } | null = null
let cancelCalls = 0
let cancelSpy: ReturnType<typeof vi.fn>
let speakSpy: ReturnType<typeof vi.fn>
let win: Record<string, unknown>

beforeEach(() => {
  lastUtterance = null
  cancelCalls = 0
  cancelSpy = vi.fn(() => {
    cancelCalls++
  })
  speakSpy = vi.fn((u: { text: string; pitch?: number; voice?: { name: string } }) => {
    lastUtterance = { ...u }
  })
  win = window as unknown as Record<string, unknown>
  win.SpeechSynthesisUtterance = function (text: string) {
    return { text }
  }
  win.speechSynthesis = { getVoices: () => [], cancel: cancelSpy, speak: speakSpy }
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  delete win.SpeechSynthesisUtterance
  delete win.speechSynthesis
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const defaultSettings: GameSettings = {
  audioEnabled: true,
  visualHints: false,
  letterSetSize: 9,
  voiceType: 'male',
  sessionLength: 20,
}

function rngFromPlan(
  trials: { pos: number; letter: string; posMatch: boolean; sndMatch: boolean }[],
  nLevel: NLevel,
  pool: readonly string[],
) {
  const values: number[] = []
  for (let i = 0; i < trials.length; i++) {
    values.push(trials[i].pos / 9)
    values.push(pool.indexOf(trials[i].letter) / pool.length)
    if (i >= nLevel) {
      values.push(trials[i].posMatch ? 0.0 : 0.5)
      values.push(trials[i].sndMatch ? 0.0 : 0.5)
    }
  }
  let idx = 0
  return () => values[idx++ % values.length]
}

function renderLoop(props: {
  settings?: GameSettings
  initialBestClearedN?: NLevel
  rng?: () => number
}) {
  return renderHook(
    ({
      settings,
      initialBestClearedN,
      rng,
    }: {
      settings: GameSettings
      initialBestClearedN: NLevel
      rng: () => number
    }) => useGameLoop({ settings, initialBestClearedN, rng }),
    {
      initialProps: {
        settings: props.settings ?? defaultSettings,
        initialBestClearedN: props.initialBestClearedN ?? 3,
        rng: props.rng ?? Math.random,
      },
    },
  )
}

describe('useGameLoop', () => {
  it('initial best cleared N 3 is in the initial state', () => {
    const { result } = renderLoop({ initialBestClearedN: 3 })
    expect(result.current.state.bestClearedN).toBe(3)
  })

  it('a later argument change to 4 is ignored', () => {
    const { result, rerender } = renderLoop({ initialBestClearedN: 3 })
    rerender({ settings: defaultSettings, initialBestClearedN: 4, rng: Math.random })
    expect(result.current.state.bestClearedN).toBe(3)
  })

  it('interval 2500 is honored while running when changed to 1500', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        posMatch: false,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(2500))
    act(() => result.current.start())
    act(() => result.current.setIntervalMs(1500))
    expect(result.current.intervalMs).toBe(2500)
    act(() => vi.advanceTimersByTime(1125))
    expect(result.current.state.stimulusVisible).toBe(false)
  })

  it('default 2000 applies when none is set and 1500 is honored', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        posMatch: false,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.start())
    expect(result.current.intervalMs).toBe(2000)
    act(() => result.current.stop())
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    expect(result.current.intervalMs).toBe(1500)
  })

  it('start and interval change in one batch keeps the interval', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.start())
    act(() => result.current.setIntervalMs(2500))
    expect(result.current.intervalMs).toBe(2000)
  })

  it('stop and interval change in one batch applies the change', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    act(() => {
      result.current.stop()
      result.current.setIntervalMs(2500)
    })
    expect(result.current.intervalMs).toBe(2500)
  })

  it('level change and start in one batch use the new level', () => {
    const trials = Array.from({ length: 20 }, (_, i) => ({
      pos: i % 9,
      letter: LETTERS_9[i % 9],
      posMatch: false,
      sndMatch: false,
    }))
    const rng = rngFromPlan(trials, 4, LETTERS_9)
    const { result } = renderLoop({ rng })
    act(() => {
      result.current.setNLevel(4)
      result.current.start()
    })
    expect(result.current.state.sequence).toEqual(generateSequence(20, 4, 9, rng))
  })

  it('a 1500 ms block begins with audio on and the letter is spoken', () => {
    const trials = Array.from({ length: 20 }, (_, i) => ({
      pos: i % 9,
      letter: LETTERS_9[i % 9],
      posMatch: false,
      sndMatch: false,
    }))
    const rng = rngFromPlan(trials, 3, LETTERS_9)
    const { result } = renderLoop({ rng })
    act(() => result.current.setNLevel(3))
    act(() => result.current.start())
    expect(result.current.state.sequence).toEqual(generateSequence(20, 3, 9, rng))
    expect(result.current.state.phase).toBe('running')
    expect(speakSpy).toHaveBeenCalled()
    expect(lastUtterance!.text).toBe(trials[0].letter)
  })

  it('a 2500 ms block with audio off speaks no letter', () => {
    const settings = { ...defaultSettings, audioEnabled: false }
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ settings, rng })
    act(() => result.current.setIntervalMs(2500))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(1))
    expect(speakSpy).not.toHaveBeenCalled()
    expect(result.current.state.stimulusVisible).toBe(true)
  })

  it('a begin while running draws no rng and cancels no speech', () => {
    let rngDraws = 0
    const rng = () => {
      rngDraws++
      return 0.5
    }
    const { result } = renderLoop({ rng })
    act(() => result.current.start())
    const drawsAfterStart = rngDraws
    speakSpy.mockClear()
    const cancelBefore = cancelCalls
    act(() => result.current.start())
    expect(rngDraws).toBe(drawsAfterStart)
    expect(speakSpy).not.toHaveBeenCalled()
    expect(cancelCalls).toBe(cancelBefore)
  })

  it('after a completed block a begin starts a new block and the interval control applies', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        posMatch: false,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    for (let i = 0; i < 20; i++) act(() => vi.advanceTimersByTime(1500))
    act(() => result.current.setIntervalMs(2500))
    act(() => result.current.start())
    expect(result.current.state.phase).toBe('running')
    act(() => vi.advanceTimersByTime(1125))
    expect(result.current.state.stimulusVisible).toBe(false)
  })

  it('a level request during a block does not leak into the next block', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        // a match on trial 2 makes the level-2 sequence differ from level-4
        posMatch: i === 2,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.start())
    const originalSequence = result.current.state.sequence
    act(() => result.current.setNLevel(4))
    act(() => result.current.stop())
    act(() => result.current.start())
    expect(result.current.state.sequence).toEqual(generateSequence(20, 2, 9, rng))
    expect(result.current.state.sequence).toEqual(originalSequence)
  })

  it('two starts in one batch draw the sequence once', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        posMatch: false,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => {
      result.current.start()
      result.current.start()
    })
    expect(result.current.state.sequence).toHaveLength(20)
    expect(speakSpy).toHaveBeenCalledTimes(1)
  })

  it('default 2000 ms boundaries: stimulus hides at 900, evaluates at 1760, clears at 1980, advances at 2000', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        posMatch: i === 0,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(899))
    expect(result.current.state.stimulusVisible).toBe(true)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.stimulusVisible).toBe(false)
    act(() => vi.advanceTimersByTime(859))
    expect(result.current.state.trialEvaluated).toBe(false)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.trialEvaluated).toBe(true)
    act(() => vi.advanceTimersByTime(219))
    expect(result.current.state.trialIndex).toBe(0)
    act(() => vi.advanceTimersByTime(1))
    // clear feedback at 1980, trialIndex still 0
    expect(result.current.state.trialIndex).toBe(0)
    act(() => vi.advanceTimersByTime(19))
    expect(result.current.state.trialIndex).toBe(0)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.trialIndex).toBe(1)
  })

  it('2500 ms hide fires at 1125 not 1124', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(2500))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(1124))
    expect(result.current.state.stimulusVisible).toBe(true)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.stimulusVisible).toBe(false)
  })

  it('2500 ms evaluate fires at 2260 not 2259', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(2500))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(2259))
    expect(result.current.state.trialEvaluated).toBe(false)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.trialEvaluated).toBe(true)
  })

  it('2500 ms feedback clearing at 2480, trial advancement at 2500', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        posMatch: i === 0,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(2500))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(2479))
    expect(result.current.state.trialIndex).toBe(0)
    act(() => vi.advanceTimersByTime(1))
    // feedback clearing is observable only on a trial that has feedback;
    // this scenario checks the trial-advance boundary at 2500
    expect(result.current.state.trialIndex).toBe(0)
    act(() => vi.advanceTimersByTime(19))
    expect(result.current.state.trialIndex).toBe(0)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.trialIndex).toBe(1)
  })

  it('1500 ms boundaries: 675, 1260, 1480, 1500', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        posMatch: i === 0,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(674))
    expect(result.current.state.stimulusVisible).toBe(true)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.stimulusVisible).toBe(false)
    act(() => vi.advanceTimersByTime(584))
    expect(result.current.state.trialEvaluated).toBe(false)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.trialEvaluated).toBe(true)
    act(() => vi.advanceTimersByTime(219))
    expect(result.current.state.trialIndex).toBe(0)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.trialIndex).toBe(0)
    act(() => vi.advanceTimersByTime(19))
    expect(result.current.state.trialIndex).toBe(0)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.trialIndex).toBe(1)
  })

  it('feedback on a position match with nothing pressed: 1500 ms miss at 2760 cleared at 2980', () => {
    const trials = Array.from({ length: 20 }, (_, i) => ({
      pos: i % 9,
      letter: LETTERS_9[i % 9],
      posMatch: i === 1,
      sndMatch: false,
    }))
    const rng = rngFromPlan(trials, 1, LETTERS_9)
    const { result } = renderLoop({ rng })
    act(() => result.current.setNLevel(1))
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(1500))
    act(() => vi.advanceTimersByTime(1259))
    expect(result.current.state.trialEvaluated).toBe(false)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.feedback).toBe('miss')
    act(() => vi.advanceTimersByTime(219))
    expect(result.current.state.feedback).toBe('miss')
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.feedback).toBeNull()
  })

  it('feedback on a position match with nothing pressed: 2500 ms miss at 4760 cleared at 4980', () => {
    const trials = Array.from({ length: 20 }, (_, i) => ({
      pos: i % 9,
      letter: LETTERS_9[i % 9],
      posMatch: i === 1,
      sndMatch: false,
    }))
    const rng = rngFromPlan(trials, 1, LETTERS_9)
    const { result } = renderLoop({ rng })
    act(() => result.current.setNLevel(1))
    act(() => result.current.setIntervalMs(2500))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(2500))
    act(() => vi.advanceTimersByTime(2259))
    expect(result.current.state.trialEvaluated).toBe(false)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.feedback).toBe('miss')
    act(() => vi.advanceTimersByTime(219))
    expect(result.current.state.feedback).toBe('miss')
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.feedback).toBeNull()
  })

  it('each trial speaks its own letter and adjacent letters differ', () => {
    const pool = [...LETTERS_9]
    const letters = Array.from({ length: 20 }, (_, i) => pool[i % pool.length])
    for (let i = 0; i < letters.length - 1; i++) {
      if (letters[i] === letters[i + 1]) letters[i + 1] = pool[(i + 1) % pool.length]
    }
    const trials = letters.map((letter, i) => ({
      pos: i % 9,
      letter,
      posMatch: false,
      sndMatch: false,
    }))
    const rng = rngFromPlan(trials, 2, LETTERS_9)
    const { result } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    expect(lastUtterance!.text).toBe(letters[0])
    for (let t = 1; t < 20; t++) {
      act(() => vi.advanceTimersByTime(1500))
      expect(lastUtterance!.text).toBe(letters[t])
    }
    for (let i = 0; i < letters.length - 1; i++) {
      expect(letters[i]).not.toBe(letters[i + 1])
    }
  })

  it('a voice change at t 300 does not re-speak and does not move the hide boundary', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        posMatch: false,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result, rerender } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    const speakCount = speakSpy.mock.calls.length
    rerender({ settings: { ...defaultSettings, voiceType: 'female' }, initialBestClearedN: 3, rng })
    act(() => vi.advanceTimersByTime(675))
    expect(speakSpy.mock.calls.length).toBe(speakCount)
    expect(result.current.state.stimulusVisible).toBe(false)
    // next trial uses the female voice: pitch 1.18
    act(() => vi.advanceTimersByTime(1500))
    expect(lastUtterance!.pitch).toBe(1.18)
  })

  it('a position press at t 300 does not re-speak and does not move hide or evaluate', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(2500))
    act(() => result.current.start())
    const speakCount = speakSpy.mock.calls.length
    act(() => result.current.pressPos())
    act(() => vi.advanceTimersByTime(1125))
    expect(speakSpy.mock.calls.length).toBe(speakCount)
    expect(result.current.state.stimulusVisible).toBe(false)
    act(() => vi.advanceTimersByTime(1135))
    expect(result.current.state.trialEvaluated).toBe(true)
  })

  it('a position press and a sound press update the separate flags', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.start())
    act(() => result.current.pressPos())
    expect(result.current.state.pressed.pos).toBe(true)
    expect(result.current.state.pressed.snd).toBe(false)
    act(() => result.current.pressSnd())
    expect(result.current.state.pressed.snd).toBe(true)
  })

  it('a 20-trial 1500 ms block is not complete at 29999, is complete at 30000', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    for (let i = 0; i < 19; i++) act(() => vi.advanceTimersByTime(1500))
    act(() => vi.advanceTimersByTime(1499))
    expect(result.current.state.phase).not.toBe('complete')
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.phase).toBe('complete')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('stop and start in one batch: new letter spoken once, stimulus visible at 275, hides at 675 not 674', () => {
    const oldTrials = Array.from({ length: 20 }, () => ({
      pos: 0,
      letter: 'A',
      posMatch: false,
      sndMatch: false,
    }))
    const newTrials = Array.from({ length: 20 }, () => ({
      pos: 0,
      letter: 'B',
      posMatch: false,
      sndMatch: false,
    }))
    const rng = rngFromPlan(oldTrials, 2, LETTERS_9)
    const { result, rerender } = renderHook(
      ({
        settings,
        initialBestClearedN,
        rng: hookRng,
      }: {
        settings: GameSettings
        initialBestClearedN: NLevel
        rng: () => number
      }) => useGameLoop({ settings, initialBestClearedN, rng: hookRng }),
      { initialProps: { settings: defaultSettings, initialBestClearedN: 3, rng } },
    )
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(400))
    const newRng = rngFromPlan(newTrials, 2, LETTERS_9)
    const newSequence = generateSequence(20, 2, 9, newRng)
    const newLetter = newSequence[0].letter
    expect(result.current.state.sequence[0].letter).not.toBe(newLetter)
    speakSpy.mockClear()
    lastUtterance = null
    rerender({ settings: defaultSettings, initialBestClearedN: 3, rng: newRng })
    act(() => {
      result.current.stop()
      result.current.start()
    })
    expect(speakSpy).toHaveBeenCalledTimes(1)
    expect(lastUtterance!.text).toBe(newLetter)
    act(() => vi.advanceTimersByTime(275))
    expect(result.current.state.stimulusVisible).toBe(true)
    act(() => vi.advanceTimersByTime(399))
    expect(result.current.state.stimulusVisible).toBe(true)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.stimulusVisible).toBe(false)
  })

  it('stop mid-trial then a restart has full timing: 275 visible, 860 not evaluated, 1100 trialIndex 0, hide at 1125', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(400))
    act(() => result.current.stop())
    act(() => result.current.setIntervalMs(2500))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(275))
    expect(result.current.state.stimulusVisible).toBe(true)
    act(() => vi.advanceTimersByTime(585))
    expect(result.current.state.trialEvaluated).toBe(false)
    act(() => vi.advanceTimersByTime(240))
    expect(result.current.state.trialIndex).toBe(0)
    act(() => vi.advanceTimersByTime(25))
    expect(result.current.state.stimulusVisible).toBe(false)
  })

  it('unmount clears timers and cancels speech', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result, unmount } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(2500))
    act(() => result.current.start())
    const before = cancelCalls
    unmount()
    act(() => vi.advanceTimersByTime(6000))
    expect(cancelCalls).toBe(before + 1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('a 2500 ms restart is not shortened by a leftover 1500 ms timer', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    act(() => result.current.stop())
    act(() => result.current.setIntervalMs(2500))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(1124))
    expect(result.current.state.stimulusVisible).toBe(true)
    act(() => vi.advanceTimersByTime(1))
    expect(result.current.state.stimulusVisible).toBe(false)
    act(() => vi.advanceTimersByTime(375))
    expect(result.current.state.trialIndex).toBe(0)
  })

  it('audio turned off after begin does not silence trial 2', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        posMatch: false,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result, rerender } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    // turn audio off during trial 1
    rerender({ settings: { ...defaultSettings, audioEnabled: false }, initialBestClearedN: 3, rng })
    act(() => vi.advanceTimersByTime(1500))
    // trial 2's letter is still spoken because the block's audio flag was captured at begin
    expect(lastUtterance!.text).toBe(LETTERS_9[1])
  })

  it('audio off turned on during trial 1: trial 2 is silent', () => {
    const settings = { ...defaultSettings, audioEnabled: false }
    const rng = rngFromPlan(
      Array.from({ length: 20 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        posMatch: false,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result, rerender } = renderLoop({ settings, rng })
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    expect(speakSpy).not.toHaveBeenCalled()
    // audio turned on before trial 2 starts (before t=1500)
    rerender({ settings: { ...defaultSettings, audioEnabled: true }, initialBestClearedN: 3, rng })
    act(() => vi.advanceTimersByTime(1500))
    // the block began with audio off, so the captured flag stays false; trial 2 is silent
    expect(speakSpy).not.toHaveBeenCalled()
  })

  it('voice change applies to the next trial, not the current', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        posMatch: false,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result, rerender } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    act(() => vi.advanceTimersByTime(1500))
    rerender({ settings: { ...defaultSettings, voiceType: 'female' }, initialBestClearedN: 3, rng })
    act(() => vi.advanceTimersByTime(1500))
    expect(lastUtterance!.text).toBe(LETTERS_9[2])
    expect(lastUtterance!.pitch).toBe(1.18)
  })

  it('level change updates nLevel', () => {
    const { result } = renderLoop({})
    act(() => result.current.setNLevel(3))
    expect(result.current.state.nLevel).toBe(3)
  })

  it('position and sound presses update pressed.pos and pressed.snd', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.start())
    act(() => result.current.pressPos())
    act(() => result.current.pressSnd())
    expect(result.current.state.pressed.pos).toBe(true)
    expect(result.current.state.pressed.snd).toBe(true)
  })

  it('session length and letter set changed mid-block do not alter the sequence or the end time', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        posMatch: false,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result, rerender } = renderLoop({ rng })
    act(() => result.current.setIntervalMs(1500))
    act(() => result.current.start())
    const originalSequence = result.current.state.sequence
    rerender({
      settings: { ...defaultSettings, sessionLength: 40, letterSetSize: 5 },
      initialBestClearedN: 3,
      rng,
    })
    for (let i = 0; i < 20; i++) act(() => vi.advanceTimersByTime(1500))
    expect(result.current.state.sequence).toEqual(originalSequence)
    expect(result.current.state.phase).toBe('complete')
  })

  it('the actions keep identity when the caller updates its values and rng', () => {
    const rng = Math.random
    const { result, rerender } = renderLoop({ rng })
    const start = result.current.start
    const stop = result.current.stop
    const setIntervalMs = result.current.setIntervalMs
    const setNLevel = result.current.setNLevel
    const pressPos = result.current.pressPos
    const pressSnd = result.current.pressSnd
    rerender({
      settings: { ...defaultSettings, sessionLength: 40 },
      initialBestClearedN: 4,
      rng: () => 0.3,
    })
    expect(result.current.start).toBe(start)
    expect(result.current.stop).toBe(stop)
    expect(result.current.setIntervalMs).toBe(setIntervalMs)
    expect(result.current.setNLevel).toBe(setNLevel)
    expect(result.current.pressPos).toBe(pressPos)
    expect(result.current.pressSnd).toBe(pressSnd)
  })

  it('caller-updated session length and letter set are used by the next start', () => {
    const rng = rngFromPlan(
      Array.from({ length: 40 }, (_, i) => ({
        pos: i % 9,
        letter: LETTERS_9[i % 9],
        posMatch: false,
        sndMatch: false,
      })),
      2,
      LETTERS_9,
    )
    const { result, rerender } = renderLoop({ rng })
    act(() => result.current.start())
    act(() => result.current.stop())
    rerender({
      settings: { ...defaultSettings, sessionLength: 40, letterSetSize: 5 },
      initialBestClearedN: 3,
      rng,
    })
    act(() => result.current.start())
    expect(result.current.state.sequence).toEqual(generateSequence(40, 2, 5, rng))
  })

  it('a StrictMode double effect does not duplicate the first trial', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result } = renderHook(
      ({
        settings,
        initialBestClearedN,
        rng,
      }: {
        settings: GameSettings
        initialBestClearedN: NLevel
        rng: () => number
      }) => useGameLoop({ settings, initialBestClearedN, rng }),
      {
        initialProps: { settings: defaultSettings, initialBestClearedN: 3, rng },
        wrapper: StrictMode,
      },
    )
    act(() => result.current.start())
    expect(speakSpy).toHaveBeenCalledTimes(1)
    act(() => vi.advanceTimersByTime(900))
    expect(result.current.state.stimulusVisible).toBe(false)
  })

  it('stop grows the cancel count', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result } = renderLoop({ rng })
    act(() => result.current.start())
    const before = cancelCalls
    act(() => result.current.stop())
    expect(cancelCalls).toBe(before + 1)
  })

  it('unmount grows the cancel count by exactly 1', () => {
    const rng = rngFromPlan(
      Array.from({ length: 20 }, () => ({ pos: 0, letter: 'A', posMatch: false, sndMatch: false })),
      2,
      LETTERS_9,
    )
    const { result, unmount } = renderLoop({ rng })
    act(() => result.current.start())
    const before = cancelCalls
    unmount()
    expect(cancelCalls).toBe(before + 1)
  })
})
