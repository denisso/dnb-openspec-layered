import { useState } from 'react'
import { accuracy } from './domain/scoring'
import { SESSION_LENGTH_OPTIONS } from './domain/constants'
import { ActionBar } from './components/ActionBar'
import { Header } from './components/Header'
import { ProgressPanel } from './components/ProgressPanel'
import { SettingsDrawer } from './components/SettingsDrawer'
import { StimulusGrid } from './components/StimulusGrid'
import { useGameLoop } from './hooks/useGameLoop'
import { useKeyboard } from './hooks/useKeyboard'
import { readStoredBestClearedN } from './hooks/useSaveBestClearedN'
import { useSaveBestClearedN } from './hooks/useSaveBestClearedN'
import { useSettings } from './hooks/useSettings'
import type { NLevel } from './domain/types'

/**
 * Composed Dual N-Back game shell: wires the loop, settings, best-cleared-N
 * storage and keyboard routing to the five presentational components.
 *
 * The progress panel and the settings drawer are two independent flags; the
 * panel flag is raised when a block completes and lowered only by a close or
 * a new block. Level and speed changes never lower it. The header derives its
 * trial number and session length at render time from the loop state.
 *
 * The page content is wrapped in the reference root column so the header, the
 * grid and the action bar are centred in a limited-width column on every
 * viewport.
 */
export default function App() {
  const { settings, setSettings } = useSettings()
  const [bestClearedN] = useState<NLevel>(() => readStoredBestClearedN())
  const loop = useGameLoop({ settings, initialBestClearedN: bestClearedN })
  const { state, intervalMs, setIntervalMs, setNLevel, start, stop, pressPos, pressSnd } = loop

  const [drawerOpen, setDrawerOpen] = useState(false)
  const [panelOpen, setPanelOpen] = useState(false)
  const [seenPhase, setSeenPhase] = useState(state.phase)

  useSaveBestClearedN(state.bestClearedN)

  // Adjust the panel flag during render: the previously seen phase is kept in
  // state, and when the phase differs the new phase is stored and the panel is
  // opened on completion. Storing the same phase again is a no-op, so the
  // adjustment is idempotent and cannot reopen the panel after a close while
  // the phase stays complete. No effect and no timer are used.
  if (seenPhase !== state.phase) {
    setSeenPhase(state.phase)
    if (state.phase === 'complete') setPanelOpen(true)
  }

  const inBlock = state.phase === 'running' || state.phase === 'complete'
  const blockLength = SESSION_LENGTH_OPTIONS.find((length) => length === state.sequence.length)
  const headerSessionLength =
    inBlock && blockLength !== undefined ? blockLength : settings.sessionLength

  const currentTrial = state.sequence[state.trialIndex]
  const activeCell = state.stimulusVisible && currentTrial !== undefined ? currentTrial.pos : null
  const feedback =
    state.feedback !== null && currentTrial !== undefined
      ? { cell: currentTrial.pos, kind: state.feedback }
      : null

  const handleStartStop = () => {
    if (state.phase === 'running') {
      stop()
      return
    }
    start()
    setDrawerOpen(false)
    setPanelOpen(false)
  }

  const handleNextBlock = () => {
    start()
    setDrawerOpen(false)
    setPanelOpen(false)
  }

  const handleEscape = () => {
    if (drawerOpen) {
      setDrawerOpen(false)
    } else if (panelOpen) {
      setPanelOpen(false)
    }
  }

  useKeyboard({ onPosition: pressPos, onSound: pressSnd, onEscape: handleEscape })

  return (
    <div className="min-h-screen flex flex-col justify-between px-4 py-6 md:px-8 md:py-6 max-w-5xl mx-auto relative overflow-x-hidden">
      <Header
        nLevel={state.nLevel}
        intervalMs={intervalMs}
        trialNumber={inBlock ? state.trialIndex + 1 : 0}
        sessionLength={headerSessionLength}
        running={state.phase === 'running'}
        onSelectLevel={setNLevel}
        onSelectSpeed={setIntervalMs}
        onOpenSettings={() => setDrawerOpen(true)}
      />
      <StimulusGrid
        activeCell={activeCell}
        feedback={feedback}
        visualHints={settings.visualHints}
        phase={state.phase}
        nLevel={state.nLevel}
      />
      <ActionBar
        phase={state.phase}
        audioEnabled={state.phase === 'running' ? state.audioEnabled : settings.audioEnabled}
        posPressed={state.pressed.pos}
        sndPressed={state.pressed.snd}
        onPositionPress={pressPos}
        onSoundPress={pressSnd}
        onStartStop={handleStartStop}
      />
      <ProgressPanel
        open={panelOpen}
        nLevel={state.nLevel}
        bestClearedN={state.bestClearedN}
        sessionLength={settings.sessionLength}
        intervalMs={intervalMs}
        audioEnabled={state.audioEnabled}
        stats={state.stats}
        posAccuracy={accuracy(state.stats.pos)}
        sndAccuracy={accuracy(state.stats.snd)}
        onClose={() => setPanelOpen(false)}
        onNextBlock={handleNextBlock}
      />
      <SettingsDrawer
        open={drawerOpen}
        settings={settings}
        onClose={() => setDrawerOpen(false)}
        onToggleAudio={() => setSettings((prev) => ({ ...prev, audioEnabled: !prev.audioEnabled }))}
        onToggleVisualHints={() =>
          setSettings((prev) => ({ ...prev, visualHints: !prev.visualHints }))
        }
        onChangeLetterSet={(size) => setSettings((prev) => ({ ...prev, letterSetSize: size }))}
        onChangeVoice={(voice) => setSettings((prev) => ({ ...prev, voiceType: voice }))}
        onChangeSessionLength={(length) =>
          setSettings((prev) => ({ ...prev, sessionLength: length }))
        }
      />
    </div>
  )
}
