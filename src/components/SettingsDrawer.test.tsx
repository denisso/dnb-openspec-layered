// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { SettingsDrawer } from './SettingsDrawer'
import type { GameSettings } from '../domain/types'

const BASELINE: GameSettings = {
  audioEnabled: false,
  visualHints: true,
  letterSetSize: 9,
  voiceType: 'male',
  sessionLength: 40,
}

function renderDrawer(props: Partial<Parameters<typeof SettingsDrawer>[0]> = {}) {
  const onClose = vi.fn()
  const onToggleAudio = vi.fn()
  const onToggleVisualHints = vi.fn()
  const onChangeLetterSet = vi.fn()
  const onChangeVoice = vi.fn()
  const onChangeSessionLength = vi.fn()
  const element = (next: Partial<Parameters<typeof SettingsDrawer>[0]>) => (
    <SettingsDrawer
      open={next.open ?? true}
      settings={next.settings ?? BASELINE}
      onClose={onClose}
      onToggleAudio={onToggleAudio}
      onToggleVisualHints={onToggleVisualHints}
      onChangeLetterSet={onChangeLetterSet}
      onChangeVoice={onChangeVoice}
      onChangeSessionLength={onChangeSessionLength}
    />
  )
  const result = render(element(props))
  return {
    container: result.container as HTMLElement,
    rerender: (next: Partial<Parameters<typeof SettingsDrawer>[0]>) =>
      result.rerender(element(next)),
    onClose,
    onToggleAudio,
    onToggleVisualHints,
    onChangeLetterSet,
    onChangeVoice,
    onChangeSessionLength,
  }
}

function switchByName(name: string) {
  return screen.getByRole<HTMLButtonElement>('switch', { name })
}

function groupByName(name: string) {
  return screen.getByRole<HTMLDivElement>('group', { name })
}

function buttonsInGroup(group: HTMLElement) {
  return Array.from(group.querySelectorAll<HTMLButtonElement>('button'))
}

function expectDialog() {
  const d = screen.getByRole('dialog', { name: 'Settings' })
  expect(d.getAttribute('role')).toBe('dialog')
  expect(d.getAttribute('aria-modal')).toBe('true')
}

