// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import indexHtml from '../index.html?raw'
import { LETTERS_5, LETTERS_9 } from './domain/constants'
import App from './App'
import type { NLevel } from './domain/types'

const SETTINGS_KEY = 'dualNBackSettings'
const BEST_N_KEY = 'dualNBackBestN'

const REFERENCE_BODY_CLASSES =
  'bg-surface text-on-surface font-body antialiased selection:bg-surface-variant selection:text-on-surface'
const REFERENCE_ROOT_CLASSES =
  'min-h-screen flex flex-col justify-between px-4 py-6 md:px-8 md:py-6 max-w-5xl mx-auto relative overflow-x-hidden'

const storage = new Map<string, string>()
let getItemSpy: ReturnType<typeof vi.fn>

function installStorage(): void {
  storage.clear()
  const fakeStorage = {
    getItem: vi.fn((key: string) => (key === null ? null : (storage.get(key) ?? null))),
    setItem: vi.fn((key: string, value: string) => {
      storage.set(key, value)
    }),
    removeItem: vi.fn((key: string) => {
      storage.delete(key)
    }),
    clear: vi.fn(() => {
      storage.clear()
    }),
    get length() {
      return storage.size
    },
    key: vi.fn((index: number) => [...storage.keys()][index] ?? null),
  }
  window.localStorage = fakeStorage as unknown as Storage
  getItemSpy = fakeStorage.getItem as unknown as ReturnType<typeof vi.fn>
}

function bestNReads(): number {
  return getItemSpy.mock.calls.filter((call) => call[0] === BEST_N_KEY).length
}

function seedSettings(partial: Record<string, unknown> = {}): void {
  window.localStorage.setItem(
    SETTINGS_KEY,
    JSON.stringify({
      audioEnabled: true,
      visualHints: false,
      letterSetSize: 5,
      voiceType: 'female',
      sessionLength: 20,
      ...partial,
    }),
  )
}

function storedSetting(key: string): unknown {
  return JSON.parse(window.localStorage.getItem(SETTINGS_KEY)!)[key]
}

function rngFromTrials(
  trials: { pos: number; letter: string }[],
  nLevel: NLevel,
  pool: readonly string[],
): () => number {
  const values: number[] = []
  for (let i = 0; i < trials.length; i++) {
    values.push((trials[i].pos + 0.5) / 9)
    values.push((pool.indexOf(trials[i].letter) + 0.5) / pool.length)
    if (i >= nLevel) {
      values.push(0.99)
      values.push(0.99)
    }
  }
  let index = 0
  return () => values[index++ % values.length]
}

function trialsFor(length: number, pos: number, letter: string): { pos: number; letter: string }[] {
  return Array.from({ length }, () => ({ pos, letter }))
}

function parseIndex(): Document {
  return new DOMParser().parseFromString(indexHtml, 'text/html')
}

const BLOCK_57_POS = [4, 2, 4, 2, 7, 4, 7, 4, 2, 7, 2, 7, 4, 2, 7, 4, 2, 7, 4, 2, 7, 4, 2]
const BLOCK_57_LETTERS = [
  'C',
  'G',
  'C',
  'G',
  'K',
  'C',
  'K',
  'C',
  'G',
  'K',
  'G',
  'K',
  'C',
  'G',
  'K',
  'C',
  'G',
  'K',
  'C',
  'G',
]
const BLOCK_57_A = [2, 3, 4, 6, 7]
const BLOCK_57_L = [2, 4, 5, 8]

const BLOCK_4BACK_POS = [4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2]
const BLOCK_4BACK_LETTERS = [
  'C',
  'G',
  'K',
  'C',
  'G',
  'K',
  'C',
  'G',
  'K',
  'C',
  'G',
  'K',
  'C',
  'G',
  'K',
  'C',
  'G',
  'K',
  'C',
  'G',
]

const BLOCK_BEST3_POS = [4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2, 4, 2]
const BLOCK_BEST3_LETTERS = [
  'C',
  'G',
  'C',
  'G',
  'C',
  'G',
  'C',
  'G',
  'C',
  'G',
  'C',
  'G',
  'C',
  'G',
  'C',
  'G',
  'C',
  'G',
  'C',
  'G',
]
const BLOCK_BEST3_A = [1, 3]

