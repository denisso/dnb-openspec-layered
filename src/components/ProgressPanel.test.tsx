// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { ProgressPanel } from './ProgressPanel'
import type { BlockStats, IntervalMs, NLevel, SessionLength } from '../domain/types'

const BASELINE_POS = { hits: 31, misses: 5, fa: 1 }
const BASELINE_SND = { hits: 22, misses: 7, fa: 3 }

const BASELINE_PROPS = {
  open: true,
  nLevel: 3 as NLevel,
  bestClearedN: 2 as NLevel,
  sessionLength: 40 as SessionLength,
  intervalMs: 2000 as IntervalMs,
  audioEnabled: true,
  stats: { pos: BASELINE_POS, snd: BASELINE_SND } as BlockStats,
  posAccuracy: 85,
  sndAccuracy: 70,
}

function renderPanel(props: Partial<Parameters<typeof ProgressPanel>[0]> = {}) {
  const onClose = vi.fn()
  const onNextBlock = vi.fn()
  const element = (next: Partial<Parameters<typeof ProgressPanel>[0]>) => (
    <ProgressPanel
      open={next.open ?? true}
      nLevel={next.nLevel ?? BASELINE_PROPS.nLevel}
      bestClearedN={next.bestClearedN ?? BASELINE_PROPS.bestClearedN}
      sessionLength={next.sessionLength ?? BASELINE_PROPS.sessionLength}
      intervalMs={next.intervalMs ?? BASELINE_PROPS.intervalMs}
      audioEnabled={next.audioEnabled ?? BASELINE_PROPS.audioEnabled}
      stats={next.stats ?? BASELINE_PROPS.stats}
      posAccuracy={next.posAccuracy ?? BASELINE_PROPS.posAccuracy}
      sndAccuracy={next.sndAccuracy ?? BASELINE_PROPS.sndAccuracy}
      onClose={next.onClose ?? onClose}
      onNextBlock={next.onNextBlock ?? onNextBlock}
    />
  )
  const result = render(element(props))
  return {
    container: result.container as HTMLElement,
    rerender: (next: Partial<Parameters<typeof ProgressPanel>[0]>) =>
      result.rerender(element(next)),
    onClose,
    onNextBlock,
  }
}

function expectCallLists(
  onClose: ReturnType<typeof vi.fn>,
  onNextBlock: ReturnType<typeof vi.fn>,
  expected: { close?: number; next?: number },
) {
  expect(onClose.mock.calls.length).toBe(expected.close ?? 0)
  expect(onNextBlock.mock.calls.length).toBe(expected.next ?? 0)
}

function meterBars() {
  const meter = screen.getByRole('generic', { name: 'N-back level meter' })
  return Array.from(meter.querySelectorAll('div > div')).filter(
    (el) => el.className.includes('bg-') && el.className.includes('rounded-full'),
  )
}

