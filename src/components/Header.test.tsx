// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { Header } from './Header'
import type { IntervalMs, NLevel, SessionLength } from '../domain/types'

type Props = {
  nLevel?: NLevel
  intervalMs?: IntervalMs
  trialNumber?: number
  sessionLength?: SessionLength
  running?: boolean
}

const LEVEL_NAMES = ['1-back', '2-back', '3-back', '4-back'] as const
const SPEED_NAMES = ['2.5 s', '2.0 s', '1.5 s'] as const

function renderHeader(props: Props = {}) {
  const onSelectLevel = vi.fn()
  const onSelectSpeed = vi.fn()
  const onOpenSettings = vi.fn()
  const result = render(
    <Header
      nLevel={props.nLevel ?? 3}
      intervalMs={props.intervalMs ?? 1500}
      sessionLength={props.sessionLength ?? 40}
      trialNumber={props.trialNumber ?? 0}
      running={props.running ?? false}
      onSelectLevel={onSelectLevel}
      onSelectSpeed={onSelectSpeed}
      onOpenSettings={onOpenSettings}
    />,
  )
  return {
    container: result.container as HTMLElement,
    onSelectLevel,
    onSelectSpeed,
    onOpenSettings,
  }
}

function buttonByName(name: string) {
  return screen.getByRole<HTMLButtonElement>('button', { name })
}

function isPressed(button: HTMLElement) {
  return button.getAttribute('aria-pressed') === 'true'
}

function isDisabled(button: HTMLButtonElement) {
  return button.disabled
}

function expectSevenButtons(nLevel: number, intervalMs: number, running: boolean) {
  const pressedLevel = `${nLevel}-back`
  const pressedSpeed = `${(intervalMs / 1000).toFixed(1)} s`
  for (const name of [...LEVEL_NAMES, ...SPEED_NAMES]) {
    const button = buttonByName(name)
    expect(isPressed(button)).toBe(name === pressedLevel || name === pressedSpeed)
    expect(isDisabled(button)).toBe(running)
  }
}

function expectCounter(text: string) {
  const counter = screen.getByRole('group', { name: 'Trial counter' })
  expect(counter.textContent).toBe(text)
}

function expectIconsDecorative(container: HTMLElement) {
  const icons = container.querySelectorAll('svg[aria-hidden="true"]')
  expect(icons).toHaveLength(2)
}

