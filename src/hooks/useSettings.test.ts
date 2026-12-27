// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, renderHook, act } from '@testing-library/react'
import React from 'react'
import { useSettings } from './useSettings'
import type { GameSettings } from '../domain/types'

const KEY = 'dualNBackSettings'
const defaults: GameSettings = {
  audioEnabled: true,
  visualHints: false,
  letterSetSize: 5,
  voiceType: 'female',
  sessionLength: 20,
}

const strictWrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(React.StrictMode, null, children)

const storedValue = (): string | null => window.localStorage.getItem(KEY)

beforeEach(() => {
  window.localStorage.clear()
  vi.restoreAllMocks()
})
afterEach(() => {
  cleanup()
})

describe('useSettings', () => {
  it('returns a non-default stored settings object as-is', () => {
    window.localStorage.setItem(
      KEY,
      JSON.stringify({
        audioEnabled: false,
        visualHints: true,
        letterSetSize: 9,
        voiceType: 'male',
        sessionLength: 60,
      }),
    )
    const { result } = renderHook(() => useSettings())
    expect(result.current.settings).toEqual({
      audioEnabled: false,
      visualHints: true,
      letterSetSize: 9,
      voiceType: 'male',
      sessionLength: 60,
    })
  })

  it('loads string-number fields as the full default object', () => {
    window.localStorage.setItem(KEY, JSON.stringify({ letterSetSize: '9', sessionLength: '60' }))
    const { result } = renderHook(() => useSettings())
    expect(result.current.settings).toEqual(defaults)
  })

  it('loads defaults for invalid stored JSON', () => {
    window.localStorage.setItem(KEY, 'not json')
    const { result } = renderHook(() => useSettings())
    expect(result.current.settings).toEqual(defaults)
  })

  it('loads defaults when the key is missing', () => {
    const { result } = renderHook(() => useSettings())
    expect(result.current.settings).toEqual(defaults)
  })

  it('reads storage only on open: a later load makes no getItem call', () => {
    window.localStorage.setItem(KEY, JSON.stringify({ ...defaults, sessionLength: 60 }))
    const spy = vi.spyOn(Storage.prototype, 'getItem')
    const { result, rerender } = renderHook(() => useSettings())
    expect(result.current.settings).toEqual({ ...defaults, sessionLength: 60 })
    expect(spy).toHaveBeenCalledTimes(1)
    rerender()
    expect(result.current.settings).toEqual({ ...defaults, sessionLength: 60 })
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('writes the initial value on open', () => {
    renderHook(() => useSettings())
    expect(storedValue()).toBe(JSON.stringify(defaults))
  })

  it('writes a change and it survives a reopen', () => {
    const { result } = renderHook(() => useSettings())
    act(() => {
      result.current.setSettings({ ...defaults, sessionLength: 40 })
    })
    cleanup()
    const { result: again } = renderHook(() => useSettings())
    expect(again.current.settings).toEqual({ ...defaults, sessionLength: 40 })
    expect(JSON.parse(storedValue() as string)).toEqual({ ...defaults, sessionLength: 40 })
  })

  it('ignores a storage write failure without throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage')
    })
    const { result } = renderHook(() => useSettings())
    expect(() =>
      act(() => result.current.setSettings({ ...defaults, sessionLength: 40 })),
    ).not.toThrow()
  })

  it('returns defaults when getItem throws after a non-default seed', () => {
    window.localStorage.setItem(KEY, JSON.stringify({ ...defaults, sessionLength: 60 }))
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage')
    })
    const { result } = renderHook(() => useSettings())
    expect(result.current.settings).toEqual(defaults)
  })

  it('StrictMode open keeps the loaded value and writes the full five-key object', () => {
    window.localStorage.setItem(KEY, JSON.stringify({ ...defaults, sessionLength: 60 }))
    const { result } = renderHook(() => useSettings(), { wrapper: strictWrapper })
    expect(result.current.settings).toEqual({ ...defaults, sessionLength: 60 })
    expect(JSON.parse(storedValue() as string)).toEqual({ ...defaults, sessionLength: 60 })
  })
})
