// Generates PWA icons with no dependencies: a minimal PNG encoder over raw RGBA.
// Icon: dark rounded tile with three R/G/B bars, a nod to #RRGGBB.
import { writeFileSync, mkdirSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const OUT = process.argv[2]
mkdirSync(OUT, { recursive: true })

const crcTable = new Uint32Array(256).map((_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = buf => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}
function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x, y)
      raw.set([r, g, b, a], y * (size * 4 + 1) + 1 + x * 4)
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr.set([8, 6, 0, 0, 0], 8)
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ])
}

const BG = [31, 41, 55]          // gray-800
const BARS = [[239, 68, 68], [34, 197, 94], [59, 130, 246]] // red-500 green-500 blue-500

// maskable: full-bleed background, art within the safe 80% circle
function draw(size, { fullBleed }) {
  const radius = fullBleed ? 0 : size * 0.18
  const inRounded = (x, y) => {
    const cx = Math.max(radius, Math.min(size - radius, x + 0.5))
    const cy = Math.max(radius, Math.min(size - radius, y + 0.5))
    return (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= radius ** 2
  }
  const pad = fullBleed ? size * 0.22 : size * 0.16
  const gap = size * 0.05
  const barW = (size - pad * 2 - gap * 2) / 3
  const heights = [0.55, 0.85, 0.7]
  return png(size, (x, y) => {
    if (!inRounded(x, y)) return [0, 0, 0, 0]
    for (let i = 0; i < 3; i++) {
      const x0 = pad + i * (barW + gap)
      const top = size - pad - (size - pad * 2) * heights[i]
      if (x >= x0 && x < x0 + barW && y >= top && y < size - pad) return [...BARS[i], 255]
    }
    return [...BG, 255]
  })
}

for (const size of [192, 512]) {
  writeFileSync(`${OUT}/pwa-${size}.png`, draw(size, { fullBleed: false }))
  writeFileSync(`${OUT}/pwa-maskable-${size}.png`, draw(size, { fullBleed: true }))
}
writeFileSync(`${OUT}/apple-touch-icon.png`, draw(180, { fullBleed: true }))
writeFileSync(`${OUT}/favicon.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="12" fill="#1f2937"/>
<rect x="10" y="30" width="12" height="24" fill="#ef4444"/>
<rect x="26" y="16" width="12" height="38" fill="#22c55e"/>
<rect x="42" y="23" width="12" height="31" fill="#3b82f6"/>
</svg>`)
console.log('icons written to', OUT)
