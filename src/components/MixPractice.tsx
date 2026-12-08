import { useEffect, useState } from 'react'
import {
  CHANNELS,
  ChannelKey,
  Rgb,
  colorDistance,
  describeAmount,
  describeColor,
  generateRandomColor,
  expandShort,
  hexToRgb,
  shortForm,
} from '../hexUtils'
import { useProgress } from '../progress'

const MATCH_DISTANCE = 30

function toPair(value: number): string {
  return value.toString(16).padStart(2, '0').toUpperCase()
}

function rgbToHex({ r, g, b }: Rgb): string {
  return '#' + toPair(r) + toPair(g) + toPair(b)
}

function clamp(value: number): number {
  return Math.min(255, Math.max(0, value))
}

// Sandbox: drag sliders or step hex digits and watch the code and color change together
export default function MixPractice() {
  const [rgb, setRgb] = useState<Rgb>({ r: 128, g: 128, b: 128 })
  const [hexInput, setHexInput] = useState('')
  const [target, setTarget] = useState<string | null>(null)
  const [showTargetCode, setShowTargetCode] = useState(false)

  const hex = rgbToHex(rgb)
  const short = shortForm(hex)
  const matched = target !== null && colorDistance(hex, target) < MATCH_DISTANCE
  const { unlock } = useProgress()

  useEffect(() => {
    if (matched) unlock('mix_match')
  }, [matched, unlock])

  function setChannel(key: ChannelKey, value: number) {
    setRgb(prev => ({ ...prev, [key]: clamp(value) }))
    setHexInput('')
  }

  function handleHexInput(value: string) {
    setHexInput(value)
    const digits = value.replace(/#/g, '')
    if (/^[0-9a-f]{6}$/i.test(digits)) setRgb(hexToRgb(digits))
    else if (/^[0-9a-f]{3}$/i.test(digits)) {
      setRgb(hexToRgb(expandShort(digits)))
      unlock('shorthand')
    }
  }

  function newTarget() {
    setTarget(generateRandomColor())
    setShowTargetCode(false)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400 text-center">
        Move the sliders or tap the digits, and watch the code and the color change together.
      </p>

      {/* Swatches */}
      <div className="flex gap-2">
        <div className="flex-1">
          <div
            className="h-40 rounded-xl border-4 border-gray-700 transition-colors"
            style={{ backgroundColor: hex }}
          />
          <div className="text-center text-xs text-gray-400 mt-1">your mix · {describeColor(rgb)}</div>
        </div>
        {target && (
          <div className="flex-1">
            <div className="h-40 rounded-xl border-4 border-gray-700" style={{ backgroundColor: target }} />
            <div className="text-center text-xs text-gray-400 mt-1">
              target{showTargetCode && <span className="font-mono"> · {target}</span>}
            </div>
          </div>
        )}
      </div>

      {/* Hex code with digit steppers */}
      <div className="flex justify-center items-center font-mono text-3xl gap-0.5">
        <span className="text-gray-400 mr-1">#</span>
        {CHANNELS.map(ch => {
          const value = rgb[ch.key]
          const pair = toPair(value)
          return (
            <div key={ch.key} className={`flex ${ch.text}`}>
              {[16, 1].map((step, i) => (
                <div key={step} className="flex flex-col items-center w-7">
                  <button
                    onClick={() => setChannel(ch.key, value + step)}
                    className="text-xs text-gray-500 hover:text-white leading-none py-1"
                    aria-label={`${ch.name} ${i === 0 ? 'first' : 'second'} digit up`}
                  >
                    ▲
                  </button>
                  <span>{pair[i]}</span>
                  <button
                    onClick={() => setChannel(ch.key, value - step)}
                    className="text-xs text-gray-500 hover:text-white leading-none py-1"
                    aria-label={`${ch.name} ${i === 0 ? 'first' : 'second'} digit down`}
                  >
                    ▼
                  </button>
                </div>
              ))}
            </div>
          )
        })}
      </div>
      <p className="text-xs text-gray-500 text-center -mt-2">
        ▲ on a first digit adds 16, and ▲ on a second digit adds 1
      </p>
      {short && (
        <p className="text-xs text-center text-purple-300 -mt-2">
          Short form: <span className="font-mono">{short}</span> (each digit doubles back to {hex})
        </p>
      )}

      {/* Sliders */}
      <div className="p-3 bg-gray-800 rounded-lg border border-gray-700 space-y-3">
        {CHANNELS.map(ch => {
          const value = rgb[ch.key]
          const pair = toPair(value)
          return (
            <div key={ch.key}>
              <div className="flex items-baseline text-sm mb-1">
                <span className={`w-14 font-semibold ${ch.text}`}>{ch.name}</span>
                <span className="font-mono">
                  {pair} = {parseInt(pair[0], 16)}×16 + {parseInt(pair[1], 16)} = {value}
                </span>
                <span className="ml-auto text-xs text-gray-400">{describeAmount(value)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={255}
                value={value}
                onChange={e => setChannel(ch.key, Number(e.target.value))}
                className="w-full"
                style={{ accentColor: ch.key === 'r' ? '#ef4444' : ch.key === 'g' ? '#22c55e' : '#3b82f6' }}
                aria-label={`${ch.name} amount`}
              />
            </div>
          )
        })}
      </div>

      {/* Type a code to load it */}
      <input
        type="text"
        value={hexInput}
        onChange={e => handleHexInput(e.target.value)}
        placeholder="Or type a code to load it, e.g. #FF8800 or #F80"
        maxLength={7}
        className="w-full px-4 py-2 rounded-lg bg-gray-700 text-white placeholder-gray-400 font-mono text-center focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* Matching challenge */}
      {matched && (
        <div className="p-3 bg-green-900 rounded-lg text-center font-semibold">
          🎯 Match! The target was <span className="font-mono">{target}</span> and you made{' '}
          <span className="font-mono">{hex}</span>
        </div>
      )}
      <div className="flex gap-2">
        <button
          onClick={newTarget}
          className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition"
        >
          {target ? '🎲 New target' : '🎯 Try matching a color'}
        </button>
        {target && !matched && (
          <button
            onClick={() => setShowTargetCode(s => !s)}
            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition text-gray-300"
          >
            {showTargetCode ? 'Hide code' : 'Peek code'}
          </button>
        )}
      </div>
    </div>
  )
}
