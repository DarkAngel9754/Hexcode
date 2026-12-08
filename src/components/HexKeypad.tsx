import { CHANNELS, HEX_DIGITS } from '../hexUtils'
import { fx } from '../feedback'

interface Props {
  value: string
  allowed: Set<string> | null // digits that fit the current level; others are dimmed
  onDigit: (digit: string) => void
  onBackspace: () => void
  onClear: () => void
  onSubmit: () => void
}

// 0–F keypad: quicker than a phone keyboard, and a constant reminder that hex has 16 digits
export default function HexKeypad({ value, allowed, onDigit, onBackspace, onClear, onSubmit }: Props) {
  const full = value.length >= 6
  const channel = CHANNELS[Math.min(2, Math.floor(value.length / 2))]

  return (
    <div className="grid grid-cols-4 gap-1.5">
      {HEX_DIGITS.split('').map(d => {
        const fits = !allowed || allowed.has(d)
        return (
          <button
            key={d}
            onClick={() => {
              fx.tap()
              onDigit(d)
            }}
            disabled={full}
            className={`h-11 rounded-lg bg-gray-700 hover:bg-gray-600 active:bg-gray-500 font-mono text-xl font-semibold transition disabled:opacity-30 ${
              full ? '' : channel.text
            } ${fits ? '' : 'opacity-30'}`}
            aria-label={`digit ${d}`}
          >
            {d}
          </button>
        )
      })}
      <button
        onClick={onBackspace}
        disabled={value.length === 0}
        className="h-11 rounded-lg bg-gray-800 hover:bg-gray-700 text-lg transition disabled:opacity-30"
        aria-label="backspace"
      >
        ⌫
      </button>
      <button
        onClick={onClear}
        disabled={value.length === 0}
        className="h-11 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm font-semibold text-gray-300 transition disabled:opacity-30"
      >
        Clear
      </button>
      <button
        onClick={onSubmit}
        disabled={!full}
        className="col-span-2 h-11 rounded-lg bg-green-600 hover:bg-green-700 font-bold text-lg transition disabled:bg-gray-700 disabled:text-gray-500"
      >
        Guess
      </button>
    </div>
  )
}