const BLOCK_NOT_LOWERED_POS = [4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2, 6, 4, 2]
const BLOCK_NOT_LOWERED_LETTERS = [
  'C',
  'G',
  'K',
  'C',
  'G',
  'K',
  'C',
  'G',
  'K',
  'C',
  'G',
  'K',
  'C',
  'G',
  'K',
  'C',
  'G',
  'K',
  'C',
  'G',
]

let lastUtterance: { text: string; pitch?: number; voice?: { name: string } } | null = null
let cancelCalls = 0
let cancelSpy: ReturnType<typeof vi.fn>
let speakSpy: ReturnType<typeof vi.fn>

function buttonNamed(name: string): HTMLButtonElement {
  return screen.getByRole('button', { name }) as HTMLButtonElement
}

function renderApp(): ReturnType<typeof render> {
  return render(<App />)
}

function pressA(): void {
  fireEvent.keyDown(window, { code: 'KeyA' })
}

function pressL(): void {
  fireEvent.keyDown(window, { code: 'KeyL' })
}

function pressEscape(): void {
  fireEvent.keyDown(window, { key: 'Escape' })
}

function clickStart(): void {
  fireEvent.click(screen.getByRole('button', { name: 'Start' }))
}

function clickStop(): void {
  fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
}

function clickLevel(level: number): void {
  fireEvent.click(screen.getByRole('button', { name: `${level}-back` }))
}

function clickSpeed(speed: number): void {
  fireEvent.click(screen.getByRole('button', { name: `${(speed / 1000).toFixed(1)} s` }))
}

function openDrawer(): void {
  fireEvent.click(screen.getByRole('button', { name: 'Open settings' }))
}

function startBlock(
  positions: number[],
  letters: string[],
  aTrials: number[],
  lTrials: number[],
  nLevel: NLevel,
): void {
  const trials = positions.map((pos, i) => ({ pos, letter: letters[i] }))
  const pool = letters.every((letter) => LETTERS_5.includes(letter)) ? LETTERS_5 : LETTERS_9
  vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, nLevel, pool))
  clickStart()
  for (let trial = 0; trial < 20; trial++) {
    if (aTrials.includes(trial)) pressA()
    if (lTrials.includes(trial)) pressL()
    act(() => vi.advanceTimersByTime(2000))
  }
}

function panel(): HTMLElement {
  return screen.getByRole('complementary', { name: 'Block progress summary' })
}

function positionCard(): HTMLElement {
  return within(panel()).getByText('Position').closest('div') as HTMLElement
}

function soundCard(): HTMLElement {
  return within(panel()).getByText('Sound').closest('div') as HTMLElement
}

function completePanelState(): void {
  expect(panel()).not.toBeNull()
}

function litCellIndexes(): number[] {
  return Array.from(document.querySelectorAll('[role="gridcell"]'))
    .map((cell, index) => (cell.getAttribute('data-state') === 'lit' ? index : -1))
    .filter((index) => index >= 0)
}