describe('ProgressPanel', () => {
  afterEach(() => {
    cleanup()
  })

  it('the open panel renders the full state', () => {
    const mocks = renderPanel({})
    const aside = screen.getByRole('complementary', { name: 'Block progress summary' })
    expect(aside).not.toBeNull()
    const heading = screen.getByRole('heading', { name: 'Block complete', level: 2 })
    expect(heading).not.toBeNull()
    expect(screen.getByText('3-back · 40 trials · 2.0 s')).not.toBeNull()

    const closeButton = screen.getByRole('button', { name: 'Close summary' })
    expect(closeButton).not.toBeNull()
    const closeIcon = closeButton.querySelector('svg')
    expect(closeIcon?.getAttribute('aria-hidden')).toBe('true')

    const positionCard = screen.getByText('Position').closest('div')
    expect(within(positionCard as HTMLElement).getByText('85%')).not.toBeNull()
    expect(within(positionCard as HTMLElement).getByText('31H · 5M · 1FA')).not.toBeNull()

    const soundCard = screen.getByText('Sound').closest('div')
    expect(within(soundCard as HTMLElement).getByText('70%')).not.toBeNull()
    expect(within(soundCard as HTMLElement).getByText('22H · 7M · 3FA')).not.toBeNull()

    const hitsCell = screen.getByText('Hits').closest('div')
    expect(within(hitsCell as HTMLElement).getByText('53')).not.toBeNull()
    const missesCell = screen.getByText('Misses').closest('div')
    expect(within(missesCell as HTMLElement).getByText('12')).not.toBeNull()
    const faCell = screen.getByText('False alarms').closest('div')
    expect(within(faCell as HTMLElement).getByText('4')).not.toBeNull()

    const bars = meterBars()
    expect(bars).toHaveLength(4)
    expect(bars[0].className).toContain('bg-primary')
    expect(bars[0].className).not.toContain('bg-secondary')
    expect(bars[0].className).not.toContain('bg-surface-container-high')
    expect(bars[1].className).toContain('bg-primary')
    expect(bars[1].className).not.toContain('bg-secondary')
    expect(bars[2].className).toContain('bg-secondary')
    expect(bars[2].className).not.toContain('bg-primary')
    expect(bars[2].className).not.toContain('bg-surface-container-high')
    expect(bars[3].className).toContain('bg-surface-container-high')
    expect(bars[3].className).not.toContain('bg-primary')
    expect(bars[3].className).not.toContain('bg-secondary')

    expect(screen.getByText('Level meter (80%+ both channels)')).not.toBeNull()
    expect(screen.getByText('Best: 2-back')).not.toBeNull()
    const meter = screen.getByRole('generic', { name: 'N-back level meter' })
    expect(within(meter).getByText('1')).not.toBeNull()
    expect(within(meter).getByText('2')).not.toBeNull()
    expect(within(meter).getByText('3')).not.toBeNull()
    expect(within(meter).getByText('4')).not.toBeNull()

    const nextButton = screen.getByRole('button', { name: 'Next block' })
    expect(nextButton).not.toBeNull()
    const nextIcon = nextButton.querySelector('svg')
    expect(nextIcon?.getAttribute('aria-hidden')).toBe('true')

    expectCallLists(mocks.onClose, mocks.onNextBlock, {})
  })

  it('rendering while closed renders nothing at all', () => {
    const { container, ...mocks } = renderPanel({ open: false })
    expect(container.innerHTML).toBe('')
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})
  })

  it('open then closed then open renders the full state, then nothing, then the full state again', () => {
    const { rerender, container, ...mocks } = renderPanel({})
    expect(screen.getByRole('complementary', { name: 'Block progress summary' })).not.toBeNull()
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})

    rerender({ open: false })
    expect(container.innerHTML).toBe('')
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})

    rerender({
      open: true,
      nLevel: 1,
      bestClearedN: 4,
      sessionLength: 60,
      intervalMs: 1500,
      audioEnabled: false,
      posAccuracy: 60,
      sndAccuracy: 40,
      stats: { pos: { hits: 17, misses: 9, fa: 2 }, snd: { hits: 11, misses: 13, fa: 6 } },
    })
    expect(screen.getByText('1-back · 60 trials · 1.5 s')).not.toBeNull()

    const positionCard = screen.getByText('Position').closest('div')
    expect(within(positionCard as HTMLElement).getByText('60%')).not.toBeNull()
    expect(within(positionCard as HTMLElement).getByText('17H · 9M · 2FA')).not.toBeNull()

    const soundCard = screen.getByText('Sound').closest('div')
    expect(within(soundCard as HTMLElement).getByText('Muted')).not.toBeNull()
    expect(within(soundCard as HTMLElement).getByText('Silent mode')).not.toBeNull()

    const hitsCell = screen.getByText('Hits').closest('div')
    expect(within(hitsCell as HTMLElement).getByText('28')).not.toBeNull()
    const missesCell = screen.getByText('Misses').closest('div')
    expect(within(missesCell as HTMLElement).getByText('22')).not.toBeNull()
    const faCell = screen.getByText('False alarms').closest('div')
    expect(within(faCell as HTMLElement).getByText('8')).not.toBeNull()

    expect(screen.getByText('Best: 4-back')).not.toBeNull()
    const bars = meterBars()
    expect(bars[0].className).toContain('bg-secondary')
    expect(bars[1].className).toContain('bg-primary')
    expect(bars[2].className).toContain('bg-primary')
    expect(bars[3].className).toContain('bg-primary')
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})
  })

  it('while staying open every field follows new values', () => {
    const { rerender, ...mocks } = renderPanel({})
    expect(screen.getByText('3-back · 40 trials · 2.0 s')).not.toBeNull()
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})

    rerender({
      open: true,
      nLevel: 1,
      bestClearedN: 4,
      sessionLength: 60,
      intervalMs: 1500,
      audioEnabled: true,
      posAccuracy: 60,
      sndAccuracy: 40,
      stats: { pos: { hits: 17, misses: 9, fa: 2 }, snd: { hits: 11, misses: 13, fa: 6 } },
    })
    expect(screen.getByText('1-back · 60 trials · 1.5 s')).not.toBeNull()
    const soundCard = screen.getByText('Sound').closest('div')
    expect(within(soundCard as HTMLElement).getByText('40%')).not.toBeNull()
    expect(within(soundCard as HTMLElement).getByText('11H · 13M · 6FA')).not.toBeNull()
    const hitsCell = screen.getByText('Hits').closest('div')
    expect(within(hitsCell as HTMLElement).getByText('28')).not.toBeNull()
    const missesCell = screen.getByText('Misses').closest('div')
    expect(within(missesCell as HTMLElement).getByText('22')).not.toBeNull()
    const faCell = screen.getByText('False alarms').closest('div')
    expect(within(faCell as HTMLElement).getByText('8')).not.toBeNull()
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})

    rerender({
      open: true,
      nLevel: 1,
      bestClearedN: 4,
      sessionLength: 60,
      intervalMs: 1500,
      audioEnabled: false,
      posAccuracy: 60,
      sndAccuracy: 40,
      stats: { pos: { hits: 17, misses: 9, fa: 2 }, snd: { hits: 11, misses: 13, fa: 6 } },
    })
    expect(within(soundCard as HTMLElement).getByText('Muted')).not.toBeNull()
    expect(within(soundCard as HTMLElement).getByText('Silent mode')).not.toBeNull()
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})
  })

  it('audio off shows Muted and Silent mode, totals still sum both channels', () => {
    const mocks = renderPanel({ audioEnabled: false })
    const soundCard = screen.getByText('Sound').closest('div')
    expect(within(soundCard as HTMLElement).getByText('Muted')).not.toBeNull()
    expect(within(soundCard as HTMLElement).getByText('Silent mode')).not.toBeNull()
    const hitsCell = screen.getByText('Hits').closest('div')
    expect(within(hitsCell as HTMLElement).getByText('53')).not.toBeNull()
    const missesCell = screen.getByText('Misses').closest('div')
    expect(within(missesCell as HTMLElement).getByText('12')).not.toBeNull()
    const faCell = screen.getByText('False alarms').closest('div')
    expect(within(faCell as HTMLElement).getByText('4')).not.toBeNull()
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})
  })

  it('audio on shows the sound accuracy and counts', () => {
    const mocks = renderPanel({})
    const soundCard = screen.getByText('Sound').closest('div')
    expect(within(soundCard as HTMLElement).getByText('70%')).not.toBeNull()
    expect(within(soundCard as HTMLElement).getByText('22H · 7M · 3FA')).not.toBeNull()
    const hitsCell = screen.getByText('Hits').closest('div')
    expect(within(hitsCell as HTMLElement).getByText('53')).not.toBeNull()
    const missesCell = screen.getByText('Misses').closest('div')
    expect(within(missesCell as HTMLElement).getByText('12')).not.toBeNull()
    const faCell = screen.getByText('False alarms').closest('div')
    expect(within(faCell as HTMLElement).getByText('4')).not.toBeNull()
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})
  })

  it('all sixteen level and best combinations color each bar correctly', () => {
    const combinations: Array<{ level: NLevel; best: NLevel }> = []
    for (const level of [1, 2, 3, 4] as NLevel[]) {
      for (const best of [1, 2, 3, 4] as NLevel[]) {
        combinations.push({ level, best })
      }
    }
    for (const { level, best } of combinations) {
      const { rerender } = renderPanel({ nLevel: level, bestClearedN: best })
      const bars = meterBars()
      expect(bars).toHaveLength(4)
      for (let barIdx = 0; barIdx < 4; barIdx++) {
        const lvl = barIdx + 1
        const isCurrent = lvl === level
        const isCleared = lvl <= best
        if (isCurrent) {
          expect(bars[barIdx].className).toContain('bg-secondary')
          expect(bars[barIdx].className).not.toContain('bg-primary')
          expect(bars[barIdx].className).not.toContain('bg-surface-container-high')
        } else if (isCleared) {
          expect(bars[barIdx].className).toContain('bg-primary')
          expect(bars[barIdx].className).not.toContain('bg-secondary')
          expect(bars[barIdx].className).not.toContain('bg-surface-container-high')
        } else {
          expect(bars[barIdx].className).toContain('bg-surface-container-high')
          expect(bars[barIdx].className).not.toContain('bg-primary')
          expect(bars[barIdx].className).not.toContain('bg-secondary')
        }
      }
      expect(screen.getByText(`Best: ${best}-back`)).not.toBeNull()
      rerender({ open: false })
    }
  })

  it('the close button calls only the close report', () => {
    const mocks = renderPanel({})
    const closeButton = screen.getByRole('button', { name: 'Close summary' })
    fireEvent.click(closeButton)
    expectCallLists(mocks.onClose, mocks.onNextBlock, { close: 1 })
  })

  it('the next block button calls only the next report', () => {
    const mocks = renderPanel({})
    const nextButton = screen.getByRole('button', { name: 'Next block' })
    fireEvent.click(nextButton)
    expectCallLists(mocks.onClose, mocks.onNextBlock, { next: 1 })
  })

  it('every interval renders with one decimal', () => {
    const { rerender } = renderPanel({ intervalMs: 2500 })
    expect(screen.getByText('3-back · 40 trials · 2.5 s')).not.toBeNull()
    rerender({ intervalMs: 2000 })
    expect(screen.getByText('3-back · 40 trials · 2.0 s')).not.toBeNull()
    rerender({ intervalMs: 1500 })
    expect(screen.getByText('3-back · 40 trials · 1.5 s')).not.toBeNull()
  })

  it('every session length renders in the summary line', () => {
    const { rerender } = renderPanel({ sessionLength: 20 })
    expect(screen.getByText('3-back · 20 trials · 2.0 s')).not.toBeNull()
    rerender({ sessionLength: 40 })
    expect(screen.getByText('3-back · 40 trials · 2.0 s')).not.toBeNull()
    rerender({ sessionLength: 60 })
    expect(screen.getByText('3-back · 60 trials · 2.0 s')).not.toBeNull()
  })

  it('both icons are aria-hidden', () => {
    renderPanel({})
    const closeButton = screen.getByRole('button', { name: 'Close summary' })
    const closeIcon = closeButton.querySelector('svg')
    expect(closeIcon?.getAttribute('aria-hidden')).toBe('true')
    const nextButton = screen.getByRole('button', { name: 'Next block' })
    const nextIcon = nextButton.querySelector('svg')
    expect(nextIcon?.getAttribute('aria-hidden')).toBe('true')
  })
})
