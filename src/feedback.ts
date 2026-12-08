// Sound and vibration. Settings are read fresh from storage on every call, so a toggle applies at once.
export interface Settings {
  sound: boolean
  vibration: boolean
  highContrast: boolean // share squares 🟧🟦 instead of 🟩🟨 for colorblind players
}

export const DEFAULT_SETTINGS: Settings = { sound: true, vibration: true, highContrast: false }
export const SETTINGS_KEY = 'settings'

function settings(): Settings {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem('hexcode:' + SETTINGS_KEY) ?? '{}') }
  } catch {
    return DEFAULT_SETTINGS
  }
}

function vibrate(pattern: number | number[]) {
  if (!settings().vibration) return
  try {
    navigator.vibrate?.(pattern)
  } catch {
    // unsupported (desktop, iOS): ignore
  }
}

let audio: AudioContext | null = null

function tones(notes: [freq: number, start: number, duration: number][], type: OscillatorType = 'sine') {
  if (!settings().sound) return
  try {
    audio ??= new AudioContext()
    const now = audio.currentTime
    for (const [freq, start, duration] of notes) {
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      osc.type = type
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, now + start)
      gain.gain.exponentialRampToValueAtTime(0.08, now + start + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration)
      osc.connect(gain).connect(audio.destination)
      osc.start(now + start)
      osc.stop(now + start + duration + 0.02)
    }
  } catch {
    // audio blocked or unsupported: stay silent
  }
}

export const fx = {
  tap: () => vibrate(8),
  correct: () => {
    vibrate([30, 40, 60])
    tones([[660, 0, 0.12], [880, 0.1, 0.12], [1320, 0.2, 0.25]])
  },
  wrong: () => {
    vibrate(20)
    tones([[220, 0, 0.12]], 'triangle')
  },
  unlock: () => {
    vibrate([20, 30, 20, 30, 60])
    tones([[523, 0, 0.1], [659, 0.08, 0.1], [784, 0.16, 0.1], [1047, 0.24, 0.3]])
  },
}
