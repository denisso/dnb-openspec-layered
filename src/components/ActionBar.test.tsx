// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { ActionBar } from './ActionBar'
import type { GamePhase } from '../domain/types'

type Props = Partial<{
  phase: GamePhase
  audioEnabled: boolean
  posPressed: boolean
  sndPressed: boolean
}>

const PHASE_LABEL: Record<GamePhase, string> = {
  idle: 'Start',
  running: 'Stop',
  complete: 'Next',
  stopped: 'Start',
}

function renderBar(props: Props = {}) {
  const onPositionPress = vi.fn()
  const onSoundPress = vi.fn()
  const onStartStop = vi.fn()
  const element = (next: Props) => (
    <ActionBar
      phase={next.phase ?? 'running'}
      audioEnabled={next.audioEnabled ?? true}
      posPressed={next.posPressed ?? false}
      sndPressed={next.sndPressed ?? false}
      onPositionPress={onPositionPress}
      onSoundPress={onSoundPress}
      onStartStop={onStartStop}
    />
  )
  const result = render(element(props))
  return {
    container: result.container as HTMLElement,
    rerender: (next: Props) => result.rerender(element(next)),
    onPositionPress,
    onSoundPress,
    onStartStop,
  }
}

function buttonByName(name: string) {
  return screen.getByRole<HTMLButtonElement>('button', { name })
}

function buttonsInOrder() {
  return screen.getAllByRole<HTMLButtonElement>('button')
}

function expectBar(
  phase: GamePhase,
  audioEnabled: boolean,
  posPressed: boolean,
  sndPressed: boolean,
) {
  const buttons = buttonsInOrder()
  expect(buttons).toHaveLength(3)
  expect(buttonByName('Position')).toBe(buttons[0])
  expect(buttonByName('Sound')).toBe(buttons[1])
  expect(buttonByName(PHASE_LABEL[phase])).toBe(buttons[2])
  expect(buttons[0].textContent).toBe('PositionA')
  expect(buttons[1].textContent).toBe('SoundL')
  expect(buttons[2].textContent).toBe(PHASE_LABEL[phase])
  expect(buttons[0].getAttribute('aria-keyshortcuts')).toBe('A')
  expect(buttons[1].getAttribute('aria-keyshortcuts')).toBe('L')
  expect(buttons[2].getAttribute('aria-keyshortcuts')).toBeNull()
  expect(buttons[0].getAttribute('aria-pressed')).toBe(posPressed ? 'true' : 'false')
  expect(buttons[1].getAttribute('aria-pressed')).toBe(sndPressed ? 'true' : 'false')
  expect(buttons[2].getAttribute('aria-pressed')).toBeNull()
  expect(buttons[0].disabled).toBe(false)
  expect(buttons[1].disabled).toBe(!audioEnabled)
  expect(buttons[2].disabled).toBe(false)
  expect(buttons.every((button) => button.querySelectorAll('svg').length === 1)).toBe(true)
  expect(buttonByName('Position').querySelector('span[aria-hidden="true"]')?.textContent).toBe('A')
  expect(buttonByName('Sound').querySelector('span[aria-hidden="true"]')?.textContent).toBe('L')
  const icons = buttons.flatMap((button) => Array.from(button.querySelectorAll('svg')))
  expect(icons).toHaveLength(3)
  expect(icons.every((icon) => icon.getAttribute('aria-hidden') === 'true')).toBe(true)
}