function expectFullState(settings: GameSettings) {
  expectDialog()

  const heading = screen.getByRole('heading', { name: 'Settings' })
  expect(heading).not.toBeNull()

  const closeButton = screen.getByRole('button', { name: 'Close settings' })
  expect(closeButton).not.toBeNull()
  const closeIcon = closeButton.querySelector('svg')
  expect(closeIcon).not.toBeNull()
  expect(closeIcon?.getAttribute('aria-hidden')).toBe('true')

  const footer = screen.getByText('Changes apply immediately to the next block.')
  expect(footer).not.toBeNull()

  const audioSwitch = switchByName('Audio cues')
  const visualSwitch = switchByName('Visual hints')
  expect(
    audioSwitch.compareDocumentPosition(visualSwitch) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy()
  expect(audioSwitch.getAttribute('aria-checked')).toBe(settings.audioEnabled ? 'true' : 'false')
  expect(visualSwitch.getAttribute('aria-checked')).toBe(settings.visualHints ? 'true' : 'false')
  expect(audioSwitch.getAttribute('aria-describedby')).toBe('audio-desc')
  expect(visualSwitch.getAttribute('aria-describedby')).toBe('hints-desc')
  expect(screen.getByText('Training in silence still scores the position channel.')).not.toBeNull()
  expect(
    screen.getByText('Emphasise the lit cell with a crisp border for beginners.'),
  ).not.toBeNull()

  const letterGroup = groupByName('Letter set')
  const voiceGroup = groupByName('Spoken voice')
  const sessionGroup = groupByName('Session length')
  expect(
    letterGroup.compareDocumentPosition(voiceGroup) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy()
  expect(
    voiceGroup.compareDocumentPosition(sessionGroup) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy()
  const letterButtons = buttonsInGroup(letterGroup)
  expect(letterButtons).toHaveLength(2)
  expect(letterButtons[0].textContent).toBe('5 consonants')
  expect(letterButtons[1].textContent).toBe('9 consonants')
  expect(letterButtons[0].getAttribute('aria-pressed')).toBe(
    settings.letterSetSize === 5 ? 'true' : 'false',
  )
  expect(letterButtons[1].getAttribute('aria-pressed')).toBe(
    settings.letterSetSize === 9 ? 'true' : 'false',
  )

  const voiceButtons = buttonsInGroup(voiceGroup)
  expect(voiceButtons).toHaveLength(2)
  expect(voiceButtons[0].textContent).toBe('Female')
  expect(voiceButtons[1].textContent).toBe('Male')
  expect(voiceButtons[0].getAttribute('aria-pressed')).toBe(
    settings.voiceType === 'female' ? 'true' : 'false',
  )
  expect(voiceButtons[1].getAttribute('aria-pressed')).toBe(
    settings.voiceType === 'male' ? 'true' : 'false',
  )

  const sessionButtons = buttonsInGroup(sessionGroup)
  expect(sessionButtons).toHaveLength(3)
  expect(sessionButtons[0].textContent).toBe('20')
  expect(sessionButtons[1].textContent).toBe('40')
  expect(sessionButtons[2].textContent).toBe('60')
  expect(sessionButtons[0].getAttribute('aria-pressed')).toBe(
    settings.sessionLength === 20 ? 'true' : 'false',
  )
  expect(sessionButtons[1].getAttribute('aria-pressed')).toBe(
    settings.sessionLength === 40 ? 'true' : 'false',
  )
  expect(sessionButtons[2].getAttribute('aria-pressed')).toBe(
    settings.sessionLength === 60 ? 'true' : 'false',
  )
}

function expectNothingRendered() {
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(screen.queryByRole('switch')).toBeNull()
  expect(screen.queryByRole('group')).toBeNull()
  expect(screen.queryByText('Settings')).toBeNull()
  expect(screen.queryByText('Changes apply immediately to the next block.')).toBeNull()
}

describe('SettingsDrawer', () => {
  afterEach(() => {
    cleanup()
  })

  it('the open dialog renders the full state', () => {
    const {
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
    } = renderDrawer({ open: true, settings: BASELINE })
    expectFullState(BASELINE)
    expect(onClose).not.toHaveBeenCalled()
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
  })

  it('rendering while closed renders nothing at all', () => {
    const {
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
    } = renderDrawer({ open: false, settings: BASELINE })
    expectNothingRendered()
    expect(onClose).not.toHaveBeenCalled()
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
  })

  it('open then closed then open renders the full state, then nothing, then the full state again', () => {
    const { rerender } = renderDrawer({ open: true, settings: BASELINE })
    expectFullState(BASELINE)

    rerender({ open: false, settings: BASELINE })
    expectNothingRendered()

    const secondSettings: GameSettings = {
      audioEnabled: true,
      visualHints: false,
      letterSetSize: 5,
      voiceType: 'female',
      sessionLength: 60,
    }
    rerender({ open: true, settings: secondSettings })
    expectFullState(secondSettings)
  })

  it('the backdrop calls the close report', () => {
    const {
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
    } = renderDrawer({ open: true, settings: BASELINE })
    const backdrop = screen.getByRole('dialog', { name: 'Settings' })
      .previousElementSibling as HTMLElement
    expect(backdrop.getAttribute('aria-hidden')).toBe('true')
    fireEvent.click(backdrop)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
    expectFullState(BASELINE)
  })

  it('the close button calls the close report', () => {
    const {
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
    } = renderDrawer({ open: true, settings: BASELINE })
    const closeButton = screen.getByRole('button', { name: 'Close settings' })
    fireEvent.click(closeButton)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
    expectFullState(BASELINE)
  })

  it('a click inside the dialog does not close', () => {
    const {
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
    } = renderDrawer({ open: true, settings: BASELINE })
    const dialog = screen.getByRole('dialog', { name: 'Settings' })
    const heading = screen.getByRole('heading', { name: 'Settings' })
    const footer = screen.getByText('Changes apply immediately to the next block.')
    fireEvent.click(dialog)
    fireEvent.click(heading)
    fireEvent.click(footer)
    expect(onClose).not.toHaveBeenCalled()
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
    expectFullState(BASELINE)
  })

  it('the audio switch is checked and described when audio is on', () => {
    const settings: GameSettings = { ...BASELINE, audioEnabled: true, visualHints: false }
    const {
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      onClose,
    } = renderDrawer({ open: true, settings })
    const audioSwitch = switchByName('Audio cues')
    const visualSwitch = switchByName('Visual hints')
    expect(audioSwitch.getAttribute('aria-checked')).toBe('true')
    expect(visualSwitch.getAttribute('aria-checked')).toBe('false')
    expect(audioSwitch.getAttribute('aria-describedby')).toBe('audio-desc')
    expect(visualSwitch.getAttribute('aria-describedby')).toBe('hints-desc')
    expect(
      audioSwitch.compareDocumentPosition(visualSwitch) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    const audioChecked = audioSwitch.getAttribute('aria-checked')
    fireEvent.click(audioSwitch)
    expect(onToggleAudio).toHaveBeenCalledTimes(1)
    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
    expect(audioSwitch.getAttribute('aria-checked')).toBe(audioChecked)
  })

  it('the visual hints switch is checked and described when hints are on', () => {
    const {
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      onClose,
    } = renderDrawer({ open: true, settings: BASELINE })
    const visualSwitch = switchByName('Visual hints')
    const audioSwitch = switchByName('Audio cues')
    expect(visualSwitch.getAttribute('aria-checked')).toBe('true')
    expect(audioSwitch.getAttribute('aria-checked')).toBe('false')
    expect(visualSwitch.getAttribute('aria-describedby')).toBe('hints-desc')
    expect(audioSwitch.getAttribute('aria-describedby')).toBe('audio-desc')
    const visualChecked = visualSwitch.getAttribute('aria-checked')
    fireEvent.click(visualSwitch)
    expect(onToggleVisualHints).toHaveBeenCalledTimes(1)
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
    expect(visualSwitch.getAttribute('aria-checked')).toBe(visualChecked)
  })

  it('both switches follow new settings on rerender', () => {
    const { rerender } = renderDrawer({ open: true, settings: BASELINE })
    const audioSwitch = switchByName('Audio cues')
    const visualSwitch = switchByName('Visual hints')
    expect(audioSwitch.getAttribute('aria-checked')).toBe('false')
    expect(visualSwitch.getAttribute('aria-checked')).toBe('true')
    expect(
      audioSwitch.compareDocumentPosition(visualSwitch) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()

    rerender({ open: true, settings: { ...BASELINE, audioEnabled: true, visualHints: false } })
    expect(audioSwitch.getAttribute('aria-checked')).toBe('true')
    expect(visualSwitch.getAttribute('aria-checked')).toBe('false')

    rerender({ open: true, settings: { ...BASELINE, audioEnabled: true, visualHints: true } })
    expect(audioSwitch.getAttribute('aria-checked')).toBe('true')
    expect(visualSwitch.getAttribute('aria-checked')).toBe('true')
  })

  it('both switches are clicked in both states and the values stay unchanged', () => {
    const {
      rerender,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      onClose,
    } = renderDrawer({
      open: true,
      settings: { ...BASELINE, audioEnabled: true, visualHints: false },
    })
    const visualSwitch = switchByName('Visual hints')
    const audioSwitch = switchByName('Audio cues')

    const visualChecked = visualSwitch.getAttribute('aria-checked')
    fireEvent.click(visualSwitch)
    expect(onToggleVisualHints).toHaveBeenCalledTimes(1)
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
    expect(visualSwitch.getAttribute('aria-checked')).toBe(visualChecked)

    rerender({ open: true, settings: { ...BASELINE, audioEnabled: false, visualHints: true } })
    const audioChecked = audioSwitch.getAttribute('aria-checked')
    fireEvent.click(audioSwitch)
    expect(onToggleAudio).toHaveBeenCalledTimes(1)
    expect(onToggleVisualHints).toHaveBeenCalledTimes(1)
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
    expect(audioSwitch.getAttribute('aria-checked')).toBe(audioChecked)

    rerender({ open: true, settings: { ...BASELINE, audioEnabled: true, visualHints: true } })
    const audioChecked2 = audioSwitch.getAttribute('aria-checked')
    fireEvent.click(audioSwitch)
    expect(onToggleAudio).toHaveBeenCalledTimes(2)
    const visualChecked2 = visualSwitch.getAttribute('aria-checked')
    fireEvent.click(visualSwitch)
    expect(onToggleVisualHints).toHaveBeenCalledTimes(2)
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
    expect(audioSwitch.getAttribute('aria-checked')).toBe(audioChecked2)
    expect(visualSwitch.getAttribute('aria-checked')).toBe(visualChecked2)
  })

  it('the letter set group reports 5 when the 5 button is clicked, selected or not', () => {
    const {
      rerender,
      onChangeLetterSet,
      onToggleAudio,
      onToggleVisualHints,
      onChangeVoice,
      onChangeSessionLength,
      onClose,
    } = renderDrawer({ open: true, settings: BASELINE })
    const letterGroup = groupByName('Letter set')
    const buttons = buttonsInGroup(letterGroup)
    expect(buttons).toHaveLength(2)
    expect(buttons[0].textContent).toBe('5 consonants')
    expect(buttons[1].textContent).toBe('9 consonants')

    const button5 = buttons[0]
    expect(button5.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(button5)
    expect(onChangeLetterSet).toHaveBeenCalledWith(5)
    expect(onChangeLetterSet).toHaveBeenCalledTimes(1)
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
    expect(button5.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true')

    rerender({ open: true, settings: { ...BASELINE, letterSetSize: 5 } })
    expect(button5.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(button5)
    expect(onChangeLetterSet).toHaveBeenCalledWith(5)
    expect(onChangeLetterSet).toHaveBeenCalledTimes(2)
    expect(button5.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
  })

  it('the letter set group reports 9 when the 9 button is clicked, selected or not', () => {
    const {
      rerender,
      onChangeLetterSet,
      onToggleAudio,
      onToggleVisualHints,
      onChangeVoice,
      onChangeSessionLength,
      onClose,
    } = renderDrawer({ open: true, settings: BASELINE })
    const letterGroup = groupByName('Letter set')
    const buttons = buttonsInGroup(letterGroup)
    const button9 = buttons[1]

    expect(button9.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(button9)
    expect(onChangeLetterSet).toHaveBeenCalledWith(9)
    expect(onChangeLetterSet).toHaveBeenCalledTimes(1)
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
    expect(button9.getAttribute('aria-pressed')).toBe('true')

    rerender({ open: true, settings: { ...BASELINE, letterSetSize: 5 } })
    expect(button9.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(button9)
    expect(onChangeLetterSet).toHaveBeenCalledWith(9)
    expect(onChangeLetterSet).toHaveBeenCalledTimes(2)
    expect(button9.getAttribute('aria-pressed')).toBe('false')
  })

  it('the voice group reports female when the Female button is clicked, selected or not', () => {
    const {
      rerender,
      onChangeVoice,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeSessionLength,
      onClose,
    } = renderDrawer({ open: true, settings: BASELINE })
    const voiceGroup = groupByName('Spoken voice')
    const buttons = buttonsInGroup(voiceGroup)
    expect(buttons).toHaveLength(2)
    expect(buttons[0].textContent).toBe('Female')
    expect(buttons[1].textContent).toBe('Male')

    const femaleButton = buttons[0]
    expect(femaleButton.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(femaleButton)
    expect(onChangeVoice).toHaveBeenCalledWith('female')
    expect(onChangeVoice).toHaveBeenCalledTimes(1)
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
    expect(femaleButton.getAttribute('aria-pressed')).toBe('false')

    rerender({ open: true, settings: { ...BASELINE, voiceType: 'female' } })
    expect(femaleButton.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(femaleButton)
    expect(onChangeVoice).toHaveBeenCalledWith('female')
    expect(onChangeVoice).toHaveBeenCalledTimes(2)
    expect(femaleButton.getAttribute('aria-pressed')).toBe('true')
  })

  it('the voice group reports male when the Male button is clicked, selected or not', () => {
    const {
      rerender,
      onChangeVoice,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeSessionLength,
      onClose,
    } = renderDrawer({ open: true, settings: BASELINE })
    const voiceGroup = groupByName('Spoken voice')
    const buttons = buttonsInGroup(voiceGroup)
    const maleButton = buttons[1]

    expect(maleButton.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(maleButton)
    expect(onChangeVoice).toHaveBeenCalledWith('male')
    expect(onChangeVoice).toHaveBeenCalledTimes(1)
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeSessionLength).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()

    rerender({ open: true, settings: { ...BASELINE, voiceType: 'female' } })
    expect(maleButton.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(maleButton)
    expect(onChangeVoice).toHaveBeenCalledWith('male')
    expect(onChangeVoice).toHaveBeenCalledTimes(2)
    expect(maleButton.getAttribute('aria-pressed')).toBe('false')
  })

  it('the session length group reports 20 when the 20 button is clicked, selected or not', () => {
    const {
      rerender,
      onChangeSessionLength,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onClose,
    } = renderDrawer({ open: true, settings: BASELINE })
    const sessionGroup = groupByName('Session length')
    const buttons = buttonsInGroup(sessionGroup)
    expect(buttons).toHaveLength(3)
    expect(buttons[0].textContent).toBe('20')
    expect(buttons[1].textContent).toBe('40')
    expect(buttons[2].textContent).toBe('60')

    const button20 = buttons[0]
    expect(button20.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true')
    expect(buttons[2].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(button20)
    expect(onChangeSessionLength).toHaveBeenCalledWith(20)
    expect(onChangeSessionLength).toHaveBeenCalledTimes(1)
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
    expect(button20.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true')
    expect(buttons[2].getAttribute('aria-pressed')).toBe('false')

    rerender({ open: true, settings: { ...BASELINE, sessionLength: 20 } })
    expect(button20.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[2].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(button20)
    expect(onChangeSessionLength).toHaveBeenCalledWith(20)
    expect(onChangeSessionLength).toHaveBeenCalledTimes(2)
    expect(button20.getAttribute('aria-pressed')).toBe('true')
  })

  it('the session length group reports 40 when the 40 button is clicked, selected or not', () => {
    const {
      rerender,
      onChangeSessionLength,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onClose,
    } = renderDrawer({ open: true, settings: BASELINE })
    const sessionGroup = groupByName('Session length')
    const buttons = buttonsInGroup(sessionGroup)
    const button40 = buttons[1]

    expect(button40.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[2].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(button40)
    expect(onChangeSessionLength).toHaveBeenCalledWith(40)
    expect(onChangeSessionLength).toHaveBeenCalledTimes(1)
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()

    rerender({ open: true, settings: { ...BASELINE, sessionLength: 60 } })
    expect(button40.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[2].getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(button40)
    expect(onChangeSessionLength).toHaveBeenCalledWith(40)
    expect(onChangeSessionLength).toHaveBeenCalledTimes(2)
    expect(button40.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[2].getAttribute('aria-pressed')).toBe('true')
  })

  it('the session length group reports 60 when the 60 button is clicked, selected or not', () => {
    const {
      rerender,
      onChangeSessionLength,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onClose,
    } = renderDrawer({ open: true, settings: BASELINE })
    const sessionGroup = groupByName('Session length')
    const buttons = buttonsInGroup(sessionGroup)
    const button60 = buttons[2]

    expect(button60.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(button60)
    expect(onChangeSessionLength).toHaveBeenCalledWith(60)
    expect(onChangeSessionLength).toHaveBeenCalledTimes(1)
    expect(onToggleAudio).not.toHaveBeenCalled()
    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeLetterSet).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()

    rerender({ open: true, settings: { ...BASELINE, sessionLength: 60 } })
    expect(button60.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(button60)
    expect(onChangeSessionLength).toHaveBeenCalledWith(60)
    expect(onChangeSessionLength).toHaveBeenCalledTimes(2)
    expect(button60.getAttribute('aria-pressed')).toBe('true')
  })

  it('a click changes no value and the full state follows new settings', () => {
    const {
      rerender,
      onToggleAudio,
      onChangeLetterSet,
      onChangeSessionLength,
      onToggleVisualHints,
      onChangeVoice,
      onClose,
    } = renderDrawer({ open: true, settings: BASELINE })
    const audioSwitch = switchByName('Audio cues')
    const letterGroup = groupByName('Letter set')
    const letterButtons = buttonsInGroup(letterGroup)
    const sessionGroup = groupByName('Session length')
    const sessionButtons = buttonsInGroup(sessionGroup)

    expectFullState(BASELINE)

    const audioChecked = audioSwitch.getAttribute('aria-checked')
    fireEvent.click(audioSwitch)
    expect(onToggleAudio).toHaveBeenCalledTimes(1)
    expect(audioSwitch.getAttribute('aria-checked')).toBe(audioChecked)

    const letter5Pressed = letterButtons[0].getAttribute('aria-pressed')
    fireEvent.click(letterButtons[0])
    expect(onChangeLetterSet).toHaveBeenCalledWith(5)
    expect(onChangeLetterSet).toHaveBeenCalledTimes(1)
    expect(letterButtons[0].getAttribute('aria-pressed')).toBe(letter5Pressed)

    const session20Pressed = sessionButtons[0].getAttribute('aria-pressed')
    fireEvent.click(sessionButtons[0])
    expect(onChangeSessionLength).toHaveBeenCalledWith(20)
    expect(onChangeSessionLength).toHaveBeenCalledTimes(1)
    expect(sessionButtons[0].getAttribute('aria-pressed')).toBe(session20Pressed)

    expect(onToggleVisualHints).not.toHaveBeenCalled()
    expect(onChangeVoice).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()

    const secondSettings: GameSettings = {
      audioEnabled: true,
      visualHints: false,
      letterSetSize: 5,
      voiceType: 'female',
      sessionLength: 60,
    }
    rerender({ open: true, settings: secondSettings })
    expectFullState(secondSettings)
  })
})
