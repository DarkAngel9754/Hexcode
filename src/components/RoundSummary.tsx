import { CHANNELS, describeAmount, describeColor, hexToRgb, pairParts, shortForm, splitPairs } from '../hexUtils'

// End-of-round explanation of how the answer's code builds the color
export default function RoundSummary({ target, won }: { target: string; won: boolean }) {
  const pairs = splitPairs(target)
  const rgb = hexToRgb(target)
  const short = shortForm(target)

  return (
    <div className="mb-4 p-4 bg-gray-800 rounded-lg border border-gray-700">
      <h3 className="font-semibold mb-3">
        {won ? 'How your answer works' : 'The answer was'}{' '}
        <span className="font-mono">{target}</span>
      </h3>
      <div className="space-y-1 font-mono text-sm">
        {CHANNELS.map(ch => {
          const { hi, lo, value } = pairParts(pairs[ch.key])
          return (
            <div key={ch.key} className="flex gap-2">
              <span className={`w-12 font-sans font-semibold ${ch.text}`}>{ch.name}</span>
              <span>{pairs[ch.key]}</span>
              <span className="text-gray-400">→ {hi}×16 + {lo} = {value}</span>
              <span className="ml-auto font-sans text-gray-400">{describeAmount(value)}</span>
            </div>
          )
        })}
      </div>
      <p className="text-sm text-gray-300 mt-3">
        Mixing that light gives <strong>{describeColor(rgb)}</strong>.
      </p>
      {short && (
        <p className="text-sm text-purple-300 mt-1">
          Short form: <span className="font-mono">{short}</span>, since each pair is a doubled digit.
        </p>
      )}
      <pre className="mt-3 px-3 py-2 bg-gray-950 rounded-md text-xs text-gray-300 overflow-x-auto">
        <span className="text-gray-500">/* in CSS */</span>
        {'\n'}color: <span className="text-white">{target}</span>;
        {short && (
          <>
            {'\n'}color: <span className="text-white">{short}</span>; <span className="text-gray-500">/* same */</span>
          </>
        )}
      </pre>
    </div>
  )
}