describe('ActionBar', () => {
  afterEach(() => {
    cleanup()
  })

  it('the position button is first and pressed while idle', () => {
    const { onPositionPress, onSoundPress, onStartStop } = renderBar({
      phase: 'idle',
      audioEnabled: true,
      posPressed: true,
      sndPressed: false,
    })
    expectBar('idle', true, true, false)
    const button = buttonsInOrder()[0]
    const pressed = button.getAttribute('aria-pressed')
    fireEvent.click(button)
    expect(onPositionPress).toHaveBeenCalledTimes(1)
    expect(onSoundPress).not.toHaveBeenCalled()
    expect(onStartStop).not.toHaveBeenCalled()
    expect(button.getAttribute('aria-pressed')).toBe(pressed)
  })

  it('the position button is first and not pressed while stopped', () => {
    const { onPositionPress, onSoundPress, onStartStop } = renderBar({
      phase: 'stopped',
      audioEnabled: true,
      posPressed: false,
      sndPressed: true,
    })
    expectBar('stopped', true, false, true)
    expect(onPositionPress).not.toHaveBeenCalled()
    expect(onSoundPress).not.toHaveBeenCalled()
    expect(onStartStop).not.toHaveBeenCalled()
  })

  it('the sound button is second, pressed and enabled while running', () => {
    const { onPositionPress, onSoundPress, onStartStop } = renderBar({
      phase: 'running',
      audioEnabled: true,
      posPressed: false,
      sndPressed: true,
    })
    expectBar('running', true, false, true)
    const button = buttonsInOrder()[1]
    const pressed = button.getAttribute('aria-pressed')
    fireEvent.click(button)
    expect(onSoundPress).toHaveBeenCalledTimes(1)
    expect(onPositionPress).not.toHaveBeenCalled()
    expect(onStartStop).not.toHaveBeenCalled()
    expect(button.getAttribute('aria-pressed')).toBe(pressed)
  })

  it('the sound button is disabled and silent when audio is off', () => {
    const { onPositionPress, onSoundPress, onStartStop } = renderBar({
      phase: 'complete',
      audioEnabled: false,
      posPressed: false,
      sndPressed: true,
    })
    expectBar('complete', false, false, true)
    fireEvent.click(buttonByName('Sound'))
    expect(onPositionPress).not.toHaveBeenCalled()
    expect(onSoundPress).not.toHaveBeenCalled()
    expect(onStartStop).not.toHaveBeenCalled()
  })

  it('the sound button is enabled again when audio returns', () => {
    const { rerender } = renderBar({
      phase: 'complete',
      audioEnabled: false,
      posPressed: false,
      sndPressed: false,
    })
    expectBar('complete', false, false, false)
    rerender({ phase: 'complete', audioEnabled: true, posPressed: false, sndPressed: false })
    expectBar('complete', true, false, false)
  })

  it('the sound button stays disabled in every phase when audio is off', () => {
    const { rerender, onPositionPress, onSoundPress, onStartStop } = renderBar({
      phase: 'idle',
      audioEnabled: false,
      posPressed: false,
      sndPressed: true,
    })
    const steps: Array<{ phase: GamePhase; posPressed: boolean; sndPressed: boolean }> = [
      { phase: 'idle', posPressed: false, sndPressed: true },
      { phase: 'running', posPressed: true, sndPressed: false },
      { phase: 'complete', posPressed: false, sndPressed: true },
      { phase: 'stopped', posPressed: true, sndPressed: true },
    ]
    for (const step of steps) {
      const posBefore = onPositionPress.mock.calls.length
      const sndBefore = onSoundPress.mock.calls.length
      const stopBefore = onStartStop.mock.calls.length
      rerender({
        phase: step.phase,
        audioEnabled: false,
        posPressed: step.posPressed,
        sndPressed: step.sndPressed,
      })
      expectBar(step.phase, false, step.posPressed, step.sndPressed)
      fireEvent.click(buttonByName('Position'))
      fireEvent.click(buttonByName('Sound'))
      fireEvent.click(buttonByName(PHASE_LABEL[step.phase]))
      expect(onPositionPress).toHaveBeenCalledTimes(posBefore + 1)
      expect(onStartStop).toHaveBeenCalledTimes(stopBefore + 1)
      expect(onSoundPress).toHaveBeenCalledTimes(sndBefore)
      expect(buttonByName('Sound').disabled).toBe(true)
    }
  })

  it('the primary button reads Stop while running', () => {
    const { onPositionPress, onSoundPress, onStartStop } = renderBar({
      phase: 'running',
      audioEnabled: true,
      posPressed: false,
      sndPressed: false,
    })
    expectBar('running', true, false, false)
    const button = buttonByName('Stop')
    expect(buttonsInOrder()[2]).toBe(button)
    const pressed = button.getAttribute('aria-pressed')
    fireEvent.click(button)
    expect(onStartStop).toHaveBeenCalledTimes(1)
    expect(onPositionPress).not.toHaveBeenCalled()
    expect(onSoundPress).not.toHaveBeenCalled()
    expect(button.getAttribute('aria-pressed')).toBe(pressed)
    expect(button.disabled).toBe(false)
  })

  it('the primary button reads Next when complete', () => {
    renderBar({ phase: 'complete', audioEnabled: true, posPressed: true, sndPressed: false })
    expectBar('complete', true, true, false)
  })

  it('the primary button reads Start when idle', () => {
    renderBar({ phase: 'idle', audioEnabled: true, posPressed: false, sndPressed: true })
    expectBar('idle', true, false, true)
  })

  it('the primary button reads Start when stopped', () => {
    renderBar({ phase: 'stopped', audioEnabled: false, posPressed: true, sndPressed: true })
    expectBar('stopped', false, true, true)
  })

  it('exactly three icons are decorative', () => {
    const { container } = renderBar({
      phase: 'running',
      audioEnabled: true,
      posPressed: true,
      sndPressed: false,
    })
    const buttons = buttonsInOrder()
    expect(buttons).toHaveLength(3)
    expect(buttonByName('Position')).toBe(buttons[0])
    expect(buttonByName('Sound')).toBe(buttons[1])
    expect(buttonByName('Stop')).toBe(buttons[2])
    const icons = container.querySelectorAll('svg')
    expect(icons).toHaveLength(3)
    expect(Array.from(icons).every((icon) => icon.getAttribute('aria-hidden') === 'true')).toBe(
      true,
    )
    for (const button of buttons) {
      expect(button.querySelectorAll('svg')).toHaveLength(1)
    }
  })

  it('a position click reports the position callback only', () => {
    const { onPositionPress, onSoundPress, onStartStop } = renderBar({
      phase: 'idle',
      audioEnabled: true,
      posPressed: true,
      sndPressed: true,
    })
    const button = buttonByName('Position')
    const pressed = button.getAttribute('aria-pressed')
    fireEvent.click(button)
    expect(onPositionPress).toHaveBeenCalledTimes(1)
    expect(onSoundPress).not.toHaveBeenCalled()
    expect(onStartStop).not.toHaveBeenCalled()
    expect(button.getAttribute('aria-pressed')).toBe(pressed)
    expectBar('idle', true, true, true)
  })

  it('a sound click reports the sound callback only', () => {
    const { onPositionPress, onSoundPress, onStartStop } = renderBar({
      phase: 'running',
      audioEnabled: true,
      posPressed: true,
      sndPressed: false,
    })
    const button = buttonByName('Sound')
    const pressed = button.getAttribute('aria-pressed')
    fireEvent.click(button)
    expect(onSoundPress).toHaveBeenCalledTimes(1)
    expect(onPositionPress).not.toHaveBeenCalled()
    expect(onStartStop).not.toHaveBeenCalled()
    expect(button.getAttribute('aria-pressed')).toBe(pressed)
    expectBar('running', true, true, false)
  })

  it('a primary click reports the start/stop callback only', () => {
    const { onPositionPress, onSoundPress, onStartStop } = renderBar({
      phase: 'running',
      audioEnabled: true,
      posPressed: true,
      sndPressed: true,
    })
    const button = buttonByName('Stop')
    fireEvent.click(button)
    expect(onStartStop).toHaveBeenCalledTimes(1)
    expect(onPositionPress).not.toHaveBeenCalled()
    expect(onSoundPress).not.toHaveBeenCalled()
    expectBar('running', true, true, true)
  })

  it('a disabled sound button reports nothing', () => {
    const { onPositionPress, onSoundPress, onStartStop } = renderBar({
      phase: 'complete',
      audioEnabled: false,
      posPressed: false,
      sndPressed: false,
    })
    const button = buttonByName('Sound')
    expect(button.disabled).toBe(true)
    fireEvent.click(button)
    expect(onPositionPress).not.toHaveBeenCalled()
    expect(onSoundPress).not.toHaveBeenCalled()
    expect(onStartStop).not.toHaveBeenCalled()
    expectBar('complete', false, false, false)
  })

  it('every button reports in every phase', () => {
    const { rerender, onPositionPress, onSoundPress, onStartStop } = renderBar({
      phase: 'idle',
      audioEnabled: true,
      posPressed: false,
      sndPressed: false,
    })
    const steps: Array<{ phase: GamePhase; posPressed: boolean; sndPressed: boolean }> = [
      { phase: 'idle', posPressed: false, sndPressed: false },
      { phase: 'running', posPressed: true, sndPressed: false },
      { phase: 'complete', posPressed: false, sndPressed: true },
      { phase: 'stopped', posPressed: true, sndPressed: true },
    ]
    for (const step of steps) {
      const posBefore = onPositionPress.mock.calls.length
      const sndBefore = onSoundPress.mock.calls.length
      const stopBefore = onStartStop.mock.calls.length
      rerender({
        phase: step.phase,
        audioEnabled: true,
        posPressed: step.posPressed,
        sndPressed: step.sndPressed,
      })
      expectBar(step.phase, true, step.posPressed, step.sndPressed)

      const positionPressed = buttonByName('Position').getAttribute('aria-pressed')
      fireEvent.click(buttonByName('Position'))
      expect(onPositionPress).toHaveBeenCalledTimes(posBefore + 1)
      expect(onSoundPress).toHaveBeenCalledTimes(sndBefore)
      expect(onStartStop).toHaveBeenCalledTimes(stopBefore)
      expect(buttonByName('Position').getAttribute('aria-pressed')).toBe(positionPressed)

      const soundPressed = buttonByName('Sound').getAttribute('aria-pressed')
      fireEvent.click(buttonByName('Sound'))
      expect(onSoundPress).toHaveBeenCalledTimes(sndBefore + 1)
      expect(onPositionPress).toHaveBeenCalledTimes(posBefore + 1)
      expect(onStartStop).toHaveBeenCalledTimes(stopBefore)
      expect(buttonByName('Sound').getAttribute('aria-pressed')).toBe(soundPressed)

      fireEvent.click(buttonByName(PHASE_LABEL[step.phase]))
      expect(onStartStop).toHaveBeenCalledTimes(stopBefore + 1)
      expect(onPositionPress).toHaveBeenCalledTimes(posBefore + 1)
      expect(onSoundPress).toHaveBeenCalledTimes(sndBefore + 1)
    }
  })

  it('new values move the pressed flags, the sound disabled state and the primary label', () => {
    const { rerender } = renderBar({
      phase: 'idle',
      audioEnabled: true,
      posPressed: false,
      sndPressed: false,
    })
    const steps: Array<{
      phase: GamePhase
      audioEnabled: boolean
      posPressed: boolean
      sndPressed: boolean
    }> = [
      { phase: 'idle', audioEnabled: true, posPressed: false, sndPressed: false },
      { phase: 'running', audioEnabled: true, posPressed: true, sndPressed: false },
      { phase: 'complete', audioEnabled: false, posPressed: false, sndPressed: true },
      { phase: 'stopped', audioEnabled: true, posPressed: false, sndPressed: false },
    ]
    for (const step of steps) {
      rerender(step)
      expectBar(step.phase, step.audioEnabled, step.posPressed, step.sndPressed)
    }
  })
})
