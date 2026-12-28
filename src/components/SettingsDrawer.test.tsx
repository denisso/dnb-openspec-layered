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

function switchByName(name: string, description?: string) {
  if (description) {
    return screen.getByRole<HTMLButtonElement>('switch', { name, description })
  }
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

function expectCallList(
  onClose: ReturnType<typeof vi.fn>,
  onToggleAudio: ReturnType<typeof vi.fn>,
  onToggleVisualHints: ReturnType<typeof vi.fn>,
  onChangeLetterSet: ReturnType<typeof vi.fn>,
  onChangeVoice: ReturnType<typeof vi.fn>,
  onChangeSessionLength: ReturnType<typeof vi.fn>,
  expected: {
    close?: number
    audio?: number
    visual?: number
    letterSet?: Array<unknown>
    voice?: Array<unknown>
    sessionLength?: Array<unknown>
  },
) {
  expect(onClose.mock.calls.length).toBe(expected.close ?? 0)
  expect(onToggleAudio.mock.calls.length).toBe(expected.audio ?? 0)
  expect(onToggleVisualHints.mock.calls.length).toBe(expected.visual ?? 0)
  if (expected.letterSet !== undefined) {
    expect(onChangeLetterSet.mock.calls).toEqual(expected.letterSet)
  } else {
    expect(onChangeLetterSet.mock.calls.length).toBe(0)
  }
  if (expected.voice !== undefined) {
    expect(onChangeVoice.mock.calls).toEqual(expected.voice)
  } else {
    expect(onChangeVoice.mock.calls.length).toBe(0)
  }
  if (expected.sessionLength !== undefined) {
    expect(onChangeSessionLength.mock.calls).toEqual(expected.sessionLength)
  } else {
    expect(onChangeSessionLength.mock.calls.length).toBe(0)
  }
}

function expectFullState(settings: GameSettings) {
  expectDialog()

  const dialog = screen.getByRole('dialog', { name: 'Settings' })
  const children = Array.from(dialog.children) as HTMLElement[]
  expect(children).toHaveLength(2)

  const body = children[0]
  const footer = children[1]
  expect(footer.textContent).toBe('Changes apply immediately to the next block.')

  const bodyChildren = Array.from(body.children) as HTMLElement[]
  expect(bodyChildren).toHaveLength(6)

  // [0] header: heading (level 2) + close button with hidden icon
  expect(bodyChildren[0].tagName).toBe('HEADER')
  const headerChildren = Array.from(bodyChildren[0].children) as HTMLElement[]
  const heading = screen.getByRole('heading', { name: 'Settings', level: 2 })
  expect(headerChildren[0]).toBe(heading)
  const closeButton = screen.getByRole('button', { name: 'Close settings' })
  expect(headerChildren[1]).toBe(closeButton)
  const closeIcon = closeButton.querySelector('svg')
  expect(closeIcon).not.toBeNull()
  expect(closeIcon?.getAttribute('aria-hidden')).toBe('true')

  // [1] audio switch wrapper, [2] visual switch wrapper
  const audioSwitch = switchByName(
    'Audio cues',
    'Training in silence still scores the position channel.',
  )
  const visualSwitch = switchByName(
    'Visual hints',
    'Emphasise the lit cell with a crisp border for beginners.',
  )
  const audioInDom = bodyChildren[1].querySelector('[role="switch"]')
  const visualInDom = bodyChildren[2].querySelector('[role="switch"]')
  expect(audioInDom).not.toBeNull()
  expect(visualInDom).not.toBeNull()
  expect(
    audioInDom!.compareDocumentPosition(visualInDom!) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy()

  expect(audioSwitch.getAttribute('aria-checked')).toBe(settings.audioEnabled ? 'true' : 'false')
  expect(visualSwitch.getAttribute('aria-checked')).toBe(settings.visualHints ? 'true' : 'false')

  // [3] letter set group, [4] voice group, [5] session length group
  const letterGroup = groupByName('Letter set')
  const voiceGroup = groupByName('Spoken voice')
  const sessionGroup = groupByName('Session length')
  expect(bodyChildren[3].querySelector('[role="group"]')).toBe(letterGroup)
  expect(bodyChildren[4].querySelector('[role="group"]')).toBe(voiceGroup)
  expect(bodyChildren[5].querySelector('[role="group"]')).toBe(sessionGroup)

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

function expectContainerEmpty(container: HTMLElement) {
  expect(container.innerHTML).toBe('')
}

describe('SettingsDrawer', () => {
  afterEach(() => {
    cleanup()
  })

  it('the open dialog renders the full state', () => {
    const mocks = renderDrawer({ open: true, settings: BASELINE })
    expectFullState(BASELINE)
    expectCallList(
      mocks.onClose,
      mocks.onToggleAudio,
      mocks.onToggleVisualHints,
      mocks.onChangeLetterSet,
      mocks.onChangeVoice,
      mocks.onChangeSessionLength,
      {},
    )
  })

  it('rendering while closed renders nothing at all', () => {
    const { container, ...mocks } = renderDrawer({ open: false, settings: BASELINE })
    expectContainerEmpty(container as HTMLElement)
    expectCallList(
      mocks.onClose,
      mocks.onToggleAudio,
      mocks.onToggleVisualHints,
      mocks.onChangeLetterSet,
      mocks.onChangeVoice,
      mocks.onChangeSessionLength,
      {},
    )
  })

  it('open then closed then open renders the full state, then nothing, then the full state again', () => {
    const { rerender, container, ...mocks } = renderDrawer({ open: true, settings: BASELINE })
    expectFullState(BASELINE)
    expectCallList(
      mocks.onClose,
      mocks.onToggleAudio,
      mocks.onToggleVisualHints,
      mocks.onChangeLetterSet,
      mocks.onChangeVoice,
      mocks.onChangeSessionLength,
      {},
    )

    rerender({ open: false, settings: BASELINE })
    expectContainerEmpty(container as HTMLElement)
    expectCallList(
      mocks.onClose,
      mocks.onToggleAudio,
      mocks.onToggleVisualHints,
      mocks.onChangeLetterSet,
      mocks.onChangeVoice,
      mocks.onChangeSessionLength,
      {},
    )

    const secondSettings: GameSettings = {
      audioEnabled: true,
      visualHints: false,
      letterSetSize: 5,
      voiceType: 'female',
      sessionLength: 60,
    }
    rerender({ open: true, settings: secondSettings })
    expectFullState(secondSettings)
    expectCallList(
      mocks.onClose,
      mocks.onToggleAudio,
      mocks.onToggleVisualHints,
      mocks.onChangeLetterSet,
      mocks.onChangeVoice,
      mocks.onChangeSessionLength,
      {},
    )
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
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { close: 1 },
    )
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
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { close: 1 },
    )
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
    const heading = screen.getByRole('heading', { name: 'Settings', level: 2 })
    const footer = screen.getByText('Changes apply immediately to the next block.')
    fireEvent.click(dialog)
    fireEvent.click(heading)
    fireEvent.click(footer)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      {},
    )
    expectFullState(BASELINE)
  })

  it('the audio switch is checked and described when audio is on', () => {
    const settings: GameSettings = { ...BASELINE, audioEnabled: true, visualHints: false }
    const {
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
    } = renderDrawer({ open: true, settings })
    const audioSwitch = switchByName(
      'Audio cues',
      'Training in silence still scores the position channel.',
    )
    const visualSwitch = switchByName(
      'Visual hints',
      'Emphasise the lit cell with a crisp border for beginners.',
    )
    expect(audioSwitch.getAttribute('aria-checked')).toBe('true')
    expect(visualSwitch.getAttribute('aria-checked')).toBe('false')
    expect(
      audioSwitch.compareDocumentPosition(visualSwitch) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    const audioChecked = audioSwitch.getAttribute('aria-checked')
    fireEvent.click(audioSwitch)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { audio: 1 },
    )
    expect(audioSwitch.getAttribute('aria-checked')).toBe(audioChecked)
  })

  it('the visual hints switch is checked and described when hints are on', () => {
    const {
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
    } = renderDrawer({ open: true, settings: BASELINE })
    const visualSwitch = switchByName(
      'Visual hints',
      'Emphasise the lit cell with a crisp border for beginners.',
    )
    const audioSwitch = switchByName(
      'Audio cues',
      'Training in silence still scores the position channel.',
    )
    expect(visualSwitch.getAttribute('aria-checked')).toBe('true')
    expect(audioSwitch.getAttribute('aria-checked')).toBe('false')
    const visualChecked = visualSwitch.getAttribute('aria-checked')
    fireEvent.click(visualSwitch)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { visual: 1 },
    )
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
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
    } = renderDrawer({
      open: true,
      settings: { ...BASELINE, audioEnabled: true, visualHints: false },
    })
    const visualSwitch = switchByName('Visual hints')
    const audioSwitch = switchByName('Audio cues')

    const visualChecked = visualSwitch.getAttribute('aria-checked')
    fireEvent.click(visualSwitch)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { visual: 1 },
    )
    expect(visualSwitch.getAttribute('aria-checked')).toBe(visualChecked)

    rerender({ open: true, settings: { ...BASELINE, audioEnabled: false, visualHints: true } })
    const audioChecked = audioSwitch.getAttribute('aria-checked')
    fireEvent.click(audioSwitch)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { audio: 1, visual: 1 },
    )
    expect(audioSwitch.getAttribute('aria-checked')).toBe(audioChecked)

    rerender({ open: true, settings: { ...BASELINE, audioEnabled: true, visualHints: true } })
    const audioChecked2 = audioSwitch.getAttribute('aria-checked')
    fireEvent.click(audioSwitch)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { audio: 2, visual: 1 },
    )
    const visualChecked2 = visualSwitch.getAttribute('aria-checked')
    fireEvent.click(visualSwitch)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { audio: 2, visual: 2 },
    )
    expect(audioSwitch.getAttribute('aria-checked')).toBe(audioChecked2)
    expect(visualSwitch.getAttribute('aria-checked')).toBe(visualChecked2)
  })

  it('the letter set group reports 5 when the 5 button is clicked, selected or not', () => {
    const {
      rerender,
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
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
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { letterSet: [[5]] },
    )
    expect(button5.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true')

    rerender({ open: true, settings: { ...BASELINE, letterSetSize: 5 } })
    expect(button5.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(button5)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { letterSet: [[5], [5]] },
    )
    expect(button5.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
  })

  it('the letter set group reports 9 when the 9 button is clicked, selected or not', () => {
    const {
      rerender,
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
    } = renderDrawer({ open: true, settings: BASELINE })
    const letterGroup = groupByName('Letter set')
    const buttons = buttonsInGroup(letterGroup)
    const button9 = buttons[1]

    expect(button9.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(button9)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { letterSet: [[9]] },
    )
    expect(button9.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')

    rerender({ open: true, settings: { ...BASELINE, letterSetSize: 5 } })
    expect(button9.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(button9)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { letterSet: [[9], [9]] },
    )
    expect(button9.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true')
  })

  it('the voice group reports female when the Female button is clicked, selected or not', () => {
    const {
      rerender,
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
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
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { voice: [['female']] },
    )
    expect(femaleButton.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true')

    rerender({ open: true, settings: { ...BASELINE, voiceType: 'female' } })
    expect(femaleButton.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(femaleButton)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { voice: [['female'], ['female']] },
    )
    expect(femaleButton.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
  })

  it('the voice group reports male when the Male button is clicked, selected or not', () => {
    const {
      rerender,
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
    } = renderDrawer({ open: true, settings: BASELINE })
    const voiceGroup = groupByName('Spoken voice')
    const buttons = buttonsInGroup(voiceGroup)
    const maleButton = buttons[1]

    expect(maleButton.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(maleButton)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { voice: [['male']] },
    )
    expect(maleButton.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')

    rerender({ open: true, settings: { ...BASELINE, voiceType: 'female' } })
    expect(maleButton.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(maleButton)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { voice: [['male'], ['male']] },
    )
    expect(maleButton.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('true')
  })

  it('the session length group reports 20 when the 20 button is clicked, selected or not', () => {
    const {
      rerender,
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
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
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { sessionLength: [[20]] },
    )
    expect(button20.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true')
    expect(buttons[2].getAttribute('aria-pressed')).toBe('false')

    rerender({ open: true, settings: { ...BASELINE, sessionLength: 20 } })
    expect(button20.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[2].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(button20)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { sessionLength: [[20], [20]] },
    )
    expect(button20.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[2].getAttribute('aria-pressed')).toBe('false')
  })

  it('the session length group reports 40 when the 40 button is clicked, selected or not', () => {
    const {
      rerender,
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
    } = renderDrawer({ open: true, settings: BASELINE })
    const sessionGroup = groupByName('Session length')
    const buttons = buttonsInGroup(sessionGroup)
    const button40 = buttons[1]

    expect(button40.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[2].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(button40)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { sessionLength: [[40]] },
    )
    expect(button40.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[2].getAttribute('aria-pressed')).toBe('false')

    rerender({ open: true, settings: { ...BASELINE, sessionLength: 60 } })
    expect(button40.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[2].getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(button40)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { sessionLength: [[40], [40]] },
    )
    expect(button40.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[2].getAttribute('aria-pressed')).toBe('true')
  })

  it('the session length group reports 60 when the 60 button is clicked, selected or not', () => {
    const {
      rerender,
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
    } = renderDrawer({ open: true, settings: BASELINE })
    const sessionGroup = groupByName('Session length')
    const buttons = buttonsInGroup(sessionGroup)
    const button60 = buttons[2]

    expect(button60.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(button60)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { sessionLength: [[60]] },
    )
    expect(button60.getAttribute('aria-pressed')).toBe('false')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('true')

    rerender({ open: true, settings: { ...BASELINE, sessionLength: 60 } })
    expect(button60.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(button60)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { sessionLength: [[60], [60]] },
    )
    expect(button60.getAttribute('aria-pressed')).toBe('true')
    expect(buttons[0].getAttribute('aria-pressed')).toBe('false')
    expect(buttons[1].getAttribute('aria-pressed')).toBe('false')
  })

  it('a click changes no value and the full state follows new settings', () => {
    const {
      rerender,
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
    } = renderDrawer({ open: true, settings: BASELINE })
    const audioSwitch = switchByName('Audio cues')
    const letterGroup = groupByName('Letter set')
    const letterButtons = buttonsInGroup(letterGroup)
    const sessionGroup = groupByName('Session length')
    const sessionButtons = buttonsInGroup(sessionGroup)

    expectFullState(BASELINE)

    const audioChecked = audioSwitch.getAttribute('aria-checked')
    fireEvent.click(audioSwitch)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { audio: 1 },
    )
    expect(audioSwitch.getAttribute('aria-checked')).toBe(audioChecked)

    const letter5Pressed = letterButtons[0].getAttribute('aria-pressed')
    fireEvent.click(letterButtons[0])
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { audio: 1, letterSet: [[5]] },
    )
    expect(letterButtons[0].getAttribute('aria-pressed')).toBe(letter5Pressed)

    const session20Pressed = sessionButtons[0].getAttribute('aria-pressed')
    fireEvent.click(sessionButtons[0])
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { audio: 1, letterSet: [[5]], sessionLength: [[20]] },
    )
    expect(sessionButtons[0].getAttribute('aria-pressed')).toBe(session20Pressed)

    const secondSettings: GameSettings = {
      audioEnabled: true,
      visualHints: false,
      letterSetSize: 5,
      voiceType: 'female',
      sessionLength: 60,
    }
    rerender({ open: true, settings: secondSettings })
    expectFullState(secondSettings)
    expectCallList(
      onClose,
      onToggleAudio,
      onToggleVisualHints,
      onChangeLetterSet,
      onChangeVoice,
      onChangeSessionLength,
      { audio: 1, letterSet: [[5]], sessionLength: [[20]] },
    )
  })
})
