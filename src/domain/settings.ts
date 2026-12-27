import { DEFAULT_SETTINGS } from './constants'
import type { GameSettings, LetterSetSize, NLevel, SessionLength, VoiceType } from './types'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const applyBoolean = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback

const applyLetterSetSize = (value: unknown, fallback: LetterSetSize): LetterSetSize =>
  value === 5 || value === 9 ? value : fallback

const applyVoiceType = (value: unknown, fallback: VoiceType): VoiceType =>
  value === 'female' || value === 'male' ? value : fallback

const applySessionLength = (value: unknown, fallback: SessionLength): SessionLength =>
  value === 20 || value === 40 || value === 60 ? value : fallback

/**
 * Parse a stored settings raw string into a typed GameSettings object.
 *
 * Missing, invalid JSON or non-object input yields the defaults. Each field
 * is validated on its own and an invalid field falls back to its default.
 * Unknown keys are dropped. The result is always a fresh object, never the
 * module-level DEFAULT_SETTINGS, and the call never throws.
 *
 * @param raw the stored raw string, or null when absent.
 * @returns a fresh GameSettings object.
 */
export function parseSettings(raw: string | null): GameSettings {
  const defaults = { ...DEFAULT_SETTINGS }
  let parsed: unknown
  try {
    parsed = raw === null ? null : JSON.parse(raw)
  } catch {
    return defaults
  }
  if (!isRecord(parsed)) return defaults
  return {
    audioEnabled: applyBoolean(parsed.audioEnabled, defaults.audioEnabled),
    visualHints: applyBoolean(parsed.visualHints, defaults.visualHints),
    letterSetSize: applyLetterSetSize(parsed.letterSetSize, defaults.letterSetSize),
    voiceType: applyVoiceType(parsed.voiceType, defaults.voiceType),
    sessionLength: applySessionLength(parsed.sessionLength, defaults.sessionLength),
  }
}

/**
 * Parse a stored best-cleared-N raw string into an NLevel.
 *
 * Accepts exactly the strings "1" to "4"; any other value returns 1. Unlike
 * the reference's parseInt this rejects values like "2abc". Never throws.
 *
 * @param raw the stored raw string, or null when absent.
 * @returns the parsed NLevel, or 1 for any non-matching value.
 */
export function parseBestClearedN(raw: string | null): NLevel {
  return raw === '1' ? 1 : raw === '2' ? 2 : raw === '3' ? 3 : raw === '4' ? 4 : 1
}
