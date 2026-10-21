import { CHANNELS, Difficulty, compareChannel, hexToRgb, splitPairs } from '../hexUtils'

interface Props {
  guess: string
  target: string
  difficulty: Difficulty
}

// Per-channel coaching for the latest guess: which way to move each pair, and which digit to change
export default function ChannelFeedback({ guess, target, difficulty }: Props) {
  const guessRgb = hexToRgb(guess)
  const targetRgb = hexToRgb(target)
  const pairs = splitPairs(guess)

  const results = CHANNELS.map(ch => ({ ch, ...compareChannel(guessRgb[ch.key], targetRgb[ch.key]) }))
  const worst = results.reduce((a, b) => (b.abs > a.abs ? b : a))

  let tip = ''
  if (worst.abs >= 16) {
    tip = `Fix ${worst.ch.name} first by changing the FIRST digit of its pair. Each step there is worth 16.`
  } else if (worst.abs > 0) {
    tip = `You're close! Nudge the SECOND digit of ${worst.ch.name}. Each step there is worth just 1.`
  }

  return (
    <div className="mb-4 space-y-2">
      {results.map(({ ch, direction, closeness, abs }) => (
        <div key={ch.key} className="flex items-center gap-3 p-2 bg-gray-800 rounded-lg text-sm">
          <span className={`w-12 font-semibold ${ch.text}`}>{ch.name}</span>
          <span className="font-mono text-base">{pairs[ch.key]}</span>
          <span className="flex-1 text-right">
            {direction === 'exact' && <span className="text-green-400">✓ exact!</span>}
            {direction === 'up' && <>⬆ needs more <span className="text-gray-400">({closeness}</span></>}
            {direction === 'down' && <>⬇ too much <span className="text-gray-400">({closeness}</span></>}
            {direction !== 'exact' && (
              <span className="text-gray-400">{difficulty === 'easy' ? `, off by ${abs})` : ')'}</span>
            )}
          </span>
        </div>
      ))}
      {tip && <p className="text-sm text-blue-300 px-1">💡 {tip}</p>}
    </div>
  )
}
