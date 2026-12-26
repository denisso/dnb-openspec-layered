import { describe, expect, it } from 'vitest'
import { LETTERS_5, LETTERS_9 } from './constants'
import { TRIAL_MATCH_PROBABILITY, generateSequence } from './sequence'

// Seeded RNG (mulberry32) returning values in [0, 1).
function seededRng(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Recording RNG: yields a fixed value and counts how many values were consumed.
function recordingRng(value: number): { rng: () => number; count: () => number } {
  let calls = 0
  const rng = () => {
    calls++
    return value
  }
  return { rng, count: () => calls }
}

// Fixed-series RNG: returns the given values in order, then 0.9 forever.
function fixedRng(values: number[]): () => number {
  let i = 0
  return () => (i < values.length ? values[i++] : 0.9)
}

// Base draws for the forcing scenarios (pool size 5):
//   trial 0: pos-draw 0.5 -> pos 4, letter-draw 0.1 -> 'A'
//   trial 1: pos-draw 0.1 -> pos 0, letter-draw 0.9 -> 'K'
// Trial 1's base draw ({ pos: 0, letter: 'K' }) deliberately differs from
// trial 0 ({ pos: 4, letter: 'A' }), so match forcing is non-vacuous.
const BASE_0 = [0.5, 0.1, 0.1, 0.9]

describe('domain sequence', () => {
  describe('length', () => {
    it('returns exactly sessionLength items (20)', () => {
      expect(generateSequence(20, 2, 5, () => 0.0)).toHaveLength(20)
    })

    it('returns exactly sessionLength items (60)', () => {
      expect(generateSequence(60, 1, 9, () => 0.0)).toHaveLength(60)
    })
  })

  describe('position range', () => {
    it('every pos is an integer in 0..8 over a long seeded run', () => {
      const seq = generateSequence(256, 2, 5, seededRng(42))
      for (const item of seq) {
        expect(Number.isInteger(item.pos)).toBe(true)
        expect(item.pos).toBeGreaterThanOrEqual(0)
        expect(item.pos).toBeLessThanOrEqual(8)
      }
    })
  })

  describe('letter pool membership', () => {
    it('letters come from the 5-letter set', () => {
      const seq = generateSequence(128, 3, 5, seededRng(7))
      for (const item of seq) expect(LETTERS_5).toContain(item.letter)
    })

    it('letters come from the 9-letter set', () => {
      const seq = generateSequence(128, 3, 9, seededRng(7))
      for (const item of seq) expect(LETTERS_9).toContain(item.letter)
    })
  })

  describe('determinism', () => {
    it('same inputs and RNG series yield identical sequences', () => {
      const a = generateSequence(30, 2, 9, seededRng(123))
      const b = generateSequence(30, 2, 9, seededRng(123))
      expect(a).toEqual(b)
    })
  })

  describe('no match forcing before N trials', () => {
    it('trial 0 (below nLevel) consumes only its two base draws', () => {
      const rec = recordingRng(0.5)
      const seq = generateSequence(1, 1, 5, rec.rng)
      expect(rec.count()).toBe(2)
      expect(seq[0]).toEqual({ pos: 4, letter: 'C' })
    })

    it('sessionLength 2 with nLevel 2 consumes exactly 4 RNG values', () => {
      const rec = recordingRng(0.5)
      const seq = generateSequence(2, 2, 5, rec.rng)
      expect(rec.count()).toBe(4)
      expect(seq).toEqual([
        { pos: 4, letter: 'C' },
        { pos: 4, letter: 'C' },
      ])
    })

    it('the 0.28 threshold constant is the match boundary', () => {
      expect(TRIAL_MATCH_PROBABILITY).toBe(0.28)
    })
  })

  describe('per-channel match forcing at and after N', () => {
    it('match forcing is applied when the draw is below 0.28', () => {
      const forced = generateSequence(2, 1, 5, fixedRng([...BASE_0, 0.27, 0.27]))
      const baseline = generateSequence(2, 1, 5, fixedRng([...BASE_0, 0.9, 0.9]))
      // Base trial-1 draw differs from trial 0, so forcing visibly changes it.
      expect(baseline[1]).not.toEqual(baseline[0])
      expect(forced[1]).not.toEqual(baseline[1])
      expect(forced[1]).toEqual(baseline[0])
    })

    it('match forcing is not applied when a match draw is exactly 0.28', () => {
      const seq = generateSequence(2, 1, 5, fixedRng([...BASE_0, 0.28, 0.28]))
      const baseline = generateSequence(2, 1, 5, fixedRng([...BASE_0, 0.9, 0.9]))
      // Trial 1 keeps its base draw, which differs from the N-back trial 0.
      expect(seq[1]).toEqual(baseline[1])
      expect(seq[1]).not.toEqual(seq[0])
    })
  })

  describe('channels are forced independently', () => {
    it('position forced while sound is not (0.27 vs 0.28)', () => {
      const seq = generateSequence(2, 1, 5, fixedRng([...BASE_0, 0.27, 0.28]))
      // Position was forced to trial 0's pos (differs from base pos 0).
      expect(seq[1].pos).toBe(seq[0].pos)
      expect(seq[1].pos).not.toBe(0)
      // Sound draw 0.28 is not forced: letter stays the base 'K', which
      // differs from trial 0's 'A' (non-vacuous).
      expect(seq[1].letter).toBe('K')
      expect(seq[1].letter).not.toBe(seq[0].letter)
    })
  })

  describe('fixed RNG draw order', () => {
    it('spec-concrete series consumes 6 values (6 draws for sessionLength 2, nLevel 1)', () => {
      const rec = recordingRng(0.9)
      const seq = generateSequence(2, 1, 5, rec.rng)
      expect(rec.count()).toBe(6)
      // Constant 0.9: pos always 8, letter (pool 5) always K.
      expect(seq).toEqual([
        { pos: 8, letter: 'K' },
        { pos: 8, letter: 'K' },
      ])
    })

    it('reproduces the spec series exactly (pins the pos->letter->match order)', () => {
      const seq = generateSequence(2, 1, 5, fixedRng([0.5, 0.3, 0.1, 0.9, 0.1, 0.9]))
      expect(seq).toEqual([
        { pos: 4, letter: 'B' },
        { pos: 4, letter: 'K' },
      ])
    })
  })

  describe('nLevel 2 forcing target and single-trial letter mapping', () => {
    it('sessionLength 3, nLevel 2: item 2 equals item 0 (pos 0, "A")', () => {
      const seq = generateSequence(3, 2, 5, fixedRng([0, 0, 0.5, 0.5, 0.99, 0.99, 0.1, 0.1]))
      // draws: item0 (0,0)->{0,'A'}; item1 (0.5,0.5)->pos4,letter pool[2]='C';
      // item2 base (0.99,0.99)->pos8,letter 'K', then match draws 0.1,0.1
      // (<0.28) force pos=seq[0].pos=0 and letter=seq[0].letter='A'.
      expect(seq[0]).toEqual({ pos: 0, letter: 'A' })
      expect(seq[1]).toEqual({ pos: 4, letter: 'C' })
      expect(seq[2]).toEqual({ pos: 0, letter: 'A' })
      expect(seq[2]).toEqual(seq[0])
    })

    it('nLevel 2 consumes 2+2+4 = 8 RNG values', () => {
      const rec = recordingRng(0.0)
      const seq = generateSequence(3, 2, 5, rec.rng)
      expect(rec.count()).toBe(8)
      // all-zero draws: every item is the base {0,'A'} and forcing keeps it.
      expect(seq).toEqual([
        { pos: 0, letter: 'A' },
        { pos: 0, letter: 'A' },
        { pos: 0, letter: 'A' },
      ])
    })

    it('single 9-letter-set trial maps the high draw to the last letter T', () => {
      const seq = generateSequence(1, 1, 9, fixedRng([0, 0.99]))
      // pos draw 0 -> 0; letter draw 0.99 -> pool[floor(0.99*9)] = LETTERS_9[8]
      expect(seq).toEqual([{ pos: 0, letter: 'T' }])
    })

    it('nLevel 1 sessionLength 3: forcing targets seq[i - nLevel] (index 1), not item 0', () => {
      const seq = generateSequence(
        3,
        1,
        5,
        fixedRng([0, 0, 0.5, 0.5, 0.9, 0.9, 0.99, 0.99, 0.1, 0.1]),
      )
      // item0 (0,0)->{0,'A'}; item1 base (0.5,0.5)->{4,'C'}, match draws 0.9
      // keep it; item2 base (0.99,0.99)->{8,'K'}, match draws 0.1,0.1 (<0.28)
      // force pos=seq[1].pos=4 and letter=seq[1].letter='C'.
      expect(seq[0]).toEqual({ pos: 0, letter: 'A' })
      expect(seq[1]).toEqual({ pos: 4, letter: 'C' })
      expect(seq[2]).toEqual({ pos: 4, letter: 'C' })
      expect(seq[2]).toEqual(seq[1])
      expect(seq[2]).not.toEqual(seq[0])
    })

    it('nLevel 1 sessionLength 3 consumes 2 + 4 + 4 = 10 RNG values', () => {
      const rec = recordingRng(0.0)
      const seq = generateSequence(3, 1, 5, rec.rng)
      expect(rec.count()).toBe(10)
      expect(seq).toEqual([
        { pos: 0, letter: 'A' },
        { pos: 0, letter: 'A' },
        { pos: 0, letter: 'A' },
      ])
    })
  })

  describe('accidental matches are preserved', () => {
    it('coincidental matches on a constant-high RNG are kept, not re-drawn', () => {
      const rec = recordingRng(0.999)
      const seq = generateSequence(3, 1, 5, rec.rng)
      // Every draw is 0.999: pos is always 8, letter (pool size 5) always K.
      // Trials 1/2 keep their draws, which coincidentally equal the N-back
      // trial, and no value is re-drawn (consumption stays 2 + 4 + 4 = 10).
      expect(seq).toEqual([
        { pos: 8, letter: 'K' },
        { pos: 8, letter: 'K' },
        { pos: 8, letter: 'K' },
      ])
      expect(rec.count()).toBe(10)
    })
  })
})
