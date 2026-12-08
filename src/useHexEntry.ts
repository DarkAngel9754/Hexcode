import { useCallback, useEffect, useRef, useState } from 'react'

// Holds the 6-digit code being entered (no '#') and wires up the physical keyboard and paste.
// The code lives in a ref as well as state, so fast typing then Enter never submits a stale value.
export function useHexEntry(enabled: boolean, onSubmit: (code: string) => void) {
  const [code, setCodeState] = useState('')
  const codeRef = useRef('')
  const submitRef = useRef(onSubmit)
  submitRef.current = onSubmit

  const setCode = useCallback((next: string) => {
    codeRef.current = next
    setCodeState(next)
  }, [])

  const addDigit = useCallback(
    (digit: string) => {
      if (codeRef.current.length < 6) setCode(codeRef.current + digit.toUpperCase())
    },
    [setCode]
  )
  const backspace = useCallback(() => setCode(codeRef.current.slice(0, -1)), [setCode])
  const clear = useCallback(() => setCode(''), [setCode])
  const submit = useCallback(() => {
    const current = codeRef.current
    if (current.length !== 6) return
    setCode('')
    submitRef.current(current)
  }, [setCode])

  useEffect(() => {
    if (!enabled) return
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (/^[0-9a-f]$/i.test(e.key)) addDigit(e.key)
      else if (e.key === 'Backspace') backspace()
      else if (e.key === 'Escape') clear()
      else if (e.key === 'Enter') submit()
      else return
      e.preventDefault()
    }
    function onPaste(e: ClipboardEvent) {
      const digits = (e.clipboardData?.getData('text') ?? '').replace(/[^0-9a-f]/gi, '').slice(0, 6)
      if (digits) setCode(digits.toUpperCase())
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('paste', onPaste)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('paste', onPaste)
    }
  }, [enabled, addDigit, backspace, clear, submit, setCode])

  return { code, addDigit, backspace, clear, submit }
}
