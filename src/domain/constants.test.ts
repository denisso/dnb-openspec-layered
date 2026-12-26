import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SETTINGS,
  LETTERS_5,
  LETTERS_9,
  N_LEVELS,
  SESSION_LENGTH_OPTIONS,
  SPEED_OPTIONS,
} from './constants'

describe('domain constants', () => {
  it('N_LEVELS is exactly 1, 2, 3, 4 in ascending order', () => {
    expect(N_LEVELS).toEqual([1, 2, 3, 4])
  })

  it('SPEED_OPTIONS is exactly 2500, 2000, 1500 in descending order', () => {
    expect(SPEED_OPTIONS).toEqual([2500, 2000, 1500])
  })

  it('SESSION_LENGTH_OPTIONS is exactly 20, 40, 60 in ascending order', () => {
    expect(SESSION_LENGTH_OPTIONS).toEqual([20, 40, 60])
  })

  it('LETTERS_5 is exactly A, B, C, G, K in this order', () => {
    expect(LETTERS_5).toEqual(['A', 'B', 'C', 'G', 'K'])
  })

  it('LETTERS_9 is exactly A, B, C, G, K, L, M, R, T in this order', () => {
    expect(LETTERS_9).toEqual(['A', 'B', 'C', 'G', 'K', 'L', 'M', 'R', 'T'])
  })

  describe('DEFAULT_SETTINGS', () => {
    it('audioEnabled is true (boolean)', () => {
      expect(DEFAULT_SETTINGS.audioEnabled).toBe(true)
      expect(typeof DEFAULT_SETTINGS.audioEnabled).toBe('boolean')
    })

    it('visualHints is false (boolean)', () => {
      expect(DEFAULT_SETTINGS.visualHints).toBe(false)
      expect(typeof DEFAULT_SETTINGS.visualHints).toBe('boolean')
    })

    it('letterSetSize is 5', () => {
      expect(DEFAULT_SETTINGS.letterSetSize).toBe(5)
    })

    it('voiceType is female', () => {
      expect(DEFAULT_SETTINGS.voiceType).toBe('female')
      expect(typeof DEFAULT_SETTINGS.voiceType).toBe('string')
    })

    it('sessionLength is 20', () => {
      expect(DEFAULT_SETTINGS.sessionLength).toBe(20)
      expect(typeof DEFAULT_SETTINGS.sessionLength).toBe('number')
    })
  })
})
