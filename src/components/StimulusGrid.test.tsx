// @vitest-environment jsdom
import { describe, expect, it, beforeEach, afterEach } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { StimulusGrid } from './StimulusGrid'
import type { CellFeedback } from '../domain/gameReducer'
import type { GamePhase, NLevel } from '../domain/types'

type Props = {
  activeCell?: number | null
  feedback?: { cell: number; kind: CellFeedback } | null
  visualHints?: boolean
  phase?: GamePhase
  nLevel?: NLevel
}

let lastContainer: HTMLElement

beforeEach(() => {
  lastContainer = document.createElement('div')
})

afterEach(() => {
  cleanup()
})

function renderGrid(props: Props = {}) {
  const result = render(
    <StimulusGrid
      activeCell={props.activeCell ?? null}
      feedback={props.feedback ?? null}
      visualHints={props.visualHints ?? false}
      phase={props.phase ?? 'idle'}
      nLevel={props.nLevel ?? 3}
    />,
  )
  lastContainer = result.container as HTMLElement
  return result
}

function cells() {
  return screen.getAllByRole('gridcell')
}

function cellAt(index: number) {
  return cells()[index]
}

function stateOf(index: number) {
  return cellAt(index).getAttribute('data-state')
}

function selectedOf(index: number) {
  return cellAt(index).getAttribute('aria-selected') === 'true'
}

function hintOf(index: number) {
  return cellAt(index).hasAttribute('data-hint')
}

function hintText() {
  const paragraph = lastContainer.querySelector('p')
  return paragraph !== null ? paragraph.textContent : null
}

