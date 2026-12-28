import type { CellFeedback } from '../domain/gameReducer'
import type { GamePhase, NLevel } from '../domain/types'

/** Feedback for one cell: the cell index and the feedback kind. */
export interface StimulusGridFeedback {
  /** The cell index the feedback applies to (0..8). */
  cell: number
  /** The feedback kind; the kind alone lives in the domain state. */
  kind: CellFeedback
}

/** Props for the presentational stimulus grid. */
export interface StimulusGridProps {
  /** The active (lit) cell index, or null when no cell is active. */
  activeCell: number | null
  /** Feedback cell and kind, or null when there is no feedback. */
  feedback: StimulusGridFeedback | null
  /** When true, the lit cell exposes an extra hint marker. */
  visualHints: boolean
  /** The game phase; drives the hint line text. */
  phase: GamePhase
  /** The n-level interpolated into the hint texts. */
  nLevel: NLevel
}

const CELL_COUNT = 9

const HINT_TEXTS: Record<GamePhase, (n: NLevel) => string> = {
  idle: (n: NLevel) => `Press Start to begin a ${n}-back block. Match Position (A) or Sound (L).`,
  running: (n: NLevel) => `Matching ${n} steps back. Stay focused on the grid.`,
  stopped: (n: NLevel) => `Block stopped. Press Start to begin a ${n}-back block.`,
  complete: () => 'Block complete. Review your channel scores below.',
}

/**
 * Presentational 3 by 3 stimulus grid.
 *
 * The grid container is a labelled role="grid"; its nine role="gridcell"
 * children appear in index order 0..8. Each cell exposes data-state
 * ("idle", "lit", "hit", "miss") and aria-selected (true on the lit cell
 * only). The feedback cell shows its kind and is never selected, even
 * when it is also the active cell; a different active cell stays lit.
 * When visualHints is true, only the lit cell carries a data-hint marker.
 * The hint line under the grid shows one of four verbatim texts per phase
 * and n-level.
 *
 * @param props the grid props: active cell, feedback, hints flag, phase
 *   and n-level.
 */
export function StimulusGrid({
  activeCell,
  feedback,
  visualHints,
  phase,
  nLevel,
}: StimulusGridProps) {
  const hintText = (HINT_TEXTS[phase] ?? HINT_TEXTS.idle)(nLevel)

  return (
    <main className="flex-1 flex flex-col items-center justify-center py-6 gap-4">
      <div
        role="grid"
        aria-label="3 by 3 stimulus grid"
        className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant shadow-sm w-full max-w-[380px] aspect-square"
      >
        {Array.from({ length: CELL_COUNT }, (_, index) => {
          const cellState = (() => {
            if (feedback !== null && feedback.cell === index) {
              return feedback.kind === 'hit' ? 'hit' : 'miss'
            }
            if (activeCell === index) {
              return 'lit'
            }
            return 'idle'
          })()
          const isLit = cellState === 'lit'

          let cellClasses = 'bg-surface-container-lowest border border-outline-variant shadow-sm'
          if (cellState === 'hit') {
            cellClasses = 'bg-success text-on-success border-2 border-success shadow-md'
          } else if (cellState === 'miss') {
            cellClasses = 'bg-error text-on-error border-2 border-error shadow-md'
          } else if (isLit) {
            const hintRing = visualHints
              ? 'ring-4 ring-primary-container/35 border-2 border-primary-container'
              : 'border border-primary'
            cellClasses = `bg-primary ${hintRing} shadow-md`
          }

          return (
            <div
              key={index}
              role="gridcell"
              data-state={cellState}
              aria-selected={isLit}
              className={`rounded-md transition-colors duration-100 ease-out ${cellClasses}`}
              {...(isLit && visualHints ? { 'data-hint': 'ring' } : {})}
            />
          )
        })}
      </div>

      <p className="font-body text-[13px] leading-[18px] text-on-surface-variant text-center min-h-[20px]">
        {hintText}
      </p>
    </main>
  )
}
