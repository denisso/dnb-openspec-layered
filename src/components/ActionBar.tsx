import { Hand, Volume2, Play } from 'lucide-react'
import type { GamePhase } from '../domain/types'

/**
 * Presentational action bar for the running game: a position toggle, a
 * sound toggle and a phase-dependent primary command in DOM order. The
 * pressed state and the sound disabled state come from props only; the
 * bar keeps no internal state.
 */
export interface ActionBarProps {
  /** Game phase driving the primary button label. */
  phase: GamePhase
  /** When false the sound button is disabled. */
  audioEnabled: boolean
  /** Pressed state of the position toggle. */
  posPressed: boolean
  /** Pressed state of the sound toggle. */
  sndPressed: boolean
  /** Invoked when the position button is clicked. */
  onPositionPress: () => void
  /** Invoked when the sound button is clicked. */
  onSoundPress: () => void
  /** Invoked when the primary button is clicked. */
  onStartStop: () => void
}

export function ActionBar({
  phase,
  audioEnabled,
  posPressed,
  sndPressed,
  onPositionPress,
  onSoundPress,
  onStartStop,
}: ActionBarProps) {
  const primaryLabel = phase === 'running' ? 'Stop' : phase === 'complete' ? 'Next' : 'Start'
  return (
    <header className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Position"
        aria-keyshortcuts="A"
        aria-pressed={posPressed}
        onClick={onPositionPress}
        className="inline-flex items-center gap-1 rounded-full bg-surface-container-low px-3 py-1 text-[12px] leading-[16px] font-label font-semibold text-on-surface-variant hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
      >
        <Hand className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
        <span>Position</span>
        <span aria-hidden="true">A</span>
      </button>

      <button
        type="button"
        aria-label="Sound"
        aria-keyshortcuts="L"
        aria-pressed={sndPressed}
        disabled={!audioEnabled}
        onClick={onSoundPress}
        className="inline-flex items-center gap-1 rounded-full bg-surface-container-low px-3 py-1 text-[12px] leading-[16px] font-label font-semibold text-on-surface-variant hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <Volume2 className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
        <span>Sound</span>
        <span aria-hidden="true">L</span>
      </button>

      <button
        type="button"
        onClick={onStartStop}
        className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-[12px] leading-[16px] font-label font-semibold text-on-primary hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
      >
        <Play className="w-4 h-4" strokeWidth={1.85} aria-hidden="true" />
        <span>{primaryLabel}</span>
      </button>
    </header>
  )
}
