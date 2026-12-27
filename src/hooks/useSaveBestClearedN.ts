import { useEffect } from 'react'
import { parseBestClearedN } from '../domain/settings'
import type { NLevel } from '../domain/types'

const BEST_N_KEY = 'dualNBackBestN'

/**
 * Read the stored best cleared N from storage on every call.
 *
 * The value is parsed with parseBestClearedN (exactly "1".."4", otherwise 1).
 * A getItem error returns 1. No caching: every call reads storage.
 *
 * @returns the parsed best cleared N, or 1 when unavailable or invalid.
 */
export const readStoredBestClearedN = (): NLevel => {
  try {
    return parseBestClearedN(window.localStorage.getItem(BEST_N_KEY))
  } catch {
    return 1
  }
}

/**
 * Persist a best cleared N value on open and whenever it changes.
 *
 * The given value is written as its plain string under the best-N key; it is
 * never compared with the stored value. A setItem error is ignored. The hook
 * holds no state and returns void.
 *
 * @param value the best cleared N to persist.
 */
export const useSaveBestClearedN = (value: NLevel): void => {
  useEffect(() => {
    try {
      window.localStorage.setItem(BEST_N_KEY, String(value))
    } catch {
      // Ignore storage write errors.
    }
  }, [value])
}
