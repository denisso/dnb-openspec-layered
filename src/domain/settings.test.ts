import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from './constants'
import { parseBestClearedN, parseSettings } from './settings'

const defaults = {
  audioEnabled: true,
  visualHints: false,
  letterSetSize: 5,
  voiceType: 'female' as const,
  sessionLength: 20,
}

describe('parseSettings', () => {
  describe('fresh defaults for missing, invalid JSON or non-object input', () => {
    it('null input returns the full default object', () => {
      expect(parseSettings(null)).toEqual(defaults)
    })

    it('invalid JSON returns the full default object', () => {
      expect(parseSettings('not json')).toEqual(defaults)
    })

    it('JSON null returns the full default object', () => {
      expect(parseSettings('null')).toEqual(defaults)
    })

    it('JSON array returns the full default object', () => {
      expect(parseSettings('[]')).toEqual(defaults)
    })

    it('JSON number returns the full default object', () => {
      expect(parseSettings('42')).toEqual(defaults)
    })

    it('JSON string returns the full default object', () => {
      expect(parseSettings('"abc"')).toEqual(defaults)
    })
  })

  describe('never throws and never returns the DEFAULT_SETTINGS object itself', () => {
    it('result is not the DEFAULT_SETTINGS object', () => {
      expect(parseSettings(null)).not.toBe(DEFAULT_SETTINGS)
    })

    it('mutating a result does not mutate the defaults', () => {
      const result = parseSettings(null)
      result.audioEnabled = false
      expect(parseSettings(null).audioEnabled).toBe(true)
    })

    it('two calls return distinct objects', () => {
      const first = parseSettings(null)
      const second = parseSettings(null)
      expect(first).not.toBe(second)
    })

    it('parsing "not json" twice returns non-default distinct objects', () => {
      const first = parseSettings('not json')
      const second = parseSettings('not json')
      expect(first).not.toBe(DEFAULT_SETTINGS)
      expect(second).not.toBe(DEFAULT_SETTINGS)
      expect(first).not.toBe(second)
    })

    it('parsing "[]" twice returns non-default distinct objects', () => {
      const first = parseSettings('[]')
      const second = parseSettings('[]')
      expect(first).not.toBe(DEFAULT_SETTINGS)
      expect(second).not.toBe(DEFAULT_SETTINGS)
      expect(first).not.toBe(second)
    })

    it('parsing "42" twice returns non-default distinct objects', () => {
      const first = parseSettings('42')
      const second = parseSettings('42')
      expect(first).not.toBe(DEFAULT_SETTINGS)
      expect(second).not.toBe(DEFAULT_SETTINGS)
      expect(first).not.toBe(second)
    })

    it('invalid JSON does not throw', () => {
      expect(() => parseSettings('not json')).not.toThrow()
    })
  })

  describe('each field validated independently; unknown keys dropped', () => {
    it('one invalid field among valid ones keeps its default', () => {
      const result = parseSettings(
        '{"audioEnabled":false,"visualHints":true,"letterSetSize":"9","voiceType":"male","sessionLength":40}',
      )
      expect(result).toEqual({
        audioEnabled: false,
        visualHints: true,
        letterSetSize: 5,
        voiceType: 'male',
        sessionLength: 40,
      })
    })

    it('a missing field keeps its default', () => {
      expect(parseSettings('{"audioEnabled":false}')).toEqual({
        audioEnabled: false,
        visualHints: false,
        letterSetSize: 5,
        voiceType: 'female',
        sessionLength: 20,
      })
    })

    it('all fields invalid keeps every default', () => {
      expect(
        parseSettings(
          '{"audioEnabled":"no","visualHints":"yes","letterSetSize":7,"voiceType":"robot","sessionLength":30}',
        ),
      ).toEqual(defaults)
    })

    it('unknown keys are dropped, leaving exactly the five GameSettings keys', () => {
      const result = parseSettings('{"audioEnabled":false,"extra":1}')
      expect(Object.keys(result).sort()).toEqual(
        ['audioEnabled', 'letterSetSize', 'sessionLength', 'visualHints', 'voiceType'].sort(),
      )
      expect(result.audioEnabled).toBe(false)
      expect(result.visualHints).toBe(false)
      expect(result.letterSetSize).toBe(5)
      expect(result.voiceType).toBe('female')
      expect(result.sessionLength).toBe(20)
    })
  })

  describe('audioEnabled and visualHints accept booleans only', () => {
    it('boolean false is applied', () => {
      expect(parseSettings('{"audioEnabled":false}')).toEqual({
        ...defaults,
        audioEnabled: false,
      })
    })

    it('boolean true is applied', () => {
      expect(parseSettings('{"visualHints":true}')).toEqual({
        ...defaults,
        visualHints: true,
      })
    })

    it('string boolean is ignored for audioEnabled', () => {
      expect(parseSettings('{"audioEnabled":"false"}')).toEqual(defaults)
    })

    it('string boolean is ignored for visualHints', () => {
      expect(parseSettings('{"visualHints":"true"}')).toEqual(defaults)
    })

    it('the number 0 is ignored for audioEnabled and yields the full default object', () => {
      expect(parseSettings('{"audioEnabled":0}')).toEqual(defaults)
    })
  })

  describe('letterSetSize accepts only the numbers 5 or 9', () => {
    it('9 is applied', () => {
      expect(parseSettings('{"letterSetSize":9}')).toEqual({ ...defaults, letterSetSize: 9 })
    })

    it('5 is applied', () => {
      expect(parseSettings('{"letterSetSize":5}')).toEqual({ ...defaults, letterSetSize: 5 })
    })

    it('the string "9" is ignored', () => {
      expect(parseSettings('{"letterSetSize":"9"}')).toEqual(defaults)
    })

    it('the string "5" is ignored', () => {
      expect(parseSettings('{"letterSetSize":"5"}')).toEqual(defaults)
    })

    it('an out-of-range number is ignored', () => {
      expect(parseSettings('{"letterSetSize":7}')).toEqual(defaults)
    })
  })

  describe('voiceType accepts only "female" or "male"', () => {
    it('"male" is applied', () => {
      expect(parseSettings('{"voiceType":"male"}')).toEqual({ ...defaults, voiceType: 'male' })
    })

    it('"female" is applied', () => {
      expect(parseSettings('{"voiceType":"female"}')).toEqual({ ...defaults, voiceType: 'female' })
    })

    it('different case is ignored', () => {
      expect(parseSettings('{"voiceType":"Female"}')).toEqual(defaults)
    })

    it('capitalized "Male" is ignored and yields the full default object', () => {
      expect(parseSettings('{"voiceType":"Male"}')).toEqual(defaults)
    })

    it('unknown string is ignored', () => {
      expect(parseSettings('{"voiceType":"robot"}')).toEqual(defaults)
    })
  })

  describe('sessionLength accepts only 20, 40 or 60', () => {
    it('40 is applied', () => {
      expect(parseSettings('{"sessionLength":40}')).toEqual({ ...defaults, sessionLength: 40 })
    })

    it('60 is applied', () => {
      expect(parseSettings('{"sessionLength":60}')).toEqual({ ...defaults, sessionLength: 60 })
    })

    it('the string "60" is ignored', () => {
      expect(parseSettings('{"sessionLength":"60"}')).toEqual(defaults)
    })

    it('an out-of-range number is ignored', () => {
      expect(parseSettings('{"sessionLength":30}')).toEqual(defaults)
    })
  })
})

describe('parseBestClearedN', () => {
  it('"1" returns 1', () => {
    expect(parseBestClearedN('1')).toBe(1)
  })

  it('"2" returns 2', () => {
    expect(parseBestClearedN('2')).toBe(2)
  })

  it('"3" returns 3', () => {
    expect(parseBestClearedN('3')).toBe(3)
  })

  it('"4" returns 4', () => {
    expect(parseBestClearedN('4')).toBe(4)
  })

  it('"2abc" returns 1', () => {
    expect(parseBestClearedN('2abc')).toBe(1)
  })

  it('"0" returns 1', () => {
    expect(parseBestClearedN('0')).toBe(1)
  })

  it('"5" returns 1', () => {
    expect(parseBestClearedN('5')).toBe(1)
  })

  it('empty string returns 1', () => {
    expect(parseBestClearedN('')).toBe(1)
  })

  it('null returns 1', () => {
    expect(parseBestClearedN(null)).toBe(1)
  })

  it('a number string with padding returns 1', () => {
    expect(parseBestClearedN(' 2 ')).toBe(1)
  })
})
