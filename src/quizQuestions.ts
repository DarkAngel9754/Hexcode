import { Rgb, colorDistance, generateRandomColor, getLevel, hexToRgb } from './hexUtils'

export type QuizKind = 'read' | 'names' | 'math'

export interface QuizQuestion {
  kind: QuizKind
  prompt: string // the question line
  code?: string // a code shown big, colored by channel
  cssName?: string // shown as `color: name;`
  answer: string // '#RRGGBB'
  options: string[] // 4 distinct codes, answer included
  swatchOptions: boolean // true: options are color swatches; false: options are codes to read
  explain: string // shown after answering
}

const WEB = getLevel('websafe').values!

function toPair(v: number) {
  return v.toString(16).padStart(2, '0').toUpperCase()
}
function rgbToHex({ r, g, b }: Rgb) {
  return '#' + toPair(r) + toPair(g) + toPair(b)
}
function shuffle<T>(items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
function randomWeb(): Rgb {
  const pick = () => WEB[Math.floor(Math.random() * WEB.length)]
  return { r: pick(), g: pick(), b: pick() }
}
const pairs = (hex: string) => [hex.slice(1, 3), hex.slice(3, 5), hex.slice(5, 7)]

// Answer first, then candidate distractors in preference order; keeps the first 3 distinct ones
function finish(answer: string, candidates: string[], minGap = 0): string[] {
  const options = [answer]
  for (const c of [...candidates, ...Array.from({ length: 50 }, () => rgbToHex(randomWeb()))]) {
    if (options.length === 4) break
    if (!options.includes(c) && options.every(o => colorDistance(o, c) >= minGap)) options.push(c)
  }
  return shuffle(options)
}

// ── Code → color: read a code, pick the swatch ────────────────────────────────
function readQuestion(): QuizQuestion {
  const answer = generateRandomColor()
  const base = hexToRgb(answer)
  const nudged = Array.from({ length: 40 }, () => {
    const rgb = { ...base }
    const keys = shuffle(['r', 'g', 'b'] as const).slice(0, Math.random() < 0.5 ? 1 : 2)
    for (const k of keys) {
      const shift = (60 + Math.floor(Math.random() * 90)) * (Math.random() < 0.5 ? -1 : 1)
      rgb[k] = Math.min(255, Math.max(0, rgb[k] + shift))
    }
    return rgbToHex(rgb)
  })
  const options = finish(answer, nudged, 60)
  return {
    kind: 'read',
    prompt: 'Tap the color this code makes',
    code: answer,
    answer,
    options,
    swatchOptions: true,
    explain: '',
  }
}

// ── CSS color names ───────────────────────────────────────────────────────────
export const CSS_COLORS: [name: string, hex: string][] = [
  ['red', '#FF0000'], ['lime', '#00FF00'], ['blue', '#0000FF'], ['yellow', '#FFFF00'],
  ['aqua', '#00FFFF'], ['fuchsia', '#FF00FF'], ['white', '#FFFFFF'], ['black', '#000000'],
  ['gray', '#808080'], ['silver', '#C0C0C0'], ['maroon', '#800000'], ['olive', '#808000'],
  ['green', '#008000'], ['teal', '#008080'], ['navy', '#000080'], ['purple', '#800080'],
  ['orange', '#FFA500'], ['gold', '#FFD700'], ['tomato', '#FF6347'], ['coral', '#FF7F50'],
  ['salmon', '#FA8072'], ['crimson', '#DC143C'], ['pink', '#FFC0CB'], ['hotpink', '#FF69B4'],
  ['indigo', '#4B0082'], ['violet', '#EE82EE'], ['orchid', '#DA70D6'], ['plum', '#DDA0DD'],
  ['khaki', '#F0E68C'], ['chocolate', '#D2691E'], ['tan', '#D2B48C'], ['skyblue', '#87CEEB'],
  ['steelblue', '#4682B4'], ['turquoise', '#40E0D0'], ['chartreuse', '#7FFF00'], ['slategray', '#708090'],
]

function namesQuestion(): QuizQuestion {
  const [name, answer] = CSS_COLORS[Math.floor(Math.random() * CSS_COLORS.length)]
  const options = finish(answer, shuffle(CSS_COLORS.map(c => c[1])), 90)
  const [r, g, b] = pairs(answer)
  return {
    kind: 'names',
    prompt: 'In CSS, this color name is which code?',
    cssName: name,
    answer,
    options,
    swatchOptions: false,
    explain: `${name} = ${answer}: red ${r}, green ${g}, blue ${b}. Writing color: ${name}; and color: ${answer}; in CSS gives the same color.`,
  }
}

// ── Color math ────────────────────────────────────────────────────────────────
function opposite(): QuizQuestion {
  const c = randomWeb()
  const answer = rgbToHex({ r: 255 - c.r, g: 255 - c.g, b: 255 - c.b })
  const code = rgbToHex(c)
  const [r, g, b] = pairs(code)
  const swapped = '#' + pairs(answer).reverse().join('')
  const options = finish(answer, [swapped, '#' + [b, r, g].join(''), code])
  const [ar, ag, ab] = pairs(answer)
  return {
    kind: 'math',
    prompt: 'What is the opposite (inverse) of this code?',
    code,
    answer,
    options,
    swatchOptions: false,
    explain: `Subtract each pair from FF: FF−${r}=${ar}, FF−${g}=${ag}, FF−${b}=${ab}. Opposite colors sit across the color wheel.`,
  }
}

function lighter(): QuizQuestion {
  const lower = WEB.slice(0, -1) // up to CC, so +33 stays valid
  const pick = () => lower[Math.floor(Math.random() * lower.length)]
  const c = { r: pick(), g: pick(), b: pick() }
  const answer = rgbToHex({ r: c.r + 0x33, g: c.g + 0x33, b: c.b + 0x33 })
  const code = rgbToHex(c)
  const darker = rgbToHex({ r: Math.max(0, c.r - 0x33), g: Math.max(0, c.g - 0x33), b: Math.max(0, c.b - 0x33) })
  const oneChannel = rgbToHex({ ...c, r: c.r + 0x33 })
  const lastOnly = rgbToHex({ ...c, b: c.b + 0x33 })
  const [r, g, b] = pairs(code)
  const [ar, ag, ab] = pairs(answer)
  return {
    kind: 'math',
    prompt: 'Which code is the same color, one step lighter?',
    code,
    answer,
    options: finish(answer, [darker, oneChannel, lastOnly]),
    swatchOptions: false,
    explain: `Add 33 to every pair: ${r}→${ar}, ${g}→${ag}, ${b}→${ab}. Raising all three lights together keeps the color and brightens it.`,
  }
}

function between(): QuizQuestion {
  // Pick indexes with the same parity per channel, so the midpoint is also a web-safe value
  const a: Rgb = { r: 0, g: 0, b: 0 }
  const b: Rgb = { r: 0, g: 0, b: 0 }
  const mid: Rgb = { r: 0, g: 0, b: 0 }
  for (const k of ['r', 'g', 'b'] as const) {
    const i = Math.floor(Math.random() * WEB.length)
    const sameParity = WEB.map((_, j) => j).filter(j => (j - i) % 2 === 0)
    const j = sameParity[Math.floor(Math.random() * sameParity.length)]
    a[k] = WEB[i]
    b[k] = WEB[j]
    mid[k] = WEB[(i + j) / 2]
  }
  const answer = rgbToHex(mid)
  const codeA = rgbToHex(a)
  const codeB = rgbToHex(b)
  return {
    kind: 'math',
    prompt: `What is halfway between ${codeA} and ${codeB}?`,
    answer,
    options: finish(answer, [codeA, codeB, rgbToHex({ r: mid.b, g: mid.r, b: mid.g })]),
    swatchOptions: false,
    explain: `Average each pair on its own: red (${pairs(codeA)[0]} + ${pairs(codeB)[0]}) ÷ 2 = ${pairs(answer)[0]}, and the same for green and blue.`,
  }
}

function gray(): QuizQuestion {
  const level = WEB[1 + Math.floor(Math.random() * (WEB.length - 2))] // not pure black or white
  const answer = rgbToHex({ r: level, g: level, b: level })
  const near = (v: number) => WEB[Math.min(WEB.length - 1, WEB.indexOf(v) + 1)]
  const candidates = [
    rgbToHex({ r: level, g: level, b: near(level) }),
    rgbToHex({ r: near(level), g: level, b: level }),
    rgbToHex({ r: level, g: near(level), b: 0 }),
  ]
  return {
    kind: 'math',
    prompt: 'Which code is a shade of gray?',
    answer,
    options: finish(answer, candidates),
    swatchOptions: false,
    explain: `Gray means equal red, green and blue: ${answer} has the same pair three times. If one pair differs, the color is tinted.`,
  }
}

const MATH = [opposite, lighter, between, gray]

export function makeQuestion(kind: QuizKind): QuizQuestion {
  if (kind === 'names') return namesQuestion()
  if (kind === 'math') return MATH[Math.floor(Math.random() * MATH.length)]()
  return readQuestion()
}
