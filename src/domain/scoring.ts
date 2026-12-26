import type { BlockStats, ChannelStats, NLevel, TrialItem } from './types'

export type ChannelOutcome = 'hit' | 'fa' | 'miss' | 'none'

export interface TrialResult {
  stats: BlockStats
  outcomes: { pos: ChannelOutcome; snd: ChannelOutcome }
}

/**
 * Evaluate a single trial: detect per-channel matches against the item N
 * trials back, apply presses, and return updated stats plus outcomes.
 *
 * @param sequence the block's trial items
 * @param index current trial index
 * @param nLevel N-back level; no match before this many trials
 * @param pressed which channels the user pressed
 * @param audioEnabled when false the sound channel is never updated
 * @param stats current block stats; not mutated
 * @returns new stats and per-channel outcomes
 */
export function evaluateTrial(
  sequence: TrialItem[],
  index: number,
  nLevel: NLevel,
  pressed: { pos: boolean; snd: boolean },
  audioEnabled: boolean,
  stats: BlockStats,
): TrialResult {
  const posMatch = index >= nLevel && sequence[index].pos === sequence[index - nLevel].pos
  const sndMatch = index >= nLevel && sequence[index].letter === sequence[index - nLevel].letter

  const posOutcome = channelOutcome(pressed.pos, posMatch)
  const sndOutcome = audioEnabled ? channelOutcome(pressed.snd, sndMatch) : 'none'

  return {
    stats: {
      pos: updateChannelStats(stats.pos, posOutcome),
      snd: audioEnabled ? updateChannelStats(stats.snd, sndOutcome) : { ...stats.snd },
    },
    outcomes: { pos: posOutcome, snd: sndOutcome },
  }
}

/**
 * Classify a single channel's trial outcome from the press and match state.
 *
 * @param pressed whether the user pressed the channel
 * @param match whether the channel value equals the one N trials back
 * @returns the outcome: hit, fa, miss, or none
 */
function channelOutcome(pressed: boolean, match: boolean): ChannelOutcome {
  if (pressed && match) return 'hit'
  if (pressed && !match) return 'fa'
  if (!pressed && match) return 'miss'
  return 'none'
}

/**
 * Return new channel stats with the outcome applied; the input is not
 * mutated.
 *
 * @param stats the current channel stats
 * @param outcome the trial outcome to apply
 * @returns a new stats object with the matching counter incremented
 */
function updateChannelStats(stats: ChannelStats, outcome: ChannelOutcome): ChannelStats {
  return {
    hits: stats.hits + (outcome === 'hit' ? 1 : 0),
    misses: stats.misses + (outcome === 'miss' ? 1 : 0),
    fa: stats.fa + (outcome === 'fa' ? 1 : 0),
  }
}

/**
 * Compute a channel's accuracy as round(hits / (hits + misses + fa) * 100).
 *
 * @param channelStats the channel's accumulated stats
 * @returns the accuracy percentage, or 100 when there are no trials
 */
export function accuracy(channelStats: ChannelStats): number {
  const total = channelStats.hits + channelStats.misses + channelStats.fa
  if (total === 0) return 100
  return Math.round((channelStats.hits / total) * 100)
}

/**
 * Decide whether a block is cleared.
 *
 * @param blockStats the block's position and sound stats
 * @param audioEnabled when false only position accuracy matters
 * @returns true when the block meets the clear threshold
 */
export function isBlockCleared(blockStats: BlockStats, audioEnabled: boolean): boolean {
  const posAcc = accuracy(blockStats.pos)
  if (!audioEnabled) return posAcc >= 80
  return posAcc >= 80 && accuracy(blockStats.snd) >= 80
}

/**
 * Update the best cleared N when the block is cleared and the current N
 * is higher.
 *
 * @param best the previous best cleared N
 * @param current the current N
 * @param cleared whether the block was cleared
 * @returns the new best cleared N
 */
export function updateBestClearedN(best: NLevel, current: NLevel, cleared: boolean): NLevel {
  if (!cleared || current <= best) return best
  return current
}