describe('Header', () => {
  afterEach(() => {
    cleanup()
  })

  it('the title is a level-1 heading and icons are decorative', () => {
    const { container } = renderHeader({
      nLevel: 3,
      intervalMs: 1500,
      sessionLength: 40,
      trialNumber: 0,
    })
    expect(screen.getByRole('heading', { level: 1, name: 'Dual N-Back' })).toBeTruthy()
    expect(screen.getByRole('group', { name: 'N-back level' })).toBeTruthy()
    expect(screen.getByRole('group', { name: 'Stimulus interval' })).toBeTruthy()
    expectIconsDecorative(container)
    expectSevenButtons(3, 1500, false)
  })

  it('n-level 3 presses only the 3-back button', () => {
    renderHeader({ nLevel: 3, intervalMs: 1500, sessionLength: 40, trialNumber: 0 })
    expectSevenButtons(3, 1500, false)
  })

  it('n-level 4 presses only the 4-back button while running', () => {
    renderHeader({ nLevel: 4, intervalMs: 1500, sessionLength: 60, running: true })
    expectSevenButtons(4, 1500, true)
  })

  it('n-level 2 presses only the 2-back button', () => {
    renderHeader({ nLevel: 2, intervalMs: 2000, sessionLength: 40, trialNumber: 0 })
    expectSevenButtons(2, 2000, false)
  })

  it('n-level 1 presses only the 1-back button', () => {
    renderHeader({ nLevel: 1, intervalMs: 2500, sessionLength: 60, trialNumber: 0 })
    expectSevenButtons(1, 2500, false)
  })

  it('interval 1500 presses only the 1.5 s button', () => {
    renderHeader({ nLevel: 3, intervalMs: 1500, sessionLength: 40, trialNumber: 0 })
    expectSevenButtons(3, 1500, false)
  })

  it('interval 1500 presses only the 1.5 s button while running', () => {
    renderHeader({ nLevel: 4, intervalMs: 1500, sessionLength: 60, running: true })
    expectSevenButtons(4, 1500, true)
  })

  it('interval 2000 presses only the 2.0 s button', () => {
    renderHeader({ nLevel: 3, intervalMs: 2000, sessionLength: 40, trialNumber: 0 })
    expectSevenButtons(3, 2000, false)
  })

  it('interval 2500 presses only the 2.5 s button', () => {
    renderHeader({ nLevel: 4, intervalMs: 2500, sessionLength: 60, trialNumber: 0 })
    expectSevenButtons(4, 2500, false)
  })

  it('clicking a non-pressed level button reports that level', () => {
    const { onSelectLevel, onSelectSpeed, onOpenSettings } = renderHeader({
      nLevel: 3,
      intervalMs: 1500,
      sessionLength: 40,
    })
    buttonByName('1-back').click()
    expect(onSelectLevel).toHaveBeenCalledTimes(1)
    expect(onSelectLevel).toHaveBeenCalledWith(1)
    expect(onSelectSpeed).not.toHaveBeenCalled()
    expect(onOpenSettings).not.toHaveBeenCalled()
    expectSevenButtons(3, 1500, false)
  })

  it('clicking the pressed level button still reports the level', () => {
    const { onSelectLevel, onSelectSpeed, onOpenSettings } = renderHeader({
      nLevel: 3,
      intervalMs: 1500,
      sessionLength: 40,
    })
    buttonByName('3-back').click()
    expect(onSelectLevel).toHaveBeenCalledTimes(1)
    expect(onSelectLevel).toHaveBeenCalledWith(3)
    expect(onSelectSpeed).not.toHaveBeenCalled()
    expect(onOpenSettings).not.toHaveBeenCalled()
    expectSevenButtons(3, 1500, false)
  })

  it('clicking each level button in order reports 1, 2, 3, 4', () => {
    const { onSelectLevel, onSelectSpeed, onOpenSettings } = renderHeader({
      nLevel: 3,
      intervalMs: 1500,
      sessionLength: 40,
    })
    for (const name of LEVEL_NAMES) {
      buttonByName(name).click()
    }
    expect(onSelectLevel.mock.calls).toEqual([[1], [2], [3], [4]])
    expect(onSelectSpeed).not.toHaveBeenCalled()
    expect(onOpenSettings).not.toHaveBeenCalled()
    expectSevenButtons(3, 1500, false)
  })

  it('clicking a level button while running reports nothing', () => {
    const { onSelectLevel, onSelectSpeed, onOpenSettings } = renderHeader({
      nLevel: 4,
      intervalMs: 1500,
      sessionLength: 60,
      running: true,
    })
    buttonByName('2-back').click()
    expect(onSelectLevel).not.toHaveBeenCalled()
    expect(onSelectSpeed).not.toHaveBeenCalled()
    expect(onOpenSettings).not.toHaveBeenCalled()
    expectSevenButtons(4, 1500, true)
  })

  it('clicking a non-pressed speed button reports that speed', () => {
    const { onSelectLevel, onSelectSpeed, onOpenSettings } = renderHeader({
      nLevel: 3,
      intervalMs: 1500,
      sessionLength: 40,
    })
    buttonByName('2.0 s').click()
    expect(onSelectSpeed).toHaveBeenCalledTimes(1)
    expect(onSelectSpeed).toHaveBeenCalledWith(2000)
    expect(onSelectLevel).not.toHaveBeenCalled()
    expect(onOpenSettings).not.toHaveBeenCalled()
    expectSevenButtons(3, 1500, false)
  })

  it('clicking the pressed speed button still reports the speed', () => {
    const { onSelectLevel, onSelectSpeed, onOpenSettings } = renderHeader({
      nLevel: 3,
      intervalMs: 1500,
      sessionLength: 40,
    })
    buttonByName('1.5 s').click()
    expect(onSelectSpeed).toHaveBeenCalledTimes(1)
    expect(onSelectSpeed).toHaveBeenCalledWith(1500)
    expect(onSelectLevel).not.toHaveBeenCalled()
    expect(onOpenSettings).not.toHaveBeenCalled()
    expectSevenButtons(3, 1500, false)
  })

  it('clicking each speed button in order reports 2500, 2000, 1500', () => {
    const { onSelectLevel, onSelectSpeed, onOpenSettings } = renderHeader({
      nLevel: 3,
      intervalMs: 1500,
      sessionLength: 40,
    })
    for (const name of SPEED_NAMES) {
      buttonByName(name).click()
    }
    expect(onSelectSpeed.mock.calls).toEqual([[2500], [2000], [1500]])
    expect(onSelectLevel).not.toHaveBeenCalled()
    expect(onOpenSettings).not.toHaveBeenCalled()
    expectSevenButtons(3, 1500, false)
  })

  it('clicking a speed button while running reports nothing', () => {
    const { onSelectLevel, onSelectSpeed, onOpenSettings } = renderHeader({
      nLevel: 3,
      intervalMs: 1500,
      sessionLength: 40,
      running: true,
    })
    buttonByName('2.5 s').click()
    expect(onSelectLevel).not.toHaveBeenCalled()
    expect(onSelectSpeed).not.toHaveBeenCalled()
    expect(onOpenSettings).not.toHaveBeenCalled()
    expectSevenButtons(3, 1500, true)
  })

  it('clicking Open settings while not running reports a click', () => {
    const { onSelectLevel, onSelectSpeed, onOpenSettings } = renderHeader({
      nLevel: 3,
      intervalMs: 1500,
      sessionLength: 40,
    })
    const button = buttonByName('Open settings')
    expect(isDisabled(button)).toBe(false)
    button.click()
    expect(onOpenSettings).toHaveBeenCalledTimes(1)
    expect(onSelectLevel).not.toHaveBeenCalled()
    expect(onSelectSpeed).not.toHaveBeenCalled()
    expectSevenButtons(3, 1500, false)
  })

  it('clicking Open settings while running reports a click', () => {
    const { onSelectLevel, onSelectSpeed, onOpenSettings } = renderHeader({
      nLevel: 4,
      intervalMs: 1500,
      sessionLength: 60,
      running: true,
    })
    const button = buttonByName('Open settings')
    expect(isDisabled(button)).toBe(false)
    button.click()
    expect(onOpenSettings).toHaveBeenCalledTimes(1)
    expect(onSelectLevel).not.toHaveBeenCalled()
    expect(onSelectSpeed).not.toHaveBeenCalled()
    expectSevenButtons(4, 1500, true)
  })

  it('while running, all seven buttons are disabled and clicks report nothing', () => {
    const { onSelectLevel, onSelectSpeed, onOpenSettings } = renderHeader({
      nLevel: 3,
      intervalMs: 1500,
      sessionLength: 40,
      running: true,
    })
    for (const name of [...LEVEL_NAMES, ...SPEED_NAMES]) {
      const button = buttonByName(name)
      expect(isDisabled(button)).toBe(true)
      expect(isPressed(button)).toBe(name === '3-back' || name === '1.5 s')
      button.click()
    }
    expect(onSelectLevel).not.toHaveBeenCalled()
    expect(onSelectSpeed).not.toHaveBeenCalled()
    expect(onOpenSettings).not.toHaveBeenCalled()
    expectSevenButtons(3, 1500, true)
  })

  it('while not running, all seven buttons are enabled', () => {
    renderHeader({ nLevel: 4, intervalMs: 1500, sessionLength: 60, trialNumber: 0 })
    for (const name of [...LEVEL_NAMES, ...SPEED_NAMES]) {
      expect(isDisabled(buttonByName(name))).toBe(false)
    }
    expect(isDisabled(buttonByName('Open settings'))).toBe(false)
    expectSevenButtons(4, 1500, false)
  })

  it('the counter reads Trial 0 / 40', () => {
    renderHeader({ nLevel: 3, intervalMs: 1500, sessionLength: 40, trialNumber: 0 })
    expectCounter('Trial 0 / 40')
    expectSevenButtons(3, 1500, false)
  })

  it('the counter reads Trial 17 / 60 while running', () => {
    renderHeader({
      nLevel: 4,
      intervalMs: 1500,
      sessionLength: 60,
      trialNumber: 17,
      running: true,
    })
    expectCounter('Trial 17 / 60')
    expectSevenButtons(4, 1500, true)
  })
})
