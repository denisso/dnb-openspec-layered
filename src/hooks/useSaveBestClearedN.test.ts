// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { cleanup, renderHook, act } from '@testing-library/react'
import React from 'react'
import { readStoredBestClearedN, useSaveBestClearedN } from './useSaveBestClearedN'
import type { NLevel } from '../domain/types'

const KEY = 'dualNBackBestN'

const strictWrapper = ({ children }: { children: React.ReactNode }) =>
  React.createElement(React.StrictMode, null, children)

beforeEach(() => {
  window.localStorage.clear()
  vi.restoreAllMocks()
})
afterEach(() => {
  cleanup()
})

describe('readStoredBestClearedN', () => {
  it('reads a stored "3" as 3', () => {
    window.localStorage.setItem(KEY, '3')
    expect(readStoredBestClearedN()).toBe(3)
  })

  it('reads a stored "2abc" as 1', () => {
    window.localStorage.setItem(KEY, '2abc')
    expect(readStoredBestClearedN()).toBe(1)
  })

  it('reads 1 when the key is missing', () => {
    expect(readStoredBestClearedN()).toBe(1)
  })

  it('reads 1 when getItem throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage')
    })
    expect(readStoredBestClearedN()).toBe(1)
  })

  it('reads storage on every call', () => {
    window.localStorage.setItem(KEY, '4')
    const spy = vi.spyOn(Storage.prototype, 'getItem')
    readStoredBestClearedN()
    readStoredBestClearedN()
    expect(spy).toHaveBeenCalledTimes(2)
  })
})

describe('useSaveBestClearedN', () => {
  it('writes "3" on open when storage is empty', () => {
    renderHook(() => useSaveBestClearedN(3))
    expect(window.localStorage.getItem(KEY)).toBe('3')
  })

  it('overwrites a stored "4" with "2"', () => {
    window.localStorage.setItem(KEY, '4')
    renderHook(() => useSaveBestClearedN(2))
    expect(window.localStorage.getItem(KEY)).toBe('2')
  })

  it('overwrites a stored "4" with "1"', () => {
    window.localStorage.setItem(KEY, '4')
    renderHook(() => useSaveBestClearedN(1))
    expect(window.localStorage.getItem(KEY)).toBe('1')
  })

  it('writes a value change from 2 to 4 as "4"', () => {
    const { rerender } = renderHook(({ value }) => useSaveBestClearedN(value), {
      initialProps: { value: 2 as NLevel },
    })
    expect(window.localStorage.getItem(KEY)).toBe('2')
    act(() => rerender({ value: 4 as NLevel }))
    expect(window.localStorage.getItem(KEY)).toBe('4')
  })

  it('ignores a storage write failure without throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage')
    })
    const { rerender } = renderHook(({ value }) => useSaveBestClearedN(value), {
      initialProps: { value: 2 as NLevel },
    })
    expect(() => act(() => rerender({ value: 4 as NLevel }))).not.toThrow()
  })

  it('StrictMode open/save of "4" overwrites a stored "2"', () => {
    window.localStorage.setItem(KEY, '2')
    renderHook(() => useSaveBestClearedN(4), { wrapper: strictWrapper })
    expect(window.localStorage.getItem(KEY)).toBe('4')
    expect(readStoredBestClearedN()).toBe(4)
  })
})
