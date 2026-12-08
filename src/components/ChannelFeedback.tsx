import { CHANNELS, compareChannel, hexToRgb, splitPairs } from '../hexUtils'

interface Props {
  guess: string
  target: string
  showOffBy: boolean
  headline: string // overall hot/cold verdict, shown in front of the tip
}

// Per-channel coaching for the latest guess: which way to move each pair, and which digit to change
export default function ChannelFeedback({ guess, target, showOffBy, headline }: Props) {
  const guessRgb = hexToRgb(guess)
  const targetRgb = hexToRgb(target)
  const pairs = splitPairs(guess)

  const results = CHANNELS.map(ch => ({ ch, ...compareChannel(guessRgb[ch.key], targetRgb[ch.key]) }))
  const worst = results.reduce((a, b) => (b.abs > a.abs ? b : a))

  let tip = ''
  if (worst.abs >= 16) {
    tip = `Fix ${worst.ch.name} first: change its FIRST digit (each step = 16).`
  } else if (worst.abs > 0) {
    tip = `Nudge the SECOND digit of ${worst.ch.name} (each step = 1).`
  }

  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-3 gap-1.5">
        {results.map(({ ch, direction, closeness, abs }) => (
          <div key={ch.key} className="p-1.5 bg-gray-800 rounded-md text-center">
            <div className={`text-[11px] font-semibold ${ch.text}`}>
              {ch.name} <span className="font-mono text-white">{pairs[ch.key]}</span>
            </div>
            <div className={`text-sm font-semibold ${direction === 'exact' ? 'text-green-400' : ''}`}>
              {direction === 'exact' ? '✓ exact' : direction === 'up' ? '⬆ more' : '⬇ less'}
            </div>
            {direction !== 'exact' && (
              <div className="text-[11px] text-gray-400">
                {closeness}
                {showOffBy && ` · off ${abs}`}
              </div>
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-blue-300 px-1">
        <strong className="text-white">{headline}</strong> {tip}
      </p>
    </div>
  )
}
