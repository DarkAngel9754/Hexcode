import { CHANNELS, pairParts, splitPairs } from '../hexUtils'

// Live breakdown of the code being entered: each pair -> its decimal value.
// `value` is up to 6 hex digits with no '#'; the pair being typed is highlighted.
export default function HexDecoder({ value }: { value: string }) {
  const pairs = splitPairs(value)
  const activeIndex = value.length < 6 ? Math.floor(value.length / 2) : -1

  return (
    <div className="p-1.5 bg-gray-800 rounded-lg border border-gray-700" aria-live="polite">
      <div className="grid grid-cols-3 gap-1.5">
        {CHANNELS.map((ch, i) => {
          const pair = pairs[ch.key]
          const parts = pair.length === 2 ? pairParts(pair) : null
          return (
            <div
              key={ch.key}
              className={`text-center rounded-md py-1 transition ${i === activeIndex ? 'bg-gray-700' : ''}`}
            >
              <div className={`text-[11px] font-semibold ${ch.text}`}>{ch.name}</div>
              <div className="font-mono text-2xl leading-tight tracking-widest">{pair.padEnd(2, '_')}</div>
              <div className="text-[11px] text-gray-400 font-mono h-4">
                {parts ? `${parts.hi}×16+${parts.lo}=${parts.value}` : ''}
              </div>
              <div className="h-1 bg-gray-700 rounded mx-2 mt-0.5 overflow-hidden">
                <div
                  className={`h-full ${ch.bar} transition-all`}
                  style={{ width: `${parts ? (parts.value / 255) * 100 : 0}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
