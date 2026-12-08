import { HEX_DIGITS, expandShort } from '../hexUtils'

const SHORT_CODES = ['#F80', '#FFF', '#000', '#0AF', '#C0C', '#963']

const MIXES = [
  { hex: '#FF0000', label: 'red' },
  { hex: '#00FF00', label: 'green' },
  { hex: '#0000FF', label: 'blue' },
  { hex: '#FFFF00', label: 'red + green' },
  { hex: '#00FFFF', label: 'green + blue' },
  { hex: '#FF00FF', label: 'red + blue' },
  { hex: '#FFFFFF', label: 'all full' },
  { hex: '#808080', label: 'all half' },
  { hex: '#000000', label: 'all none' },
]

export default function HexLesson() {
  return (
    <div className="mb-8 p-4 bg-gray-800 rounded-xl border border-gray-700 space-y-5 text-sm text-gray-300">
      <section>
        <h3 className="font-semibold text-white mb-2">1 · Sixteen digits</h3>
        <p className="mb-2">Hex counts to 15 in a single digit. After 9 it uses letters:</p>
        <div className="grid grid-cols-8 gap-1 text-center font-mono">
          {HEX_DIGITS.split('').map((d, i) => (
            <div key={d} className="bg-gray-700 rounded py-1">
              <div className="text-white">{d}</div>
              <div className="text-xs text-gray-400">{i}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="font-semibold text-white mb-2">2 · Three pairs</h3>
        <p className="font-mono text-2xl text-center mb-2">
          #<span className="text-red-400">RR</span>
          <span className="text-green-400">GG</span>
          <span className="text-blue-400">BB</span>
        </p>
        <p>
          Each pair says how much <span className="text-red-400">red</span>,{' '}
          <span className="text-green-400">green</span> and <span className="text-blue-400">blue</span> light
          to mix, from <span className="font-mono">00</span> (none) to <span className="font-mono">FF</span> (full, 255).
        </p>
      </section>

      <section>
        <h3 className="font-semibold text-white mb-2">3 · Reading a pair</h3>
        <p className="mb-1">Multiply the first digit by 16, then add the second:</p>
        <ul className="font-mono space-y-0.5">
          <li>80 → 8×16 + 0 = 128 <span className="font-sans text-gray-400">(half)</span></li>
          <li>C8 → 12×16 + 8 = 200</li>
          <li>FF → 15×16 + 15 = 255 <span className="font-sans text-gray-400">(full)</span></li>
        </ul>
        <p className="mt-1">So the first digit matters 16 times more than the second.</p>
      </section>

      <section>
        <h3 className="font-semibold text-white mb-2">4 · Mixing light</h3>
        <div className="grid grid-cols-3 gap-2">
          {MIXES.map(m => (
            <div key={m.hex} className="flex items-center gap-2">
              <div className="w-6 h-6 rounded border border-gray-500 shrink-0" style={{ backgroundColor: m.hex }} />
              <div className="leading-tight min-w-0">
                <div className="font-mono text-xs">{m.hex}</div>
                <div className="text-xs text-gray-400">{m.label}</div>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-2">Screens mix light, not paint: red + green makes yellow, and all three at full makes white.</p>
      </section>

      <section>
        <h3 className="font-semibold text-white mb-2">5 · Short codes</h3>
        <p className="mb-2">
          When both digits of every pair match, you can write each pair once. The browser doubles each digit back:
        </p>
        <div className="grid grid-cols-2 gap-2">
          {SHORT_CODES.map(s => (
            <div key={s} className="flex items-center gap-2">
              <div
                className="w-6 h-6 rounded border border-gray-500 shrink-0"
                style={{ backgroundColor: s }}
              />
              <span className="font-mono text-xs">
                <span className="text-white">{s}</span> → #{expandShort(s.slice(1))}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-2">
          <span className="font-mono">#3A7FC2</span> has no short form, because 3≠A, 7≠F and C≠2. Every Daily color
          has one: try writing your answer short!
        </p>
      </section>

      <section>
        <h3 className="font-semibold text-white mb-2">6 · Strategy</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li>Ask: which of red, green and blue is strongest? Which is weakest?</li>
          <li>Pick the first digit of each pair first. Get the rough color right.</li>
          <li>Fine-tune the second digits last.</li>
          <li>Similar pairs make gray; bigger numbers make it lighter.</li>
        </ul>
      </section>
    </div>
  )
}
