import { describe, expect, it } from 'vitest'
import { accuracy, evaluateTrial, isBlockCleared, updateBestClearedN } from './scoring'
import type { BlockStats } from './types'

const emptyStats = (): BlockStats => ({
  pos: { hits: 0, misses: 0, fa: 0 },
  snd: { hits: 0, misses: 0, fa: 0 },
})

describe('domain scoring', () => {
  describe('match detection', () => {
    it('pos match, snd no match at index 3 with N=2', () => {
      const seq = [
        { pos: 7, letter: 'A' },
        { pos: 4, letter: 'B' },
        { pos: 5, letter: 'C' },
        { pos: 4, letter: 'C' },
      ]
      // press pos only
      const r1 = evaluateTrial(seq, 3, 2, { pos: true, snd: false }, true, emptyStats())
      expect(r1.outcomes.pos).toBe('hit')
      expect(r1.outcomes.snd).toBe('none')
      expect(r1.stats.pos.hits).toBe(1)
      expect(r1.stats.snd).toEqual({ hits: 0, misses: 0, fa: 0 })

      // press snd only
      const r2 = evaluateTrial(seq, 3, 2, { pos: false, snd: true }, true, emptyStats())
      expect(r2.outcomes.pos).toBe('miss')
      expect(r2.outcomes.snd).toBe('fa')
      expect(r2.stats.pos.misses).toBe(1)
      expect(r2.stats.snd.fa).toBe(1)
    })

    it('pos no match, snd match at index 3 with N=2', () => {
      const seq = [
        { pos: 0, letter: 'A' },
        { pos: 1, letter: 'K' },
        { pos: 2, letter: 'B' },
        { pos: 3, letter: 'K' },
      ]
      // press pos only
      const r1 = evaluateTrial(seq, 3, 2, { pos: true, snd: false }, true, emptyStats())
      expect(r1.outcomes.pos).toBe('fa')
      expect(r1.outcomes.snd).toBe('miss')
      expect(r1.stats.pos.fa).toBe(1)
      expect(r1.stats.snd.misses).toBe(1)

      // press snd only
      const r2 = evaluateTrial(seq, 3, 2, { pos: false, snd: true }, true, emptyStats())
      expect(r2.outcomes.pos).toBe('none')
      expect(r2.outcomes.snd).toBe('hit')
      expect(r2.stats.pos).toEqual({ hits: 0, misses: 0, fa: 0 })
      expect(r2.stats.snd.hits).toBe(1)
    })

    it('both channels match at index 2 with N=2', () => {
      const seq = [
        { pos: 4, letter: 'A' },
        { pos: 0, letter: 'B' },
        { pos: 4, letter: 'A' },
      ]
      // press pos only
      const r1 = evaluateTrial(seq, 2, 2, { pos: true, snd: false }, true, emptyStats())
      expect(r1.outcomes.pos).toBe('hit')
      expect(r1.outcomes.snd).toBe('miss')
      expect(r1.stats.pos.hits).toBe(1)
      expect(r1.stats.snd.misses).toBe(1)

      // press snd only
      const r2 = evaluateTrial(seq, 2, 2, { pos: false, snd: true }, true, emptyStats())
      expect(r2.outcomes.pos).toBe('miss')
      expect(r2.outcomes.snd).toBe('hit')
      expect(r2.stats.pos.misses).toBe(1)
      expect(r2.stats.snd.hits).toBe(1)
    })

    it('no match on either channel at index 1 with N=2', () => {
      const seq = [
        { pos: 4, letter: 'A' },
        { pos: 4, letter: 'A' },
      ]
      // press pos only
      const r1 = evaluateTrial(seq, 1, 2, { pos: true, snd: false }, true, emptyStats())
      expect(r1.outcomes.pos).toBe('fa')
      expect(r1.outcomes.snd).toBe('none')
      expect(r1.stats.pos.fa).toBe(1)

      // press snd only
      const r2 = evaluateTrial(seq, 1, 2, { pos: false, snd: true }, true, emptyStats())
      expect(r2.outcomes.pos).toBe('none')
      expect(r2.outcomes.snd).toBe('fa')
      expect(r2.stats.snd.fa).toBe(1)
    })
  })

  describe('per-channel outcomes', () => {
    it('pressed + match = hit', () => {
      const seq = [
        { pos: 0, letter: 'A' },
        { pos: 0, letter: 'A' },
      ]
      const r = evaluateTrial(seq, 1, 1, { pos: true, snd: true }, true, emptyStats())
      expect(r.outcomes.pos).toBe('hit')
      expect(r.stats.pos.hits).toBe(1)
    })

    it('pressed + no match = fa', () => {
      const seq = [
        { pos: 0, letter: 'A' },
        { pos: 1, letter: 'B' },
      ]
      const r = evaluateTrial(seq, 1, 1, { pos: true, snd: true }, true, emptyStats())
      expect(r.outcomes.snd).toBe('fa')
      expect(r.stats.snd.fa).toBe(1)
    })

    it('not pressed + match = miss', () => {
      const seq = [
        { pos: 0, letter: 'A' },
        { pos: 0, letter: 'A' },
      ]
      const r = evaluateTrial(seq, 1, 1, { pos: false, snd: false }, true, emptyStats())
      expect(r.outcomes.pos).toBe('miss')
      expect(r.stats.pos.misses).toBe(1)
    })

    it('not pressed + no match = none', () => {
      const seq = [
        { pos: 0, letter: 'A' },
        { pos: 1, letter: 'B' },
      ]
      const before = emptyStats()
      const r = evaluateTrial(seq, 1, 1, { pos: false, snd: false }, true, before)
      expect(r.outcomes.snd).toBe('none')
      expect(r.stats.snd).toEqual({ hits: 0, misses: 0, fa: 0 })
    })

    it('audio disabled — snd outcome is none and snd stats unchanged', () => {
      const seq = [
        { pos: 0, letter: 'A' },
        { pos: 0, letter: 'A' },
      ]
      const r = evaluateTrial(seq, 1, 1, { pos: false, snd: true }, false, emptyStats())
      expect(r.outcomes.snd).toBe('none')
      expect(r.stats.snd).toEqual({ hits: 0, misses: 0, fa: 0 })
    })

    it('prior stats accumulate with audio on', () => {
      const seq = [
        { pos: 0, letter: 'A' },
        { pos: 0, letter: 'B' },
      ]
      const prior: BlockStats = {
        pos: { hits: 2, misses: 3, fa: 4 },
        snd: { hits: 5, misses: 6, fa: 7 },
      }
      const r = evaluateTrial(seq, 1, 1, { pos: true, snd: true }, true, prior)
      expect(r.stats.pos).toEqual({ hits: 3, misses: 3, fa: 4 })
      expect(r.stats.snd).toEqual({ hits: 5, misses: 6, fa: 8 })
    })

    it('prior stats accumulate with audio off — snd unchanged', () => {
      const seq = [
        { pos: 0, letter: 'A' },
        { pos: 0, letter: 'B' },
      ]
      const prior: BlockStats = {
        pos: { hits: 2, misses: 3, fa: 4 },
        snd: { hits: 5, misses: 6, fa: 7 },
      }
      const r = evaluateTrial(seq, 1, 1, { pos: true, snd: true }, false, prior)
      expect(r.stats.pos).toEqual({ hits: 3, misses: 3, fa: 4 })
      expect(r.stats.snd).toEqual({ hits: 5, misses: 6, fa: 7 })
    })

    it('input stats stay unchanged after evaluateTrial', () => {
      const seq = [
        { pos: 0, letter: 'A' },
        { pos: 0, letter: 'A' },
      ]
      const before = emptyStats()
      const r = evaluateTrial(seq, 1, 1, { pos: true, snd: true }, true, before)
      expect(r.stats).not.toBe(before)
      expect(before.pos).toEqual({ hits: 0, misses: 0, fa: 0 })
      expect(before.snd).toEqual({ hits: 0, misses: 0, fa: 0 })
    })
  })

  describe('accuracy', () => {
    it('4 hits / 1 miss = 80', () => {
      expect(accuracy({ hits: 4, misses: 1, fa: 0 })).toBe(80)
    })

    it('35 hits / 9 misses = 80', () => {
      expect(accuracy({ hits: 35, misses: 9, fa: 0 })).toBe(80)
    })

    it('31 hits / 8 misses = 79', () => {
      expect(accuracy({ hits: 31, misses: 8, fa: 0 })).toBe(79)
    })

    it('false alarms only = 0', () => {
      expect(accuracy({ hits: 0, misses: 0, fa: 5 })).toBe(0)
    })

    it('empty = 100', () => {
      expect(accuracy({ hits: 0, misses: 0, fa: 0 })).toBe(100)
    })
  })

  describe('block clear', () => {
    it('both channels at 80 with audio enabled -> cleared', () => {
      const stats: BlockStats = {
        pos: { hits: 4, misses: 1, fa: 0 },
        snd: { hits: 4, misses: 1, fa: 0 },
      }
      expect(isBlockCleared(stats, true)).toBe(true)
    })

    it('one channel below 80 with audio enabled -> not cleared', () => {
      const stats: BlockStats = {
        pos: { hits: 4, misses: 1, fa: 0 },
        snd: { hits: 31, misses: 8, fa: 0 },
      }
      expect(isBlockCleared(stats, true)).toBe(false)
    })

    it('audio on, pos 31/8, snd 4/1 -> not cleared', () => {
      const stats: BlockStats = {
        pos: { hits: 31, misses: 8, fa: 0 },
        snd: { hits: 4, misses: 1, fa: 0 },
      }
      expect(isBlockCleared(stats, true)).toBe(false)
    })

    it('audio disabled, pos 85, snd 0 -> cleared', () => {
      const stats: BlockStats = {
        pos: { hits: 85, misses: 0, fa: 0 },
        snd: { hits: 0, misses: 0, fa: 5 },
      }
      expect(isBlockCleared(stats, false)).toBe(true)
    })

    it('audio off, pos 4/1 (exactly 80) -> cleared', () => {
      const stats: BlockStats = {
        pos: { hits: 4, misses: 1, fa: 0 },
        snd: { hits: 0, misses: 0, fa: 5 },
      }
      expect(isBlockCleared(stats, false)).toBe(true)
    })

    it('audio off, pos 31/8, snd empty -> not cleared', () => {
      const stats: BlockStats = {
        pos: { hits: 31, misses: 8, fa: 0 },
        snd: { hits: 0, misses: 0, fa: 0 },
      }
      expect(isBlockCleared(stats, false)).toBe(false)
    })
  })

  describe('best cleared N', () => {
    it('cleared lower level does not reduce the best', () => {
      expect(updateBestClearedN(3, 2, true)).toBe(3)
    })

    it('cleared higher level raises the best', () => {
      expect(updateBestClearedN(2, 3, true)).toBe(3)
    })

    it('not cleared does not update the best', () => {
      expect(updateBestClearedN(2, 4, false)).toBe(2)
    })
  })
})
