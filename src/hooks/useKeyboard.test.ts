// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { useKeyboard, type UseKeyboardOptions } from './useKeyboard'

let onPosition = vi.fn<() => void>()
let onSound = vi.fn<() => void>()
let onEscape = vi.fn<() => void>()

beforeEach(() => {
  onPosition = vi.fn<() => void>()
  onSound = vi.fn<() => void>()
  onEscape = vi.fn<() => void>()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

function keyDown(
  key: string,
  code: string,
  options: {
    repeat?: boolean
    ctrlKey?: boolean
    metaKey?: boolean
    altKey?: boolean
    shiftKey?: boolean
    cancelable?: boolean
  } = {},
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    code,
    repeat: options.repeat ?? false,
    ctrlKey: options.ctrlKey ?? false,
    metaKey: options.metaKey ?? false,
    altKey: options.altKey ?? false,
    shiftKey: options.shiftKey ?? false,
    cancelable: options.cancelable ?? false,
  })
  act(() => {
    window.dispatchEvent(event)
  })
  return event
}

function renderKeyboard() {
  return renderHook(
    ({ onPosition, onSound, onEscape }: UseKeyboardOptions) =>
      useKeyboard({ onPosition, onSound, onEscape }),
    { initialProps: { onPosition, onSound, onEscape } },
  )
}

