import { CHANNELS, HEX_DIGITS, describeColor, hexToRgb, pairParts, splitPairs } from '../hexUtils'

// Live breakdown of whatever the player is typing: pairs -> decimal -> color
export default function HexDecoder({ value }: { value: string }) {
  const digits = value.replace(/#/g, '').toUpperCase()
  const badDigit = digits.split('').find(d => !HEX_DIGITS.includes(d))
  const pairs = splitPairs(digits)
  const isComplete = digits.length === 6 && !badDigit

  return (
    <div className="p-3 bg-gray-800 rounded-lg border border-gray-700">
      <div className="grid grid-cols-3 gap-2">
        {CHANNELS.map(ch => {
          const pair = pairs[ch.key]
          const valid = pair.length === 2 && HEX_DIGITS.includes(pair[0]) && HEX_DIGITS.includes(pair[1])
          const parts = valid ? pairParts(pair) : null
          return (
            <div key={ch.key} className="text-center">
              <div className={`text-xs font-semibold ${ch.text}`}>{ch.name}</div>
              <div className="font-mono text-2xl tracking-widest">{pair.padEnd(2, '_')}</div>
              <div className="text-xs text-gray-400 font-mono h-4">
                {parts ? `${parts.hi}×16 + ${parts.lo}` : ''}
              </div>
              <div className="text-sm font-mono font-semibold h-5">{parts ? `= ${parts.value}` : ''}</div>
              <div className="h-1.5 bg-gray-700 rounded mt-1 overflow-hidden">
                <div
                  className={`h-full ${ch.bar} transition-all`}
                  style={{ width: `${parts ? (parts.value / 255) * 100 : 0}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {digits.length === 0 && (
        <p className="text-xs text-gray-400 mt-3 text-center">
          Type a code to see how it breaks into red, green and blue.
        </p>
      )}
      {badDigit && (
        <p className="text-xs text-red-400 mt-3 text-center">
          "{badDigit}" isn't a hex digit. Use 0–9 and A–F only.
        </p>
      )}
      {!badDigit && digits.length > 6 && (
        <p className="text-xs text-red-400 mt-3 text-center">Too many digits. A hex color has exactly 6.</p>
      )}
      {isComplete && (
        <div className="flex items-center gap-2 mt-3 text-sm text-gray-300">
          <div className="w-6 h-6 rounded border border-gray-500 shrink-0" style={{ backgroundColor: '#' + digits }} />
          <span>Your code makes <strong>{describeColor(hexToRgb(digits))}</strong></span>
        </div>
      )}
    </div>
  )
}