beforeEach(() => {
  vi.restoreAllMocks()
  lastUtterance = null
  cancelCalls = 0
  cancelSpy = vi.fn(() => {
    cancelCalls++
  })
  speakSpy = vi.fn((utterance: { text: string; pitch?: number; voice?: { name: string } }) => {
    lastUtterance = { ...utterance }
  })
  installStorage()
  seedSettings()
  ;(window as unknown as Record<string, unknown>).SpeechSynthesisUtterance = function (
    text: string,
  ) {
    return { text }
  }
  window.speechSynthesis = {
    getVoices: () => [],
    cancel: cancelSpy,
    speak: speakSpy,
  } as unknown as SpeechSynthesis
  vi.spyOn(Math, 'random').mockReturnValue(0.7)
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('App wiring', () => {
  it('the lit cell follows the visible stimulus', () => {
    renderApp()
    const trials = [
      { pos: 4, letter: 'C' },
      { pos: 2, letter: 'G' },
      ...Array.from({ length: 18 }, () => ({ pos: 4, letter: 'C' })),
    ]
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    expect(litCellIndexes()).toEqual([4])
    act(() => vi.advanceTimersByTime(900))
    expect(litCellIndexes()).toEqual([])
    act(() => vi.advanceTimersByTime(1100))
    expect(litCellIndexes()).toEqual([2])
  })

  it('position hit feedback', () => {
    renderApp()
    const positions = [4, 2, 4]
    const letters = ['C', 'G', 'C']
    const trials = positions.map((pos, i) => ({ pos, letter: letters[i] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    for (let step = 0; step < 2; step++) act(() => vi.advanceTimersByTime(2000))
    fireEvent.keyDown(window, { code: 'KeyA' })
    act(() => vi.advanceTimersByTime(1760))
    const cells = Array.from(document.querySelectorAll('[role="gridcell"]'))
    const hitCells = cells
      .map((cell, index) => (cell.getAttribute('data-state') === 'hit' ? index : -1))
      .filter((index) => index >= 0)
    const missCells = cells
      .map((cell, index) => (cell.getAttribute('data-state') === 'miss' ? index : -1))
      .filter((index) => index >= 0)
    expect(hitCells).toEqual([4])
    expect(missCells).toEqual([])
    expect(cells[0].getAttribute('data-state')).not.toBe('hit')
  })

  it('position miss feedback', () => {
    renderApp()
    const positions = [4, 2, 4]
    const letters = ['C', 'G', 'C']
    const trials = positions.map((pos, i) => ({ pos, letter: letters[i] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    for (let step = 0; step < 2; step++) act(() => vi.advanceTimersByTime(2000))
    act(() => vi.advanceTimersByTime(1760))
    const cells = Array.from(document.querySelectorAll('[role="gridcell"]'))
    const missCells = cells
      .map((cell, index) => (cell.getAttribute('data-state') === 'miss' ? index : -1))
      .filter((index) => index >= 0)
    const hitCells = cells
      .map((cell, index) => (cell.getAttribute('data-state') === 'hit' ? index : -1))
      .filter((index) => index >= 0)
    expect(missCells).toEqual([4])
    expect(hitCells).toEqual([])
  })

  it('position false-alarm feedback', () => {
    renderApp()
    const positions = [6, 2, 4]
    const letters = ['C', 'G', 'C']
    const trials = positions.map((pos, i) => ({ pos, letter: letters[i] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    for (let step = 0; step < 2; step++) act(() => vi.advanceTimersByTime(2000))
    fireEvent.keyDown(window, { code: 'KeyA' })
    act(() => vi.advanceTimersByTime(1760))
    const cells = Array.from(document.querySelectorAll('[role="gridcell"]'))
    const missCells = cells
      .map((cell, index) => (cell.getAttribute('data-state') === 'miss' ? index : -1))
      .filter((index) => index >= 0)
    const hitCells = cells
      .map((cell, index) => (cell.getAttribute('data-state') === 'hit' ? index : -1))
      .filter((index) => index >= 0)
    expect(missCells).toEqual([4])
    expect(hitCells).toEqual([])
  })

  it('no position feedback', () => {
    renderApp()
    const positions = [6, 2, 4]
    const letters = ['C', 'G', 'C']
    const trials = positions.map((pos, i) => ({ pos, letter: letters[i] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    for (let step = 0; step < 2; step++) act(() => vi.advanceTimersByTime(2000))
    act(() => vi.advanceTimersByTime(1760))
    const cells = Array.from(document.querySelectorAll('[role="gridcell"]'))
    expect(
      cells.every((cell) => !['hit', 'miss'].includes(cell.getAttribute('data-state') ?? '')),
    ).toBe(true)
  })

  it('trial number while running', () => {
    renderApp()
    const trials = Array.from({ length: 20 }, (_, i) => ({ pos: i % 9, letter: LETTERS_5[i % 5] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    expect(screen.getByText('1 / 20')).not.toBeNull()
  })

  it('trial number at the last trial and after completion', () => {
    renderApp()
    const trials = Array.from({ length: 20 }, (_, i) => ({ pos: i % 9, letter: LETTERS_5[i % 5] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    for (let step = 0; step < 19; step++) act(() => vi.advanceTimersByTime(2000))
    expect(screen.getByText('20 / 20')).not.toBeNull()
    act(() => vi.advanceTimersByTime(2000))
    expect(screen.getByText('20 / 20')).not.toBeNull()
  })

  it('trial number when idle or stopped', () => {
    renderApp()
    expect(screen.getByText('0 / 20')).not.toBeNull()
    const trials = Array.from({ length: 20 }, (_, i) => ({ pos: i % 9, letter: LETTERS_5[i % 5] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    act(() => vi.advanceTimersByTime(400))
    clickStop()
    expect(screen.getByText('0 / 20')).not.toBeNull()
  })

  it('header shows the block length while running', () => {
    seedSettings({ sessionLength: 40 })
    renderApp()
    const trials = Array.from({ length: 40 }, (_, i) => ({ pos: i % 9, letter: LETTERS_5[i % 5] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    expect(screen.getByText('1 / 40')).not.toBeNull()
    openDrawer()
    fireEvent.click(screen.getByRole('button', { name: '60' }))
    expect(screen.getByText('1 / 40')).not.toBeNull()
  })

  it('header keeps the block length after completion', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, [], [], 2)
    openDrawer()
    fireEvent.click(screen.getByRole('button', { name: '60' }))
    expect(screen.getByText('20 / 20')).not.toBeNull()
  })

  it('header follows the setting outside a block', () => {
    seedSettings({ sessionLength: 60 })
    renderApp()
    expect(screen.getByText('0 / 60')).not.toBeNull()
    openDrawer()
    fireEvent.click(screen.getByRole('button', { name: '20' }))
    expect(screen.getByText('0 / 20')).not.toBeNull()
  })

  it('level change after completion resets the header', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, [], [], 2)
    openDrawer()
    fireEvent.click(screen.getByRole('button', { name: '40' }))
    clickLevel(3)
    expect(screen.getByText('0 / 40')).not.toBeNull()
  })

  it('header buttons reflect the current level and interval', () => {
    renderApp()
    clickLevel(3)
    clickSpeed(2500)
    expect(screen.getByRole('button', { name: '3-back' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: '2.5 s' }).getAttribute('aria-pressed')).toBe('true')
    const trials = Array.from({ length: 20 }, (_, i) => ({ pos: i % 9, letter: LETTERS_5[i % 5] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    for (const button of screen.getAllByRole('button', { name: /-back$/ })) {
      expect((button as HTMLButtonElement).disabled).toBe(true)
    }
    for (const button of screen.getAllByRole('button', { name: /\d s$/ })) {
      expect((button as HTMLButtonElement).disabled).toBe(true)
    }
  })

  it('action-bar audio follows the block while running', () => {
    renderApp()
    const trials = Array.from({ length: 20 }, (_, i) => ({ pos: i % 9, letter: LETTERS_5[i % 5] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    expect(buttonNamed('Sound').disabled).toBe(false)
    clickStop()
    openDrawer()
    fireEvent.click(screen.getByRole('switch', { name: 'Audio cues' }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    expect(buttonNamed('Sound').disabled).toBe(true)
  })

  it('action-bar audio follows the setting outside a block', () => {
    renderApp()
    expect(buttonNamed('Sound').disabled).toBe(false)
    openDrawer()
    fireEvent.click(screen.getByRole('switch', { name: 'Audio cues' }))
    expect(buttonNamed('Sound').disabled).toBe(true)
  })

  it('a later setting change does not change the running block', () => {
    renderApp()
    const trials = Array.from({ length: 20 }, (_, i) => ({ pos: i % 9, letter: LETTERS_5[i % 5] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    openDrawer()
    fireEvent.click(screen.getByRole('switch', { name: 'Audio cues' }))
    expect(buttonNamed('Sound').disabled).toBe(false)
  })

  it('the position and sound buttons route to the presses', () => {
    renderApp()
    const trials = Array.from({ length: 20 }, (_, i) => ({ pos: i % 9, letter: LETTERS_5[i % 5] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    fireEvent.click(screen.getByRole('button', { name: 'Position' }))
    expect(screen.getByRole('button', { name: 'Position' }).getAttribute('aria-pressed')).toBe(
      'true',
    )
    expect(screen.getByRole('button', { name: 'Sound' }).getAttribute('aria-pressed')).toBe('false')
    clickStop()
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    fireEvent.click(screen.getByRole('button', { name: 'Sound' }))
    expect(screen.getByRole('button', { name: 'Sound' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'Position' }).getAttribute('aria-pressed')).toBe(
      'false',
    )
  })

  it('start begins a block and closes the panels', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, [], [], 2)
    clickLevel(3)
    openDrawer()
    clickStart()
    expect(screen.getByText('1 / 20')).not.toBeNull()
    expect(document.querySelector('[data-state="lit"]')).not.toBeNull()
    expect(speakSpy).toHaveBeenCalled()
    expect(
      speakSpy.mock.calls.some((call) => call[0] && call[0].text === BLOCK_57_LETTERS[0]),
    ).toBe(true)
    expect(screen.queryByRole('dialog', { name: 'Settings' })).toBeNull()
    expect(screen.queryByRole('complementary', { name: 'Block progress summary' })).toBeNull()
  })

  it('stop ends the block', () => {
    renderApp()
    const trials = Array.from({ length: 20 }, (_, i) => ({ pos: i % 9, letter: LETTERS_5[i % 5] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    act(() => vi.advanceTimersByTime(400))
    const cancelBefore = cancelCalls
    clickStop()
    expect(screen.getByText('0 / 20')).not.toBeNull()
    expect(document.querySelector('[data-state="lit"]')).toBeNull()
    expect(cancelCalls).toBe(cancelBefore + 1)
  })

  it('restart after stop has full timing', () => {
    renderApp()
    const trials = Array.from({ length: 20 }, (_, i) => ({ pos: i % 9, letter: LETTERS_5[i % 5] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    act(() => vi.advanceTimersByTime(400))
    clickStop()
    clickSpeed(2500)
    act(() => vi.advanceTimersByTime(2100))
    clickStart()
    act(() => vi.advanceTimersByTime(1124))
    expect(document.querySelector('[data-state="lit"]')).not.toBeNull()
    act(() => vi.advanceTimersByTime(1))
    expect(document.querySelector('[data-state="lit"]')).toBeNull()
  })

  it('next block closes the panel and starts a block', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, [], [], 2)
    fireEvent.click(screen.getByRole('button', { name: 'Next block' }))
    expect(screen.queryByRole('complementary', { name: 'Block progress summary' })).toBeNull()
    expect(screen.queryByRole('dialog', { name: 'Settings' })).toBeNull()
    expect(screen.getByText('1 / 20')).not.toBeNull()
  })

  it('next block with the drawer open closes the drawer and the panel and starts a block', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, [], [], 2)
    openDrawer()
    fireEvent.click(screen.getByRole('button', { name: 'Next block' }))
    expect(screen.queryByRole('dialog', { name: 'Settings' })).toBeNull()
    expect(screen.queryByRole('complementary', { name: 'Block progress summary' })).toBeNull()
    expect(screen.getByText('1 / 20')).not.toBeNull()
  })

  it('panel opens on completion', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, [], [], 2)
    expect(screen.queryByRole('complementary', { name: 'Block progress summary' })).not.toBeNull()
  })

  it('panel stays open after a level or speed change', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, [], [], 2)
    clickLevel(3)
    clickSpeed(2500)
    expect(screen.queryByRole('complementary', { name: 'Block progress summary' })).not.toBeNull()
  })

  it('panel closes on close', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, [], [], 2)
    completePanelState()
    fireEvent.click(screen.getByRole('button', { name: 'Close summary' }))
    expect(screen.queryByRole('complementary', { name: 'Block progress summary' })).toBeNull()
  })

  it('panel closes on a new block after a level change', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, [], [], 2)
    completePanelState()
    clickLevel(3)
    expect(screen.queryByRole('complementary', { name: 'Block progress summary' })).not.toBeNull()
    clickStart()
    expect(screen.queryByRole('complementary', { name: 'Block progress summary' })).toBeNull()
  })

  it('panel opens again after a second block', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, [], [], 2)
    completePanelState()
    const trials = BLOCK_57_POS.map((pos, i) => ({ pos, letter: BLOCK_57_LETTERS[i] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    fireEvent.click(screen.getByRole('button', { name: 'Next block' }))
    for (let step = 0; step < 20; step++) act(() => vi.advanceTimersByTime(2000))
    expect(screen.queryByRole('complementary', { name: 'Block progress summary' })).not.toBeNull()
  })

  it(`panel shows the finished block's stats and audio state`, () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, BLOCK_57_A, BLOCK_57_L, 2)
    completePanelState()
    expect(within(positionCard()).getByText('57%')).not.toBeNull()
    expect(within(positionCard()).getByText('4H · 2M · 1FA')).not.toBeNull()
    expect(within(soundCard()).getByText('11%')).not.toBeNull()
    expect(within(soundCard()).getByText('1H · 5M · 3FA')).not.toBeNull()
  })

  it('sound card keeps its percentage when audio is turned off', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, BLOCK_57_A, BLOCK_57_L, 2)
    completePanelState()
    expect(within(soundCard()).getByText('11%')).not.toBeNull()
    openDrawer()
    fireEvent.click(screen.getByRole('switch', { name: 'Audio cues' }))
    expect(within(soundCard()).getByText('11%')).not.toBeNull()
  })

  it(`muted block's card stays "Muted" when audio is turned on`, () => {
    seedSettings({ audioEnabled: false })
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, BLOCK_57_A, BLOCK_57_L, 2)
    completePanelState()
    openDrawer()
    fireEvent.click(screen.getByRole('switch', { name: 'Audio cues' }))
    expect(within(soundCard()).getByText('Muted')).not.toBeNull()
    expect(within(soundCard()).getByText('Silent mode')).not.toBeNull()
  })

  it('muted block shows "Muted" and "Silent mode"', () => {
    seedSettings({ audioEnabled: false })
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, BLOCK_57_A, BLOCK_57_L, 2)
    completePanelState()
    expect(within(soundCard()).getByText('Muted')).not.toBeNull()
    expect(within(soundCard()).getByText('Silent mode')).not.toBeNull()
  })

  it('panel level, session length and interval follow current values', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, BLOCK_57_A, BLOCK_57_L, 2)
    completePanelState()
    clickLevel(3)
    clickSpeed(2500)
    openDrawer()
    fireEvent.click(screen.getByRole('button', { name: '40' }))
    expect(screen.getByText('3-back · 40 trials · 2.5 s')).not.toBeNull()
    expect(within(positionCard()).getByText('57%')).not.toBeNull()
  })

  it('after completion the panel session length follows the setting while the header keeps the block length', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, BLOCK_57_A, BLOCK_57_L, 2)
    completePanelState()
    openDrawer()
    fireEvent.click(screen.getByRole('button', { name: '40' }))
    expect(screen.getByText('2-back · 40 trials · 2.0 s')).not.toBeNull()
    expect(screen.getByText('20 / 20')).not.toBeNull()
  })

  it('hint line shows the exact text per phase at level 3', () => {
    renderApp()
    clickLevel(3)
    expect(
      screen.getByText('Press Start to begin a 3-back block. Match Position (A) or Sound (L).'),
    ).not.toBeNull()
    const trials = Array.from({ length: 20 }, (_, i) => ({ pos: i % 9, letter: LETTERS_5[i % 5] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 3, LETTERS_5))
    clickStart()
    expect(screen.getByText('Matching 3 steps back. Stay focused on the grid.')).not.toBeNull()
    act(() => vi.advanceTimersByTime(400))
    clickStop()
    expect(screen.getByText('Block stopped. Press Start to begin a 3-back block.')).not.toBeNull()
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 3, LETTERS_5))
    clickStart()
    for (let step = 0; step < 20; step++) act(() => vi.advanceTimersByTime(2000))
    expect(screen.getByText('Block complete. Review your channel scores below.')).not.toBeNull()
  })

  it('header open-settings opens the drawer', () => {
    renderApp()
    openDrawer()
    expect(screen.getByRole('dialog', { name: 'Settings' })).not.toBeNull()
  })

  it('settings drawer close control closes the drawer', () => {
    renderApp()
    openDrawer()
    expect(screen.getByRole('dialog', { name: 'Settings' })).not.toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Close settings' }))
    expect(screen.queryByRole('dialog', { name: 'Settings' })).toBeNull()
  })

  it('visual hints on shows the hint marker on the lit cell', () => {
    renderApp()
    openDrawer()
    fireEvent.click(screen.getByRole('switch', { name: 'Visual hints' }))
    const trials = trialsFor(20, 4, 'C')
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    expect(document.querySelector('[data-hint="ring"]')).not.toBeNull()
    expect(storedSetting('visualHints')).toBe(true)
  })

  it('male voice sets the utterance pitch', () => {
    renderApp()
    openDrawer()
    fireEvent.click(screen.getByRole('button', { name: 'Male' }))
    const trials = trialsFor(20, 0, 'C')
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    expect(lastUtterance!.pitch).toBe(0.78)
    expect(storedSetting('voiceType')).toBe('male')
  })

  it('choosing the female voice is saved and used when male is stored', () => {
    seedSettings({ voiceType: 'male' })
    renderApp()
    openDrawer()
    fireEvent.click(screen.getByRole('button', { name: 'Female' }))
    const trials = trialsFor(20, 0, 'C')
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    expect(storedSetting('voiceType')).toBe('female')
    expect(lastUtterance!.pitch).toBe(1.18)
  })

  it('9-letter set speaks a letter outside the 5-letter set', () => {
    seedSettings({ letterSetSize: 9 })
    renderApp()
    const letters = [
      'L',
      'M',
      'R',
      'T',
      'A',
      'B',
      'C',
      'G',
      'K',
      'L',
      'M',
      'R',
      'T',
      'A',
      'B',
      'C',
      'G',
      'K',
      'L',
      'M',
    ]
    const trials = letters.map((letter) => ({ pos: 4, letter }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_9))
    clickStart()
    expect(['L', 'M', 'R', 'T']).toContain(lastUtterance!.text)
    expect(storedSetting('letterSetSize')).toBe(9)
  })

  it('choosing the 5-letter set is saved and used when 9 is stored', () => {
    seedSettings({ letterSetSize: 9 })
    renderApp()
    openDrawer()
    fireEvent.click(screen.getByRole('button', { name: '5 consonants' }))
    const trials = trialsFor(20, 4, 'C')
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    expect(['C', 'G', 'K', 'A', 'B']).toContain(lastUtterance!.text)
    expect(storedSetting('letterSetSize')).toBe(5)
  })

  it('drawer shows the stored non-default settings when opened', () => {
    seedSettings({
      audioEnabled: false,
      visualHints: true,
      letterSetSize: 9,
      voiceType: 'male',
      sessionLength: 60,
    })
    renderApp()
    openDrawer()
    expect(screen.getByRole('switch', { name: 'Audio cues' }).getAttribute('aria-checked')).toBe(
      'false',
    )
    expect(screen.getByRole('switch', { name: 'Visual hints' }).getAttribute('aria-checked')).toBe(
      'true',
    )
    expect(screen.getByRole('button', { name: '9 consonants' }).getAttribute('aria-pressed')).toBe(
      'true',
    )
    expect(screen.getByRole('button', { name: 'Male' }).getAttribute('aria-pressed')).toBe('true')
  })

  it('settings changes are saved', () => {
    renderApp()
    openDrawer()
    fireEvent.click(screen.getByRole('switch', { name: 'Audio cues' }))
    expect(storedSetting('audioEnabled')).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: '40' }))
    expect(storedSetting('sessionLength')).toBe(40)
  })

  it('toggling audio leaves every other setting unchanged when visual hints are stored on', () => {
    seedSettings({
      audioEnabled: true,
      visualHints: true,
      letterSetSize: 9,
      voiceType: 'male',
      sessionLength: 60,
    })
    renderApp()
    openDrawer()
    fireEvent.click(screen.getByRole('switch', { name: 'Audio cues' }))
    expect(storedSetting('audioEnabled')).toBe(false)
    expect(storedSetting('visualHints')).toBe(true)
    expect(storedSetting('letterSetSize')).toBe(9)
    expect(storedSetting('voiceType')).toBe('male')
    expect(storedSetting('sessionLength')).toBe(60)
  })

  it('best cleared N is read once and saved', () => {
    window.localStorage.setItem(BEST_N_KEY, '3')
    renderApp()
    expect(bestNReads()).toBe(1)
    clickLevel(4)
    startBlock(BLOCK_4BACK_POS, BLOCK_4BACK_LETTERS, [], [], 4)
    expect(bestNReads()).toBe(1)
    expect(window.localStorage.getItem(BEST_N_KEY)).toBe('4')
    expect(screen.getByText('Best: 4-back')).not.toBeNull()
  })

  it('best cleared N stays at the stored 3 after an uncleared 2-back block', () => {
    window.localStorage.setItem(BEST_N_KEY, '3')
    renderApp()
    expect(bestNReads()).toBe(1)
    startBlock(BLOCK_BEST3_POS, BLOCK_BEST3_LETTERS, BLOCK_BEST3_A, [], 2)
    expect(bestNReads()).toBe(1)
    expect(window.localStorage.getItem(BEST_N_KEY)).toBe('3')
    expect(screen.getByText('Best: 3-back')).not.toBeNull()
  })

  it('best cleared N is not lowered', () => {
    window.localStorage.setItem(BEST_N_KEY, '4')
    renderApp()
    const trials = BLOCK_NOT_LOWERED_POS.map((pos, i) => ({
      pos,
      letter: BLOCK_NOT_LOWERED_LETTERS[i],
    }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    for (let trial = 0; trial < 20; trial++) {
      if (trial >= 2) pressA()
      if (trial >= 4) pressL()
      act(() => vi.advanceTimersByTime(2000))
    }
    expect(window.localStorage.getItem(BEST_N_KEY)).toBe('4')
  })

  it('A and L route to the presses', () => {
    renderApp()
    const trials = Array.from({ length: 20 }, (_, i) => ({ pos: i % 9, letter: LETTERS_5[i % 5] }))
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    pressA()
    expect(screen.getByRole('button', { name: 'Position' }).getAttribute('aria-pressed')).toBe(
      'true',
    )
    expect(screen.getByRole('button', { name: 'Sound' }).getAttribute('aria-pressed')).toBe('false')
    clickStop()
    vi.spyOn(Math, 'random').mockImplementation(rngFromTrials(trials, 2, LETTERS_5))
    clickStart()
    pressL()
    expect(screen.getByRole('button', { name: 'Sound' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'Position' }).getAttribute('aria-pressed')).toBe(
      'false',
    )
  })

  it('Escape closes the settings drawer first', () => {
    renderApp()
    startBlock(BLOCK_57_POS, BLOCK_57_LETTERS, [], [], 2)
    completePanelState()
    openDrawer()
    expect(screen.getByRole('dialog', { name: 'Settings' })).not.toBeNull()
    pressEscape()
    expect(screen.queryByRole('dialog', { name: 'Settings' })).toBeNull()
    expect(screen.queryByRole('complementary', { name: 'Block progress summary' })).not.toBeNull()
    pressEscape()
    expect(screen.queryByRole('complementary', { name: 'Block progress summary' })).toBeNull()
  })

  it('the document title and description match the reference', () => {
    const document = parseIndex()
    expect(document.title).toBe('Dual N-Back')
    const description = document.querySelector('meta[name="description"]')
    expect(description).not.toBeNull()
    expect(description?.getAttribute('content')).toBe(
      'A focused Dual N-Back working memory training game with configurable N-levels, stimulus pacing, spoken audio cues, and block performance summaries.',
    )
  })

  it('the body classes and fonts match the reference', () => {
    const document = parseIndex()
    expect(document.body.className).toBe(REFERENCE_BODY_CLASSES)
    const fontsLink = document.querySelector(
      'link[rel="stylesheet"][href*="fonts.googleapis.com/css2"]',
    )
    expect(fontsLink).not.toBeNull()
    const href = fontsLink?.getAttribute('href') ?? ''
    expect(href).toContain('IBM+Plex+Mono:wght@500')
    expect(href).toContain('Inter:wght@400;600')
    expect(href).toContain('Plus+Jakarta+Sans:wght@600;700')
    expect(href).toContain('display=swap')
  })

  it('the page content is centred in a limited width column', () => {
    renderApp()
    const root = document.querySelector(`div[class="${REFERENCE_ROOT_CLASSES}"]`)
    expect(root).not.toBeNull()
    expect(root?.className).toBe(REFERENCE_ROOT_CLASSES)
    expect(root?.contains(screen.getByText('0 / 20'))).toBe(true)
    expect(root?.contains(screen.getByRole('button', { name: 'Start' }))).toBe(true)
    const cells = Array.from(document.querySelectorAll('[role="gridcell"]'))
    expect(cells.length).toBe(9)
    expect(cells.every((cell) => root?.contains(cell))).toBe(true)
  })
})
