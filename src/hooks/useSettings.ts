import { useEffect, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { parseSettings } from '../domain/settings'
import type { GameSettings } from '../domain/types'

const SETTINGS_KEY = 'dualNBackSettings'

const readStoredSettings = (): GameSettings => {
  try {
    return parseSettings(window.localStorage.getItem(SETTINGS_KEY))
  } catch {
    return parseSettings(null)
  }
}

/**
 * Load settings from storage once on open and persist them on open and every
 * change.
 *
 * Storage is read only in the lazy initializer, so it is read once per mount.
 * Storage may be unavailable: a getItem error yields the domain defaults, and
 * a setItem error is ignored. Parsing is delegated to parseSettings.
 *
 * @returns the current settings and a setter that persists every change.
 */
export const useSettings = (): {
  settings: GameSettings
  setSettings: Dispatch<SetStateAction<GameSettings>>
} => {
  const [settings, setSettings] = useState<GameSettings>(readStoredSettings)
  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
    } catch {
      // Ignore storage write errors.
    }
  }, [settings])
  return { settings, setSettings }
}
