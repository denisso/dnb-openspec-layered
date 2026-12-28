import { LayoutGrid, Settings } from 'lucide-react'
import { N_LEVELS, SPEED_OPTIONS } from '../domain/constants'
import type { IntervalMs, NLevel, SessionLength } from '../domain/types'

/**
 * Presentational game header: the "Dual N-Back" title with a decorative
 * icon, the N-back level group, the stimulus interval group, the trial
 * counter and the settings entry. Pressed and disabled states come from
 * props only; the component keeps no internal state.
 */
export interface HeaderProps {
  /** Current level; only the matching level button is pressed. */
  nLevel: NLevel
  /** Current speed; only the matching speed button is pressed. */
  intervalMs: IntervalMs
  /** Trial number shown as given (0 outside a block, 1..N during one). */
  trialNumber: number
  /** Session length shown as given in the counter. */
  sessionLength: SessionLength
  /** While true, all seven level and speed buttons are disabled and their clicks report nothing. */
  running: boolean
  /** Called with the chosen level when a level button is clicked, also when already pressed. */
  onSelectLevel: (level: NLevel) => void
  /** Called with the chosen speed when a speed button is clicked, also when already pressed. */
  onSelectSpeed: (speed: IntervalMs) => void
  /** Called when the "Open settings" button is clicked, running or not. */
  onOpenSettings: () => void
}

export function Header({
  nLevel,
  intervalMs,
  trialNumber,
  sessionLength,
  running,
  onSelectLevel,
  onSelectSpeed,
  onOpenSettings,
}: HeaderProps) {
  return (
    <header className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2 shrink-0">
          <div
            className="w-9 h-9 rounded-md bg-primary text-on-primary flex items-center justify-center shadow-sm"
            aria-hidden="true"
          >
            <LayoutGrid className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
          </div>
          <h1 className="font-headline text-[22px] leading-[28px] font-semibold text-on-surface whitespace-nowrap shrink-0">
            Dual N-Back
          </h1>
        </div>

        <div
          className="flex items-center gap-1 bg-surface-container-low p-1 rounded-full border border-outline-variant"
          role="group"
          aria-label="N-back level"
        >
          {N_LEVELS.map((level) => {
            const active = nLevel === level
            return (
              <button
                key={level}
                type="button"
                aria-pressed={active}
                disabled={running}
                onClick={() => {
                  if (!running) onSelectLevel(level)
                }}
                className={`inline-flex items-center justify-center px-3 py-1 rounded-full font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-100 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
                } ${running && !active ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {level}-back
              </button>
            )
          })}
        </div>

        <div
          className="flex items-center gap-1 bg-surface-container-low p-1 rounded-full border border-outline-variant"
          role="group"
          aria-label="Stimulus interval"
        >
          {SPEED_OPTIONS.map((speed) => {
            const active = intervalMs === speed
            return (
              <button
                key={speed}
                type="button"
                aria-pressed={active}
                disabled={running}
                onClick={() => {
                  if (!running) onSelectSpeed(speed)
                }}
                className={`inline-flex items-center justify-center px-3 py-1 rounded-full font-mono text-[12px] leading-[16px] font-medium tabular-nums whitespace-nowrap shrink-0 transition-colors duration-100 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary ${
                  active
                    ? 'bg-secondary text-on-secondary'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
                } ${running && !active ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {(speed / 1000).toFixed(1)} s
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 shrink-0">
        <div
          role="group"
          aria-label="Trial counter"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant whitespace-nowrap shrink-0"
        >
          <span className="font-label text-[12px] leading-[16px] tracking-[0.2px] font-semibold text-on-surface-variant">
            Trial
          </span>
          <span className="font-mono text-[12px] leading-[16px] font-medium text-on-surface tabular-nums">
            {' '}
            {trialNumber} / {sessionLength}
          </span>
        </div>

        <button
          type="button"
          aria-label="Open settings"
          onClick={onOpenSettings}
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-surface-container-lowest text-on-surface-variant border border-outline-variant shadow-sm hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-100 ease-out cursor-pointer shrink-0"
        >
          <Settings className="w-5 h-5" strokeWidth={1.85} aria-hidden="true" />
        </button>
      </div>
    </header>
  )
}
