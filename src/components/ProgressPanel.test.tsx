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

const SECOND_VALUES = {
  nLevel: 1 as NLevel,
  bestClearedN: 4 as NLevel,
  sessionLength: 60 as SessionLength,
  intervalMs: 1500 as IntervalMs,
  audioEnabled: false,
  posAccuracy: 60,
  sndAccuracy: 40,
  stats: {
    pos: { hits: 17, misses: 9, fa: 2 },
    snd: { hits: 11, misses: 13, fa: 6 },
  } as BlockStats,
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

function expectFullState(values: {
  nLevel: NLevel
  bestClearedN: NLevel
  sessionLength: SessionLength
  intervalMs: IntervalMs
  audioEnabled: boolean
  stats: BlockStats
  posAccuracy: number
  sndAccuracy: number
}) {
  const aside = screen.getByRole('complementary', { name: 'Block progress summary' })
  expect(aside).not.toBeNull()
  const article = aside.firstElementChild as HTMLElement
  expect(article.tagName).toBe('ARTICLE')
  const articleChildren = Array.from(article.children) as HTMLElement[]
  expect(articleChildren).toHaveLength(5)
  expect(articleChildren[0].tagName).toBe('HEADER')
  expect(articleChildren[1].className).toContain('grid-cols-2')
  expect(articleChildren[2].className).toContain('grid-cols-3')
  expect(articleChildren[3].className).toContain('flex-col')
  expect(articleChildren[4].tagName).toBe('FOOTER')

  // [0] header
  const header = articleChildren[0]
  expect(header.tagName).toBe('HEADER')
  const heading = within(header).getByRole('heading', { name: 'Block complete', level: 2 })
  expect(heading).not.toBeNull()
  expect(
    within(header).getByText(
      `${values.nLevel}-back · ${values.sessionLength} trials · ${(values.intervalMs / 1000).toFixed(1)} s`,
    ),
  ).not.toBeNull()
  const closeButton = within(header).getByRole('button', { name: 'Close summary' })
  expect(closeButton.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')

  // [1] cards grid
  const cardsGrid = articleChildren[1]
  expect(cardsGrid.className).toContain('grid-cols-2')
  const positionCard = cardsGrid.children[0] as HTMLElement
  expect(within(positionCard).getByText('Position')).not.toBeNull()
  expect(within(positionCard).getByText(`${values.posAccuracy}%`)).not.toBeNull()
  expect(
    within(positionCard).getByText(
      `${values.stats.pos.hits}H · ${values.stats.pos.misses}M · ${values.stats.pos.fa}FA`,
    ),
  ).not.toBeNull()
  const soundCard = cardsGrid.children[1] as HTMLElement
  expect(within(soundCard).getByText('Sound')).not.toBeNull()
  if (values.audioEnabled) {
    expect(within(soundCard).getByText(`${values.sndAccuracy}%`)).not.toBeNull()
    expect(
      within(soundCard).getByText(
        `${values.stats.snd.hits}H · ${values.stats.snd.misses}M · ${values.stats.snd.fa}FA`,
      ),
    ).not.toBeNull()
  } else {
    expect(within(soundCard).getByText('Muted')).not.toBeNull()
    expect(within(soundCard).getByText('Silent mode')).not.toBeNull()
  }

  // [2] totals grid
  const totalsGrid = articleChildren[2]
  expect(totalsGrid.className).toContain('grid-cols-3')
  const hitsCell = totalsGrid.children[0] as HTMLElement
  expect(within(hitsCell).getByText('Hits')).not.toBeNull()
  expect(
    within(hitsCell).getByText(String(values.stats.pos.hits + values.stats.snd.hits)),
  ).not.toBeNull()
  const missesCell = totalsGrid.children[1] as HTMLElement
  expect(within(missesCell).getByText('Misses')).not.toBeNull()
  expect(
    within(missesCell).getByText(String(values.stats.pos.misses + values.stats.snd.misses)),
  ).not.toBeNull()
  const faCell = totalsGrid.children[2] as HTMLElement
  expect(within(faCell).getByText('False alarms')).not.toBeNull()
  expect(within(faCell).getByText(String(values.stats.pos.fa + values.stats.snd.fa))).not.toBeNull()

  // [3] meter block
  const meterBlock = articleChildren[3]
  expect(within(meterBlock).getByText('Level meter (80%+ both channels)')).not.toBeNull()
  expect(within(meterBlock).getByText(`Best: ${values.bestClearedN}-back`)).not.toBeNull()
  const barsGrid = within(meterBlock).getByRole('generic', { name: 'N-back level meter' })
  const bars = Array.from(barsGrid.children) as HTMLElement[]
  expect(bars).toHaveLength(4)
  for (let barIdx = 0; barIdx < 4; barIdx++) {
    const lvl = barIdx + 1
    const isCurrent = lvl === values.nLevel
    const isCleared = lvl <= values.bestClearedN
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
  const labels = Array.from(meterBlock.children)
  const labelsDiv = labels[labels.length - 1] as HTMLElement
  const labelSpans = Array.from(labelsDiv.children) as HTMLElement[]
  expect(labelSpans).toHaveLength(4)
  expect(labelSpans[0].textContent).toBe('1')
  expect(labelSpans[1].textContent).toBe('2')
  expect(labelSpans[2].textContent).toBe('3')
  expect(labelSpans[3].textContent).toBe('4')

  // [4] footer
  const footer = articleChildren[4]
  expect(footer.tagName).toBe('FOOTER')
  const nextButton = within(footer).getByRole('button', { name: 'Next block' })
  expect(nextButton.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
}

describe('ProgressPanel', () => {
  afterEach(() => {
    cleanup()
  })

  it('the open panel renders the full state', () => {
    const mocks = renderPanel({})
    expectFullState({
      nLevel: 3,
      bestClearedN: 2,
      sessionLength: 40,
      intervalMs: 2000,
      audioEnabled: true,
      stats: { pos: BASELINE_POS, snd: BASELINE_SND },
      posAccuracy: 85,
      sndAccuracy: 70,
    })
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})
  })

  it('rendering while closed renders nothing at all', () => {
    const { container, ...mocks } = renderPanel({ open: false })
    expect(container.innerHTML).toBe('')
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})
  })

  it('open then closed then open renders the full state, then nothing, then the full state again', () => {
    const { rerender, container, ...mocks } = renderPanel({})
    expectFullState({
      nLevel: 3,
      bestClearedN: 2,
      sessionLength: 40,
      intervalMs: 2000,
      audioEnabled: true,
      stats: { pos: BASELINE_POS, snd: BASELINE_SND },
      posAccuracy: 85,
      sndAccuracy: 70,
    })
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})

    rerender({ open: false })
    expect(container.innerHTML).toBe('')
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})

    rerender({ open: true, ...SECOND_VALUES })
    expectFullState({
      nLevel: 1,
      bestClearedN: 4,
      sessionLength: 60,
      intervalMs: 1500,
      audioEnabled: false,
      stats: { pos: { hits: 17, misses: 9, fa: 2 }, snd: { hits: 11, misses: 13, fa: 6 } },
      posAccuracy: 60,
      sndAccuracy: 40,
    })
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})
  })

  it('while staying open every field follows new values', () => {
    const { rerender, ...mocks } = renderPanel({})
    expectFullState({
      nLevel: 3,
      bestClearedN: 2,
      sessionLength: 40,
      intervalMs: 2000,
      audioEnabled: true,
      stats: { pos: BASELINE_POS, snd: BASELINE_SND },
      posAccuracy: 85,
      sndAccuracy: 70,
    })
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})

    rerender({ open: true, ...SECOND_VALUES, audioEnabled: true })
    expectFullState({
      nLevel: 1,
      bestClearedN: 4,
      sessionLength: 60,
      intervalMs: 1500,
      audioEnabled: true,
      stats: { pos: { hits: 17, misses: 9, fa: 2 }, snd: { hits: 11, misses: 13, fa: 6 } },
      posAccuracy: 60,
      sndAccuracy: 40,
    })
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})

    rerender({ open: true, ...SECOND_VALUES, audioEnabled: false })
    expectFullState({
      nLevel: 1,
      bestClearedN: 4,
      sessionLength: 60,
      intervalMs: 1500,
      audioEnabled: false,
      stats: { pos: { hits: 17, misses: 9, fa: 2 }, snd: { hits: 11, misses: 13, fa: 6 } },
      posAccuracy: 60,
      sndAccuracy: 40,
    })
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})
  })

  it('audio off shows Muted and Silent mode, totals still sum both channels', () => {
    const mocks = renderPanel({ audioEnabled: false })
    const soundCard = screen.getByText('Sound').closest('div') as HTMLElement
    expect(within(soundCard).getByText('Muted')).not.toBeNull()
    expect(within(soundCard).getByText('Silent mode')).not.toBeNull()
    const hitsCell = screen.getByText('Hits').closest('div') as HTMLElement
    expect(within(hitsCell).getByText('53')).not.toBeNull()
    const missesCell = screen.getByText('Misses').closest('div') as HTMLElement
    expect(within(missesCell).getByText('12')).not.toBeNull()
    const faCell = screen.getByText('False alarms').closest('div') as HTMLElement
    expect(within(faCell).getByText('4')).not.toBeNull()
    expectCallLists(mocks.onClose, mocks.onNextBlock, {})
  })

  it('audio on shows the sound accuracy and counts', () => {
    const mocks = renderPanel({})
    const soundCard = screen.getByText('Sound').closest('div') as HTMLElement
    expect(within(soundCard).getByText('70%')).not.toBeNull()
    expect(within(soundCard).getByText('22H · 7M · 3FA')).not.toBeNull()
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
      const aside = screen.getByRole('complementary', { name: 'Block progress summary' })
      const article = aside.firstElementChild as HTMLElement
      const meterBlock = article.children[3] as HTMLElement
      const barsGrid = within(meterBlock).getByRole('generic', { name: 'N-back level meter' })
      const bars = Array.from(barsGrid.children) as HTMLElement[]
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
    expect(closeButton.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    const nextButton = screen.getByRole('button', { name: 'Next block' })
    expect(nextButton.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })
})
