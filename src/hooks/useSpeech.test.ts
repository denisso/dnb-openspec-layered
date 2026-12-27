// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { useSpeech } from './useSpeech'

type StubVoice = { name: string; lang: string }

let voices: StubVoice[] = []
let lastUtterance: { text: string; voice: StubVoice | null; rate: number; pitch: number } | null =
  null
let calls: string[] = []
let speakSpy: ReturnType<typeof vi.fn>
let cancelSpy: ReturnType<typeof vi.fn>
let win: Record<string, unknown>

beforeEach(() => {
  voices = []
  lastUtterance = null
  calls = []
  win = window as unknown as Record<string, unknown>
  cancelSpy = vi.fn(() => calls.push('stop'))
  const UtteranceStub = function (text: string) {
    return { text, voice: null, rate: 0, pitch: 0 }
  }
  speakSpy = vi.fn(
    (utterance: { text: string; voice: StubVoice | null; rate: number; pitch: number }) => {
      calls.push('speak')
      lastUtterance = { ...utterance }
    },
  )
  win.SpeechSynthesisUtterance = UtteranceStub
  win.speechSynthesis = { getVoices: () => voices, cancel: cancelSpy, speak: speakSpy }
})
afterEach(() => {
  cleanup()
  delete win.SpeechSynthesisUtterance
  delete win.speechSynthesis
  vi.restoreAllMocks()
})

const renderSpeech = (voiceType: 'female' | 'male' = 'female') =>
  renderHook(({ type }) => useSpeech(type), { initialProps: { type: voiceType } })

const lastVoiceName = (): string | null =>
  lastUtterance ? (lastUtterance.voice?.name ?? null) : null

