import { useEffect, useLayoutEffect, useRef } from 'react'

/** Callbacks the caller wants invoked for the matched keys. */
export interface UseKeyboardOptions {
  /** Invoked when the physical KeyA key is pressed, on any layout. */
  onPosition: () => void
  /** Invoked when the physical KeyL key is pressed, on any layout. */
  onSound: () => void
  /** Invoked when the Escape key is pressed, including when remapped. */
  onEscape: () => void
}

/**
 * Route window keydown presses to the caller's callbacks while mounted.
 *
 * The physical keys KeyA and KeyL (event.code) invoke onPosition and
 * onSound on any keyboard layout; the Escape key (event.key) invokes
 * onEscape, so a remapped Escape still works. Ctrl, Meta or Alt held
 * suppresses every callback, Shift does not, and auto-repeat events are
 * ignored. The latest callbacks are used after the caller changes them;
 * the listener is removed on unmount and no preventDefault is called.
 *
 * @param options the callbacks routed to the matched keys.
 */
export function useKeyboard({ onPosition, onSound, onEscape }: UseKeyboardOptions): void {
  const onPositionRef = useRef(onPosition)
  const onSoundRef = useRef(onSound)
  const onEscapeRef = useRef(onEscape)

  useLayoutEffect(() => {
    onPositionRef.current = onPosition
    onSoundRef.current = onSound
    onEscapeRef.current = onEscape
  }, [onPosition, onSound, onEscape])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (event.code === 'KeyA') {
        onPositionRef.current()
      } else if (event.code === 'KeyL') {
        onSoundRef.current()
      } else if (event.key === 'Escape') {
        onEscapeRef.current()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])
}
