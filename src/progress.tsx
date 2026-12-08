import { ReactNode, createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { ACHIEVEMENTS, Achievement } from './achievements'
import { EMPTY_INSIGHTS, Insights, recordGuess } from './insights'
import { DEFAULT_SETTINGS, SETTINGS_KEY, Settings, fx } from './feedback'
import { usePersistedState } from './usePersistedState'

// One shared owner for progress that several screens write to (achievements, weak-spot
// tallies, counters, settings), so two screens can never overwrite each other's saves.
interface Progress {
  unlocked: Record<string, string> // achievement id -> date unlocked
  unlock: (id: string) => void
  bump: (counter: string) => number // increments a counter, returns the new value
  insights: Insights
  record: (guess: string, target: string) => void
  settings: Settings
  setSettings: (s: Settings) => void
  toast: Achievement | null
}

const ProgressContext = createContext<Progress | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = usePersistedState<Record<string, string>>('achievements', {})
  const [counters, setCounters] = usePersistedState<Record<string, number>>('counters', {})
  const [insights, setInsights] = usePersistedState<Insights>('insights', EMPTY_INSIGHTS)
  const [settings, setSettingsState] = usePersistedState<Settings>(SETTINGS_KEY, DEFAULT_SETTINGS)
  // Unlocks can land together (e.g. Challenger + Bullseye), so toasts queue and show one at a time
  const [toasts, setToasts] = useState<Achievement[]>([])

  // Refs mirror state so rapid calls in one event (e.g. two unlocks) see each other's writes
  const unlockedRef = useRef(unlocked)
  const countersRef = useRef(counters)

  const unlock = useCallback(
    (id: string) => {
      if (unlockedRef.current[id]) return
      const achievement = ACHIEVEMENTS.find(a => a.id === id)
      if (!achievement) return
      unlockedRef.current = { ...unlockedRef.current, [id]: new Date().toISOString().slice(0, 10) }
      setUnlocked(unlockedRef.current)
      setToasts(q => [...q, achievement])
      fx.unlock()
    },
    [setUnlocked]
  )

  const bump = useCallback(
    (counter: string) => {
      const value = (countersRef.current[counter] ?? 0) + 1
      countersRef.current = { ...countersRef.current, [counter]: value }
      setCounters(countersRef.current)
      return value
    },
    [setCounters]
  )

  const record = useCallback(
    (guess: string, target: string) => setInsights(prev => recordGuess(prev, guess, target)),
    [setInsights]
  )

  const toast = toasts[0] ?? null
  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToasts(q => q.slice(1)), 3000)
    return () => clearTimeout(id)
  }, [toast])

  const value: Progress = {
    unlocked,
    unlock,
    bump,
    insights,
    record,
    settings: { ...DEFAULT_SETTINGS, ...settings },
    setSettings: setSettingsState,
    toast,
  }

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgress(): Progress {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider')
  return ctx
}