describe('useSpeech', () => {
  it('female list picks Kate although David is listed first', () => {
    voices = [
      { name: 'David', lang: 'en-US' },
      { name: 'Kate', lang: 'en-GB' },
    ]
    const { result } = renderSpeech('female')
    act(() => result.current.speak('K'))
    expect(lastUtterance!.text).toBe('K')
    expect(lastVoiceName()).toBe('Kate')
    expect(lastUtterance!.rate).toBe(1.05)
    expect(lastUtterance!.pitch).toBe(1.18)
  })

  it('speaking "K" produces an utterance with text "K"', () => {
    voices = [{ name: 'Kate', lang: 'en-GB' }]
    const { result } = renderSpeech('female')
    act(() => result.current.speak('K'))
    expect(lastUtterance!.text).toBe('K')
    expect(lastUtterance!.rate).toBe(1.05)
    expect(lastUtterance!.pitch).toBe(1.18)
  })

  it('male list picks David although female Ann is listed first', () => {
    voices = [
      { name: 'female Ann', lang: 'en-US' },
      { name: 'David', lang: 'en-US' },
    ]
    const { result } = renderSpeech('male')
    act(() => result.current.speak('a'))
    expect(lastVoiceName()).toBe('David')
    expect(lastUtterance!.rate).toBe(1.05)
    expect(lastUtterance!.pitch).toBe(0.78)
  })

  it('skips a matching non-English voice', () => {
    voices = [
      { name: 'Daniel', lang: 'fr-FR' },
      { name: 'John', lang: 'en-US' },
    ]
    const { result } = renderSpeech('male')
    act(() => result.current.speak('b'))
    expect(lastVoiceName()).toBe('John')
    expect(lastUtterance!.rate).toBe(1.05)
    expect(lastUtterance!.pitch).toBe(0.78)
  })

  it('never picks a non-English voice listed before an English one', () => {
    voices = [
      { name: 'Anna', lang: 'de-DE' },
      { name: 'John', lang: 'en-US' },
    ]
    const { result } = renderSpeech('female')
    act(() => result.current.speak('c'))
    expect(lastVoiceName()).toBe('John')
    expect(lastUtterance!.rate).toBe(1.05)
    expect(lastUtterance!.pitch).toBe(1.18)
  })

  it('treats an upper-case English lang as English', () => {
    voices = [
      { name: 'Anna', lang: 'de-DE' },
      { name: 'John', lang: 'EN-US' },
    ]
    const { result } = renderSpeech('female')
    act(() => result.current.speak('d'))
    expect(lastVoiceName()).toBe('John')
    expect(lastUtterance!.rate).toBe(1.05)
    expect(lastUtterance!.pitch).toBe(1.18)
  })

  it('picks the first matching voice in list order (John, Mark, David)', () => {
    voices = [
      { name: 'John', lang: 'en-US' },
      { name: 'Mark', lang: 'en-US' },
      { name: 'David', lang: 'en-US' },
    ]
    const { result } = renderSpeech('male')
    act(() => result.current.speak('e'))
    expect(lastVoiceName()).toBe('Mark')
    expect(lastUtterance!.rate).toBe(1.05)
    expect(lastUtterance!.pitch).toBe(0.78)
  })

  it('matches a parenthesized name as a letter run', () => {
    voices = [
      { name: 'John', lang: 'en-US' },
      { name: 'Google (Male)', lang: 'en-US' },
    ]
    const { result } = renderSpeech('male')
    act(() => result.current.speak('f'))
    expect(lastVoiceName()).toBe('Google (Male)')
    expect(lastUtterance!.rate).toBe(1.05)
    expect(lastUtterance!.pitch).toBe(0.78)
  })

  it('does not match Alexandra against the Alex list word', () => {
    voices = [
      { name: 'Alexandra', lang: 'en-US' },
      { name: 'Alex', lang: 'en-US' },
    ]
    const { result } = renderSpeech('male')
    act(() => result.current.speak('g'))
    expect(lastVoiceName()).toBe('Alex')
    expect(lastUtterance!.rate).toBe(1.05)
    expect(lastUtterance!.pitch).toBe(0.78)
  })

  it('sets no voice when there is no match and no English voice', () => {
    voices = [
      { name: 'Anna', lang: 'de-DE' },
      { name: 'Hans', lang: 'de-DE' },
    ]
    const { result } = renderSpeech('male')
    act(() => result.current.speak('h'))
    expect(lastUtterance!.voice).toBeNull()
    expect(lastUtterance!.rate).toBe(1.05)
    expect(lastUtterance!.pitch).toBe(0.78)
  })

  it('still speaks with rate and pitch when the voice list is empty (male)', () => {
    voices = []
    const { result } = renderSpeech('male')
    act(() => result.current.speak('i'))
    expect(speakSpy).toHaveBeenCalledTimes(1)
    expect(lastUtterance!.text).toBe('i')
    expect(lastUtterance!.rate).toBe(1.05)
    expect(lastUtterance!.pitch).toBe(0.78)
  })

  it('records stop, speak, stop, speak in that order for two requests', () => {
    voices = [{ name: 'Kate', lang: 'en-GB' }]
    const { result } = renderSpeech('female')
    act(() => result.current.speak('j'))
    act(() => result.current.speak('k'))
    expect(calls).toEqual(['stop', 'speak', 'stop', 'speak'])
  })

  it('an explicit stop request stops speech once', () => {
    const { result } = renderSpeech('male')
    act(() => result.current.cancel())
    expect(cancelSpy).toHaveBeenCalledTimes(1)
  })

  it('closing raises the stop count by exactly one', () => {
    voices = [{ name: 'Kate', lang: 'en-GB' }]
    const { result } = renderSpeech('female')
    act(() => result.current.speak('l'))
    const before = cancelSpy.mock.calls.length
    cleanup()
    expect(cancelSpy.mock.calls.length).toBe(before + 1)
  })

  it('a missing utterance constructor calls neither stop nor speak', () => {
    delete win.SpeechSynthesisUtterance
    const { result } = renderSpeech('male')
    expect(() => act(() => result.current.speak('m'))).not.toThrow()
    expect(calls).not.toContain('speak')
    expect(calls).not.toContain('stop')
  })

  it('a missing speech synthesis does not throw', () => {
    delete win.speechSynthesis
    const { result } = renderSpeech('female')
    expect(() => act(() => result.current.speak('n'))).not.toThrow()
    expect(() => act(() => result.current.cancel())).not.toThrow()
  })

  it('a throwing speak call does not throw', () => {
    speakSpy.mockImplementation(() => {
      throw new Error('speech')
    })
    const { result } = renderSpeech('male')
    expect(() => act(() => result.current.speak('o'))).not.toThrow()
  })

  it('a throwing stop call does not throw', () => {
    cancelSpy.mockImplementation(() => {
      throw new Error('speech')
    })
    const { result } = renderSpeech('female')
    expect(() => act(() => result.current.cancel())).not.toThrow()
  })

  it('keeps action identity across re-renders', () => {
    const { result, rerender } = renderSpeech('female')
    const speak = result.current.speak
    const cancel = result.current.cancel
    rerender({ type: 'male' })
    expect(result.current.speak).toBe(speak)
    expect(result.current.cancel).toBe(cancel)
  })

  it('uses the latest voice type after a reload', () => {
    voices = [
      { name: 'Kate', lang: 'en-GB' },
      { name: 'David', lang: 'en-US' },
    ]
    const { result, rerender } = renderSpeech('female')
    rerender({ type: 'male' })
    act(() => result.current.speak('p'))
    expect(lastVoiceName()).toBe('David')
    expect(lastUtterance!.rate).toBe(1.05)
    expect(lastUtterance!.pitch).toBe(0.78)
  })

  const femaleNameWords = [
    'female',
    'samantha',
    'victoria',
    'karen',
    'moira',
    'tessa',
    'fiona',
    'kate',
    'susan',
    'zira',
  ] as const
  const maleNameWords = [
    'male',
    'david',
    'mark',
    'daniel',
    'alex',
    'george',
    'arthur',
    'fred',
    'james',
  ] as const

  it.each(femaleNameWords)('female list picks a voice named "%s"', (word) => {
    voices = [
      { name: 'John', lang: 'en-US' },
      { name: word, lang: 'en-US' },
    ]
    const { result } = renderSpeech('female')
    act(() => result.current.speak('x'))
    expect(lastVoiceName()).toBe(word)
  })

  it.each(maleNameWords)('male list picks a voice named "%s"', (word) => {
    voices = [
      { name: 'John', lang: 'en-US' },
      { name: word, lang: 'en-US' },
    ]
    const { result } = renderSpeech('male')
    act(() => result.current.speak('x'))
    expect(lastVoiceName()).toBe(word)
  })
})
