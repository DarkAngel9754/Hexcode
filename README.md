# HexCode

Learn to read and write hex color codes by playing. Built with React, TypeScript, Vite and Tailwind CSS,
installable as an app and playable offline.

**Play:** <https://darkangel9754.github.io/Hexcode/>

## Modes

- 🎮 **Guess**: see a color, type its code. Four levels that build up (below), per-channel coaching, hints,
  a % match on every guess, and **partial credit**: stop early and bank points for your best guess.
- 📅 **Daily**: the same Web-safe color for everyone each day, 6 guesses, a shareable 🟩🟨⬛ grid,
  a countdown to the next one, and streak/guess-distribution stats.
- 🎨 **Mix it**: drag Red/Green/Blue sliders or step single hex digits and watch the code and color change
  together. Type any code (including 3-digit short codes) to load it, or match a random target.
- 🧠 **Quiz**: three quick-fire question types:
  - **Code → Color**: read a code, tap the swatch it makes
  - **CSS names**: which code is `color: tomato;`?
  - **Color math**: the opposite of a code, one step lighter, halfway between two codes, spot the gray

## Learn as you play

- ▶️ **Hands-on tutorial**: five tiny tasks instead of reading. Opens on the first visit, skippable,
  replayable from the header.
- 📘 **Lesson**: hex digits, `#RRGGBB` pairs, reading a pair (`first × 16 + second`), mixing light,
  short codes (`#F80` = `#FF8800`) and strategy.
- 🔍 **Live decoder**: as you type, your code splits into Red/Green/Blue with the math.
- 🧾 **Round breakdown**: how the answer builds the color, its short form, and the line you'd write in CSS.
- 📈 **Weak spots**: the game tallies how each channel goes wrong ("You usually guess Blue too high")
  and offers a practice round where only that channel is hidden.

## Social & progress

- ⚔️ **Challenge a friend**: after solving, share a link to that exact color. Your friend sees
  "beat 3 guesses" and gets a result. No server: the (scrambled) color travels in the link.
- 🏆 **Achievements**: 14 to unlock, from *First color* to *On fire* (7-day Daily streak).
- 💾 Everything is saved on the device in `localStorage`. No accounts, no tracking
  (see [privacy policy](public/privacy.html)).

## Accessibility & feel

- High-contrast share squares (🟧🟦) for color-blind players; coaching uses arrows and words, not just color
- Sound and vibration on taps, answers and unlocks, each with an on/off switch
- On-screen 0–F keypad sized for thumbs; a physical keyboard and paste work too

## Levels (Guess mode)

| Level | Colors | Coaching | Hint | Points |
|---|---|---|---|---|
| 1 · Basics | Each pair is `00`, `80` or `FF` (27 colors) | Per channel, with exact distance | First pair | ×0.5 |
| 2 · Web-safe | Each pair is `00 33 66 99 CC FF` (216 colors) | Per channel, with exact distance | First pair | ×0.75 |
| 3 · Full | Any of 16.7 million colors | Per channel | First digit | ×1 |
| 4 · Expert | Any color | Hot/cold only | None | ×1.5 |

Solving pays `(100 − 10 × guesses) × multiplier` (minimum 10). On Basics and Web-safe the keypad dims
digits that can't come next, which teaches which pairs exist.

## Development

Requires Node.js 20+ (CI and Netlify use 24).

```bash
npm install
npm run dev        # dev server at http://localhost:3000
npm test           # unit tests (Vitest)
npm run build      # type-check + production build into dist/
npm run preview    # serve the build, with the offline service worker
npm run icons      # regenerate app icons (edit scripts/make-icons.mjs)
```

The service worker only exists in production builds, so use `npm run preview` to test offline play.

### Tests

`src/__tests__/` covers the game logic. The most important test pins the **Daily colors already shown to
players**: changing the daily algorithm or palette would silently change everyone's colors and streaks.
Tests run before every GitHub Pages deploy, and a failure blocks it.

### Project structure

```
src/
├── App.tsx              # Header, tabs, Guess mode (levels, challenges, practice)
├── components/          # Daily, Mix it, Quiz, Tutorial, Lesson, keypad, decoder, progress panel…
├── hexUtils.ts          # Color math, levels, short codes, partial credit
├── daily.ts             # Daily color from the date, stats, share text
├── challenge.ts         # Friend challenge links
├── insights.ts          # Weak-spot tracking
├── quizQuestions.ts     # Quiz question generators
├── achievements.ts      # Achievement list
├── progress.tsx         # Shared progress store (achievements, insights, settings)
├── feedback.ts          # Sound & vibration
├── useHexEntry.ts       # Keypad / keyboard / paste input
└── __tests__/           # Vitest unit tests
public/                  # Icons, privacy policy
```

## Deploying

- **GitHub Pages**: every push to `main` runs the tests, builds and deploys
  (`.github/workflows/deploy.yml`).
- **Netlify**: `netlify.toml` is ready; connect the repo and it builds on push.
- **Google Play**: see [PLAY_STORE.md](PLAY_STORE.md). The app is wrapped as a Trusted Web Activity
  with Bubblewrap, so game updates ship with a normal push.

## Ideas for later

- [ ] Weekly themed challenges (pastels, earth tones, neons)
- [ ] HSL mode: the same color in another notation
- [ ] Contrast checker lesson (which text colors are readable on which backgrounds)
- [ ] Translations

## License

MIT
