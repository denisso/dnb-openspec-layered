import { LETTERS_5, LETTERS_9 } from './constants'
import type { LetterSetSize, NLevel, TrialItem } from './types'

export const TRIAL_MATCH_PROBABILITY = 0.28

/**
 * Generate a block's trial sequence for the given session length, N-back
 * level and letter-set size, drawing positions and letters from the
 * injected RNG.
 *
 * Rules: each trial draws pos (0..8) then letter (from the pool); for
 * i >= nLevel the position and sound channels are independently forced
 * to seq[i - nLevel] with probability 0.28. Edge cases: no forcing
 * before nLevel trials; accidental matches are kept. No side effects:
 * the RNG is the only impurity and it is passed in.
 *
 * sessionLength is number so tests can use short blocks. RNG draw order
 * (pos, letter, pos-match, snd-match) is part of the contract.
 */
export function generateSequence(
  sessionLength: number,
  nLevel: NLevel,
  letterSetSize: LetterSetSize,
  rng: () => number,
): TrialItem[] {
  const pool = letterSetSize === 9 ? LETTERS_9 : LETTERS_5
  const seq: TrialItem[] = []

  for (let i = 0; i < sessionLength; i++) {
    const pos = Math.floor(rng() * 9)
    const letter = pool[Math.floor(rng() * pool.length)]
    const item: TrialItem = { pos, letter }

    if (i >= nLevel) {
      if (rng() < TRIAL_MATCH_PROBABILITY) item.pos = seq[i - nLevel].pos
      if (rng() < TRIAL_MATCH_PROBABILITY) item.letter = seq[i - nLevel].letter
    }

    seq.push(item)
  }

  return seq
}
