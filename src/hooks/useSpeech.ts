import { useCallback, useEffect, useRef } from 'react'
import type { VoiceType } from '../domain/types'

const VOICE_NAMES: { female: readonly string[]; male: readonly string[] } = {
  female: [
    'female',
    'samantha',
    'victoria',
    'karen',
    'moira',
    'tessa',
    'fiona',
    'kate',
    'susan',
    'zira',
  ],
  male: ['male', 'david', 'mark', 'daniel', 'alex', 'george', 'arthur', 'fred', 'james'],
}

const RATE = 1.05
const PITCH: { female: number; male: number } = { female: 1.18, male: 0.78 }

const isSpeechAvailable = (): boolean =>
  typeof window !== 'undefined' &&
  !!window.speechSynthesis &&
  typeof window.SpeechSynthesisUtterance === 'function'

const isEnglishVoice = (voice: SpeechSynthesisVoice): boolean =>
  typeof voice.lang === 'string' && voice.lang.toLowerCase().startsWith('en')

const nameMatchesType = (name: string, voiceType: VoiceType): boolean => {
  const list = voiceType === 'male' ? VOICE_NAMES.male : VOICE_NAMES.female
  const runs = name
    .split(/[^A-Za-z]+/)
    .filter(Boolean)
    .map((run) => run.toLowerCase())
  return list.some((word) => runs.includes(word))
}

// Whole-word name match over English-first candidates; no match falls back
// to the first English voice, then to the system default (as in the reference).
const pickVoice = (
  voices: SpeechSynthesisVoice[],
  voiceType: VoiceType,
): SpeechSynthesisVoice | null => {
  const english = voices.filter(isEnglishVoice)
  const candidates = english.length > 0 ? english : voices
  const matched = candidates.find((voice) => nameMatchesType(voice.name, voiceType))
  if (matched) return matched
  if (english.length > 0) return english[0]
  return null
}

/**
 * Speak letters through the Web Speech API.
 *
 * Both actions keep their identity across re-renders; `speak` uses the
 * latest voice type. Speech is cancelled on unmount. Unavailable or
 * failing synthesis is ignored.
 *
 * @param voiceType selects the voice and pitch.
 * @returns the `speak` and `cancel` actions.
 */
export function useSpeech(voiceType: VoiceType): {
  speak: (letter: string) => void
  cancel: () => void
} {
  const voiceTypeRef = useRef(voiceType)
  useEffect(() => {
    voiceTypeRef.current = voiceType
  }, [voiceType])

  const speak = useCallback((letter: string) => {
    if (!isSpeechAvailable()) return
    try {
      window.speechSynthesis.cancel()
      const utterance = new window.SpeechSynthesisUtterance(letter)
      utterance.rate = RATE
      utterance.pitch = PITCH[voiceTypeRef.current]
      const voice = pickVoice(window.speechSynthesis.getVoices(), voiceTypeRef.current)
      if (voice !== null) utterance.voice = voice
      window.speechSynthesis.speak(utterance)
    } catch {
      // Ignore speech errors; a missing or failing call must not throw.
    }
  }, [])

  const cancel = useCallback(() => {
    if (!isSpeechAvailable()) return
    try {
      window.speechSynthesis.cancel()
    } catch {
      // Ignore speech errors; a missing or failing call must not throw.
    }
  }, [])

  useEffect(() => {
    return () => {
      cancel()
    }
  }, [cancel])

  return { speak, cancel }
}
