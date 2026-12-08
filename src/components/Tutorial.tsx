import { ReactNode, useState } from 'react'
import { CHANNELS, ChannelKey, HEX_DIGITS, Rgb, describeColor } from '../hexUtils'

interface Props {
  onClose: (startPlaying: boolean) => void
}

const LEVELS3 = [0x00, 0x80, 0xff]

function toPair(v: number) {
  return v.toString(16).padStart(2, '0').toUpperCase()
}

function ColoredCode({ rgb, size = 'text-3xl' }: { rgb: Rgb; size?: string }) {
  return (
    <span className={`font-mono ${size}`}>
      <span className="text-gray-400">#</span>
      {CHANNELS.map(ch => (
        <span key={ch.key} className={ch.text}>
          {toPair(rgb[ch.key])}
        </span>
      ))}
    </span>
  )
}

function Swatch({ color, label }: { color: string; label?: string }) {
  return (
    <div className="flex-1">
      <div className="h-20 rounded-xl border-4 border-gray-700 transition-colors" style={{ backgroundColor: color }} />
      {label && <div className="text-center text-xs text-gray-400 mt-1">{label}</div>}
    </div>
  )
}

// Hands-on intro for people who'd rather do than read: each step is a tiny task
export default function Tutorial({ onClose }: Props) {
  const [step, setStep] = useState(0)
  const [lights, setLights] = useState<Rgb>({ r: 0, g: 0, b: 0 })
  const [mix, setMix] = useState<Rgb>({ r: 0xff, g: 0xff, b: 0x00 }) // starts from the yellow they just made
  const [tapped, setTapped] = useState<string | null>(null)
  const [picked, setPicked] = useState<string | null>(null)

  const hexOf = (c: Rgb) => '#' + toPair(c.r) + toPair(c.g) + toPair(c.b)

  const steps: { title: string; done: boolean; body: ReactNode; success: ReactNode }[] = [
    {
      title: 'Screens mix light',
      done: lights.r === 0xff && lights.g === 0xff && lights.b === 0,
      body: (
        <>
          <p>
            Every color on a screen is made from <span className="text-red-400">red</span>,{' '}
            <span className="text-green-400">green</span> and <span className="text-blue-400">blue</span> light.
            <strong className="block mt-1">Turn on lights to make yellow.</strong>
          </p>
          <div className="flex gap-3 items-center">
            <Swatch color={hexOf(lights)} label={describeColor(lights)} />
            <div className="flex flex-col gap-1.5">
              {CHANNELS.map(ch => (
                <button
                  key={ch.key}
                  onClick={() => setLights(l => ({ ...l, [ch.key]: l[ch.key] ? 0 : 0xff }))}
                  className={`px-3 py-1.5 rounded-lg font-semibold text-sm transition ${
                    lights[ch.key] ? `${ch.bar} text-white` : 'bg-gray-700 text-gray-300'
                  }`}
                >
                  {ch.name} {lights[ch.key] ? 'on' : 'off'}
                </button>
              ))}
            </div>
          </div>
          <div className="text-center">
            <ColoredCode rgb={lights} />
          </div>
        </>
      ),
      success: (
        <>
          Red + green light = yellow! Look at the code: <span className="font-mono">FF</span> means fully on,{' '}
          <span className="font-mono">00</span> means off.
        </>
      ),
    },
    {
      title: 'Each pair is one light',
      done: mix.r === 0xff && mix.g === 0x80 && mix.b === 0x00,
      body: (
        <>
          <p>
            The code is three pairs: red, green, blue. <span className="font-mono">80</span> is half way.
            <strong className="block mt-1">Make orange: full red, half green, no blue.</strong>
          </p>
          <div className="flex gap-3">
            <Swatch color={hexOf(mix)} label="yours" />
            <Swatch color="#FF8000" label="orange" />
          </div>
          <div className="space-y-1.5">
            {CHANNELS.map(ch => (
              <div key={ch.key} className="flex items-center gap-2">
                <span className={`w-12 text-sm font-semibold ${ch.text}`}>{ch.name}</span>
                {LEVELS3.map(v => (
                  <button
                    key={v}
                    onClick={() => setMix(m => ({ ...m, [ch.key as ChannelKey]: v }))}
                    className={`flex-1 py-1 rounded-md font-mono text-sm transition ${
                      mix[ch.key] === v ? `${ch.bar} text-white` : 'bg-gray-700 text-gray-300'
                    }`}
                  >
                    {toPair(v)}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <div className="text-center">
            <ColoredCode rgb={mix} />
          </div>
        </>
      ),
      success: (
        <>
          <span className="font-mono">#FF8000</span> is orange. Changing one pair changes one light.
        </>
      ),
    },
    {
      title: 'Hex digits go past 9',
      done: tapped === 'F',
      body: (
        <>
          <p>
            Hex has 16 digits: 0–9, then A–F stand for 10–15.
            <strong className="block mt-1">Tap the biggest digit.</strong>
          </p>
          <div className="grid grid-cols-8 gap-1">
            {HEX_DIGITS.split('').map((d, i) => (
              <button
                key={d}
                onClick={() => setTapped(d)}
                className={`py-1.5 rounded-md font-mono transition ${
                  tapped === d ? (d === 'F' ? 'bg-green-600' : 'bg-gray-500') : 'bg-gray-700 hover:bg-gray-600'
                }`}
              >
                <div className="font-semibold">{d}</div>
                <div className={`text-[10px] ${tapped === d ? 'text-white' : 'text-transparent'}`}>{i}</div>
              </button>
            ))}
          </div>
          {tapped && tapped !== 'F' && (
            <p className="text-sm text-gray-300">
              {tapped} = {HEX_DIGITS.indexOf(tapped)}. There's a bigger one!
            </p>
          )}
        </>
      ),
      success: (
        <>
          F = 15. That's why <span className="font-mono">FF</span> is the maximum: 15×16 + 15 = 255.
        </>
      ),
    },
    {
      title: 'The first digit is the big one',
      done: picked === '#900000',
      body: (
        <>
          <p>
            In a pair, the first digit counts 16 times more than the second.
            <strong className="block mt-1">Which code has more red?</strong>
          </p>
          <div className="flex gap-3">
            {['#1F0000', '#900000'].map(c => (
              <button
                key={c}
                onClick={() => setPicked(c)}
                className={`flex-1 rounded-xl border-4 p-0 transition ${
                  picked === c ? (c === '#900000' ? 'border-green-400' : 'border-red-400') : 'border-gray-700'
                }`}
              >
                <div className="h-16 rounded-lg" style={{ backgroundColor: picked ? c : '#374151' }} />
                <div className="font-mono py-1">
                  #<span className="text-red-400">{c.slice(1, 3)}</span>0000
                </div>
              </button>
            ))}
          </div>
          {picked === '#1F0000' && (
            <p className="text-sm text-gray-300">
              Not quite. F is bigger than 0, but the first digit matters more: 1F = 1×16 + 15 = 31.
            </p>
          )}
        </>
      ),
      success: (
        <>
          Right! 90 = 9×16 + 0 = 144, but 1F = only 31. Get the first digits right first, then fine-tune.
        </>
      ),
    },
    {
      title: "You're ready!",
      done: true,
      body: (
        <>
          <p>To read any code, think of it as three lights, and use the first digit of each pair to tell how bright.</p>
          <p>
            Start on <strong>Basics</strong>: every pair is <span className="font-mono">00</span>,{' '}
            <span className="font-mono">80</span> or <span className="font-mono">FF</span>, just like the orange you
            made. Each guess tells you which lights need more or less.
          </p>
          <p className="text-sm text-gray-400">Want the details? Tap 📘 Learn hex any time.</p>
        </>
      ),
      success: null,
    },
  ]

  const current = steps[step]
  const isLast = step === steps.length - 1

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Tutorial"
    >
      <div className="w-full max-w-md bg-gray-800 rounded-t-2xl sm:rounded-2xl border border-gray-700 p-4 space-y-3 max-h-[95vh] overflow-y-auto">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 w-6 rounded-full ${i < step ? 'bg-green-500' : i === step ? 'bg-white' : 'bg-gray-600'}`}
              />
            ))}
          </div>
          <button onClick={() => onClose(false)} className="ml-auto text-sm text-gray-400 hover:text-white">
            Skip tutorial
          </button>
        </div>

        <h2 className="text-xl font-bold">{current.title}</h2>
        <div className="space-y-3 text-gray-200">{current.body}</div>

        {current.done && current.success && (
          <div className="p-2.5 bg-green-900/60 border border-green-700 rounded-lg text-sm">✓ {current.success}</div>
        )}

        <div className="flex gap-2 pt-1">
          {step > 0 && (
            <button
              onClick={() => setStep(s => s - 1)}
              className="px-4 py-2.5 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition"
            >
              Back
            </button>
          )}
          <button
            onClick={() => (isLast ? onClose(true) : setStep(s => s + 1))}
            disabled={!current.done}
            className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 rounded-lg font-bold transition disabled:bg-gray-700 disabled:text-gray-500"
          >
            {isLast ? 'Start playing' : current.done ? 'Next' : 'Try it above'}
          </button>
        </div>
      </div>
    </div>
  )
}