describe('useKeyboard', () => {
  it('code KeyA with key a reaches only the position callback', () => {
    renderKeyboard()
    keyDown('a', 'KeyA')
    expect(onPosition).toHaveBeenCalledTimes(1)
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('code KeyA with a non-Latin key reaches only the position callback', () => {
    renderKeyboard()
    keyDown('ф', 'KeyA')
    expect(onPosition).toHaveBeenCalledTimes(1)
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('code KeyL with a non-Latin key reaches only the sound callback', () => {
    renderKeyboard()
    keyDown('д', 'KeyL')
    expect(onSound).toHaveBeenCalledTimes(1)
    expect(onPosition).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('code KeyQ with key a reaches no callback', () => {
    renderKeyboard()
    keyDown('a', 'KeyQ')
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('code KeyK with key l reaches no callback', () => {
    renderKeyboard()
    keyDown('l', 'KeyK')
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('a remapped Escape key reaches only the escape callback', () => {
    renderKeyboard()
    keyDown('Escape', 'CapsLock')
    expect(onEscape).toHaveBeenCalledTimes(1)
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
  })

  it('code Escape with key CapsLock invokes no callback', () => {
    renderKeyboard()
    keyDown('CapsLock', 'Escape')
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('Ctrl held suppresses all callbacks', () => {
    renderKeyboard()
    keyDown('ф', 'KeyA', { ctrlKey: true })
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('Ctrl with KeyL suppresses all callbacks', () => {
    renderKeyboard()
    keyDown('д', 'KeyL', { ctrlKey: true })
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('Ctrl with Escape suppresses all callbacks', () => {
    renderKeyboard()
    keyDown('Escape', 'CapsLock', { ctrlKey: true })
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('Meta held suppresses all callbacks', () => {
    renderKeyboard()
    keyDown('д', 'KeyL', { metaKey: true })
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('Meta with KeyA suppresses all callbacks', () => {
    renderKeyboard()
    keyDown('ф', 'KeyA', { metaKey: true })
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('Meta with Escape suppresses all callbacks', () => {
    renderKeyboard()
    keyDown('Escape', 'CapsLock', { metaKey: true })
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('Alt held suppresses all callbacks, Escape too', () => {
    renderKeyboard()
    keyDown('Escape', 'CapsLock', { altKey: true })
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('Alt with KeyA suppresses all callbacks', () => {
    renderKeyboard()
    keyDown('ф', 'KeyA', { altKey: true })
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('Alt with KeyL suppresses all callbacks', () => {
    renderKeyboard()
    keyDown('д', 'KeyL', { altKey: true })
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('Shift+KeyA with a non-Latin key still reaches the position callback', () => {
    renderKeyboard()
    keyDown('Ф', 'KeyA', { shiftKey: true })
    expect(onPosition).toHaveBeenCalledTimes(1)
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('Shift+KeyL with a non-Latin key still reaches the sound callback', () => {
    renderKeyboard()
    keyDown('Д', 'KeyL', { shiftKey: true })
    expect(onSound).toHaveBeenCalledTimes(1)
    expect(onPosition).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('Shift+Escape still reaches the escape callback', () => {
    renderKeyboard()
    keyDown('Escape', 'CapsLock', { shiftKey: true })
    expect(onEscape).toHaveBeenCalledTimes(1)
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
  })

  it('a repeated KeyA invokes no callback', () => {
    renderKeyboard()
    const event = keyDown('ф', 'KeyA', { repeat: true, cancelable: true })
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })

  it('a repeated KeyL invokes no callback', () => {
    renderKeyboard()
    keyDown('д', 'KeyL', { repeat: true })
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('a repeated Escape invokes no callback', () => {
    renderKeyboard()
    keyDown('Escape', 'CapsLock', { repeat: true })
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('code KeyB with a non-Latin key invokes no callback', () => {
    renderKeyboard()
    const event = keyDown('и', 'KeyB', { cancelable: true })
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })

  it('replaced callbacks are used and the old ones are not', () => {
    const previousPosition = onPosition
    const previousSound = onSound
    const previousEscape = onEscape
    const newOnPosition = vi.fn<() => void>()
    const newOnSound = vi.fn<() => void>()
    const newOnEscape = vi.fn<() => void>()
    const { rerender } = renderKeyboard()
    rerender({ onPosition: newOnPosition, onSound: newOnSound, onEscape: newOnEscape })
    keyDown('ф', 'KeyA')
    keyDown('д', 'KeyL')
    keyDown('Escape', 'CapsLock')
    expect(newOnPosition).toHaveBeenCalledTimes(1)
    expect(newOnSound).toHaveBeenCalledTimes(1)
    expect(newOnEscape).toHaveBeenCalledTimes(1)
    expect(previousPosition).not.toHaveBeenCalled()
    expect(previousSound).not.toHaveBeenCalled()
    expect(previousEscape).not.toHaveBeenCalled()
  })

  it('only the replaced position callback is used', () => {
    const previousPosition = onPosition
    const newOnPosition = vi.fn<() => void>()
    const { rerender } = renderKeyboard()
    rerender({ onPosition: newOnPosition, onSound, onEscape })
    keyDown('ф', 'KeyA')
    expect(newOnPosition).toHaveBeenCalledTimes(1)
    expect(previousPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('only the replaced sound callback is used', () => {
    const previousSound = onSound
    const newOnSound = vi.fn<() => void>()
    const { rerender } = renderKeyboard()
    rerender({ onPosition, onSound: newOnSound, onEscape })
    keyDown('д', 'KeyL')
    expect(newOnSound).toHaveBeenCalledTimes(1)
    expect(previousSound).not.toHaveBeenCalled()
    expect(onPosition).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('only the replaced escape callback is used', () => {
    const previousEscape = onEscape
    const newOnEscape = vi.fn<() => void>()
    const { rerender } = renderKeyboard()
    rerender({ onPosition, onSound, onEscape: newOnEscape })
    keyDown('Escape', 'CapsLock')
    expect(newOnEscape).toHaveBeenCalledTimes(1)
    expect(previousEscape).not.toHaveBeenCalled()
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
  })

  it('a key press after unmount invokes no callback', () => {
    const { unmount } = renderKeyboard()
    unmount()
    keyDown('ф', 'KeyA')
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('one press under StrictMode invokes the callback once', () => {
    renderHook(
      ({ onPosition, onSound, onEscape }: UseKeyboardOptions) =>
        useKeyboard({ onPosition, onSound, onEscape }),
      { initialProps: { onPosition, onSound, onEscape }, reactStrictMode: true },
    )
    keyDown('ф', 'KeyA')
    expect(onPosition).toHaveBeenCalledTimes(1)
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
  })

  it('a cancelable KeyA reports no default prevented', () => {
    renderKeyboard()
    const event = keyDown('ф', 'KeyA', { cancelable: true })
    expect(onPosition).toHaveBeenCalledTimes(1)
    expect(onSound).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })

  it('a cancelable KeyL reports no default prevented', () => {
    renderKeyboard()
    const event = keyDown('д', 'KeyL', { cancelable: true })
    expect(onSound).toHaveBeenCalledTimes(1)
    expect(onPosition).not.toHaveBeenCalled()
    expect(onEscape).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })

  it('a cancelable remapped Escape reports no default prevented', () => {
    renderKeyboard()
    const event = keyDown('Escape', 'CapsLock', { cancelable: true })
    expect(onEscape).toHaveBeenCalledTimes(1)
    expect(onPosition).not.toHaveBeenCalled()
    expect(onSound).not.toHaveBeenCalled()
    expect(event.defaultPrevented).toBe(false)
  })
})
