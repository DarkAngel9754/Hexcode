import { ACHIEVEMENTS } from '../achievements'
import { CHANNELS, ChannelKey } from '../hexUtils'
import { weakSpot } from '../insights'
import { useProgress } from '../progress'

interface Props {
  onClose: () => void
  onPractice: (channel: ChannelKey) => void
}

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-3 py-1.5 cursor-pointer">
      <div className="flex-1">
        <div className="font-semibold text-sm">{label}</div>
        <div className="text-xs text-gray-400">{hint}</div>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        className="w-5 h-5 accent-green-500"
      />
    </label>
  )
}

// Achievements, weak spot and settings in one sheet
export default function ProfilePanel({ onClose, onPractice }: Props) {
  const { unlocked, insights, settings, setSettings } = useProgress()
  const spot = weakSpot(insights)
  const count = ACHIEVEMENTS.filter(a => unlocked[a.id]).length
  const tallies = CHANNELS.map(ch => {
    const t = insights[ch.key]
    const total = t.high + t.low + t.exact
    return { ch, total, pct: total ? Math.round((t.exact / total) * 100) : null }
  })

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Progress"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="w-full max-w-md bg-gray-800 rounded-t-2xl sm:rounded-2xl border border-gray-700 p-4 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center">
          <h2 className="text-xl font-bold">Your progress</h2>
          <button onClick={onClose} className="ml-auto px-3 py-1 text-gray-400 hover:text-white text-sm" aria-label="Close">
            ✕ Close
          </button>
        </div>

        {/* Weak spot */}
        <section className="p-3 bg-gray-900/60 rounded-lg border border-gray-700">
          <h3 className="font-semibold mb-2">📈 Weak spot</h3>
          <div className="grid grid-cols-3 gap-2 text-center mb-2">
            {tallies.map(({ ch, pct }) => (
              <div key={ch.key}>
                <div className={`text-xs font-semibold ${ch.text}`}>{ch.name}</div>
                <div className="text-lg font-bold">{pct === null ? '–' : `${pct}%`}</div>
                <div className="text-[10px] text-gray-400">exact</div>
              </div>
            ))}
          </div>
          {spot ? (
            <>
              <p className="text-sm text-gray-200 mb-2">{spot.message}</p>
              <button
                onClick={() => onPractice(spot.channel)}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold text-sm transition"
              >
                🎯 Practice {CHANNELS.find(c => c.key === spot.channel)!.name}
              </button>
            </>
          ) : (
            <p className="text-sm text-gray-400">
              Keep playing Guess or Daily. After a few rounds this shows which channel trips you up, with a practice
              round for it.
            </p>
          )}
        </section>

        {/* Achievements */}
        <section>
          <h3 className="font-semibold mb-2">
            🏆 Achievements <span className="text-gray-400 font-normal text-sm">{count}/{ACHIEVEMENTS.length}</span>
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {ACHIEVEMENTS.map(a => {
              const got = unlocked[a.id]
              return (
                <div
                  key={a.id}
                  className={`flex gap-2 items-start p-2 rounded-lg border ${
                    got ? 'bg-yellow-900/30 border-yellow-700/60' : 'bg-gray-900/40 border-gray-700 opacity-60'
                  }`}
                >
                  <span className={`text-xl ${got ? '' : 'grayscale'}`}>{a.icon}</span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold leading-tight">{a.name}</div>
                    <div className="text-[11px] text-gray-400 leading-tight">{a.desc}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Settings */}
        <section className="divide-y divide-gray-700">
          <h3 className="font-semibold mb-1">⚙️ Settings</h3>
          <Toggle
            label="Sound"
            hint="Chimes for right answers and unlocks"
            checked={settings.sound}
            onChange={v => setSettings({ ...settings, sound: v })}
          />
          <Toggle
            label="Vibration"
            hint="Buzz on key taps and answers (Android)"
            checked={settings.vibration}
            onChange={v => setSettings({ ...settings, vibration: v })}
          />
          <Toggle
            label="High-contrast squares"
            hint="Daily results use 🟧🟦 instead of 🟩🟨, easier with color blindness"
            checked={settings.highContrast}
            onChange={v => setSettings({ ...settings, highContrast: v })}
          />
        </section>
      </div>
    </div>
  )
}