describe('StimulusGrid', () => {
  const idleStates = Array.from({ length: 9 }, () => 'idle')

  function expectStates(states: string[]) {
    expect(cells()).toHaveLength(9)
    states.forEach((state, index) => {
      expect(stateOf(index)).toBe(state)
    })
  }

  function expectSelection(selected: number | null) {
    for (let index = 0; index < 9; index++) {
      expect(selectedOf(index)).toBe(selected === index)
    }
  }

  function expectHints(indices: number[]) {
    for (let index = 0; index < 9; index++) {
      expect(hintOf(index)).toBe(indices.includes(index))
    }
  }

  it('nothing active leaves all cells idle', () => {
    renderGrid()
    expect(screen.getByRole('grid', { name: '3 by 3 stimulus grid' })).toBeTruthy()
    expectStates(idleStates)
    expectSelection(null)
    expectHints([])
  })

  it('an active cell lights only itself', () => {
    renderGrid({ activeCell: 3 })
    expectStates([...idleStates.slice(0, 3), 'lit', ...idleStates.slice(4)])
    expectSelection(3)
    expectHints([])
  })

  it('a hit feedback cell shows its kind and is not selected', () => {
    renderGrid({ feedback: { cell: 5, kind: 'hit' } })
    expectStates(idleStates.map((state, index) => (index === 5 ? 'hit' : state)))
    expectSelection(null)
    expectHints([])
  })

  it('a miss feedback cell shows its kind and is not selected', () => {
    renderGrid({ feedback: { cell: 7, kind: 'miss' } })
    expectStates(idleStates.map((state, index) => (index === 7 ? 'miss' : state)))
    expectSelection(null)
    expectHints([])
  })

  it('feedback on the active cell shows its kind and is not selected', () => {
    renderGrid({ activeCell: 5, feedback: { cell: 5, kind: 'hit' } })
    expectStates(idleStates.map((state, index) => (index === 5 ? 'hit' : state)))
    expectSelection(null)
    expectHints([])
  })

  it('miss feedback on the active cell shows its kind and is not selected', () => {
    renderGrid({ activeCell: 7, feedback: { cell: 7, kind: 'miss' } })
    expectStates(idleStates.map((state, index) => (index === 7 ? 'miss' : state)))
    expectSelection(null)
    expectHints([])
  })

  it('feedback and an active cell on different cells', () => {
    renderGrid({ activeCell: 3, feedback: { cell: 5, kind: 'miss' } })
    const states = [...idleStates]
    states[3] = 'lit'
    states[5] = 'miss'
    expectStates(states)
    expectSelection(3)
    expectHints([])
  })

  it('an active cell is selected and the others are not', () => {
    renderGrid({ activeCell: 6 })
    expectStates(idleStates.map((state, index) => (index === 6 ? 'lit' : state)))
    expectSelection(6)
    expectHints([])
  })

  it('hints on with feedback on the active cell marks no cell', () => {
    renderGrid({ activeCell: 3, feedback: { cell: 3, kind: 'miss' }, visualHints: true })
    expectStates(idleStates.map((state, index) => (index === 3 ? 'miss' : state)))
    expectSelection(null)
    expectHints([])
  })

  it('hints on with feedback and active on different cells marks only the lit cell', () => {
    renderGrid({ activeCell: 6, feedback: { cell: 2, kind: 'miss' }, visualHints: true })
    const states = [...idleStates]
    states[2] = 'miss'
    states[6] = 'lit'
    expectStates(states)
    expectSelection(6)
    expectHints([6])
  })

  it('hints on marks only the lit cell', () => {
    renderGrid({ activeCell: 3, visualHints: true })
    expectStates(idleStates.map((state, index) => (index === 3 ? 'lit' : state)))
    expectSelection(3)
    expectHints([3])
  })

  it('hints off marks no cell', () => {
    renderGrid({ activeCell: 3, visualHints: false })
    expectStates(idleStates.map((state, index) => (index === 3 ? 'lit' : state)))
    expectSelection(3)
    expectHints([])
  })

  it('hints on with no active cell marks no cell', () => {
    renderGrid({ activeCell: null, visualHints: true })
    expectStates(idleStates)
    expectSelection(null)
    expectHints([])
  })

  it('the idle phase with n-level 3 shows the start hint', () => {
    renderGrid({ phase: 'idle', nLevel: 3 })
    expect(hintText()).toBe('Press Start to begin a 3-back block. Match Position (A) or Sound (L).')
    expectStates(idleStates)
    expectSelection(null)
    expectHints([])
  })

  it('the idle phase with n-level 4 shows the start hint', () => {
    renderGrid({ phase: 'idle', nLevel: 4 })
    expect(hintText()).toBe('Press Start to begin a 4-back block. Match Position (A) or Sound (L).')
    expectStates(idleStates)
    expectSelection(null)
    expectHints([])
  })

  it('the running phase shows the matching hint with n-level 4', () => {
    renderGrid({ phase: 'running', nLevel: 4, activeCell: 3 })
    expect(hintText()).toBe('Matching 4 steps back. Stay focused on the grid.')
    expectStates(idleStates.map((state, index) => (index === 3 ? 'lit' : state)))
    expectSelection(3)
    expectHints([])
  })

  it('the running phase shows the matching hint with n-level 3', () => {
    renderGrid({ phase: 'running', nLevel: 3, activeCell: 3 })
    expect(hintText()).toBe('Matching 3 steps back. Stay focused on the grid.')
    expectStates(idleStates.map((state, index) => (index === 3 ? 'lit' : state)))
    expectSelection(3)
    expectHints([])
  })

  it('the stopped phase shows the stopped hint with n-level 3', () => {
    renderGrid({ phase: 'stopped', nLevel: 3 })
    expect(hintText()).toBe('Block stopped. Press Start to begin a 3-back block.')
    expectStates(idleStates)
    expectSelection(null)
    expectHints([])
  })

  it('the stopped phase shows the stopped hint with n-level 4', () => {
    renderGrid({ phase: 'stopped', nLevel: 4 })
    expect(hintText()).toBe('Block stopped. Press Start to begin a 4-back block.')
    expectStates(idleStates)
    expectSelection(null)
    expectHints([])
  })

  it('the complete phase shows the complete hint', () => {
    renderGrid({ phase: 'complete', nLevel: 4 })
    expect(hintText()).toBe('Block complete. Review your channel scores below.')
    expectStates(idleStates)
    expectSelection(null)
    expectHints([])
  })
})
