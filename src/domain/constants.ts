import type { GameSettings, IntervalMs, NLevel, SessionLength } from './types'

export const N_LEVELS: readonly NLevel[] = [1, 2, 3, 4]

export const SPEED_OPTIONS: readonly IntervalMs[] = [2500, 2000, 1500]

export const SESSION_LENGTH_OPTIONS: readonly SessionLength[] = [20, 40, 60]

export const LETTERS_5: readonly string[] = ['A', 'B', 'C', 'G', 'K']

export const LETTERS_9: readonly string[] = ['A', 'B', 'C', 'G', 'K', 'L', 'M', 'R', 'T']

export const DEFAULT_SETTINGS: GameSettings = {
  audioEnabled: true,
  visualHints: false,
  letterSetSize: 5,
  voiceType: 'female',
  sessionLength: 20,
}
