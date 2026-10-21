import { useEffect, useState } from 'react'

const PREFIX = 'hexcode:'

// useState that survives a refresh. Storage can be blocked (private mode, strict settings),
// so every access is guarded and the app just runs unsaved when it's unavailable.
export function usePersistedState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      if (raw !== null) return JSON.parse(raw) as T
    } catch {
      // ignore: fall through to the default
    }
    return initial
  })

  useEffect(() => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value))
    } catch {
      // ignore: storage unavailable
    }
  }, [key, value])

  return [value, setValue] as const
}
