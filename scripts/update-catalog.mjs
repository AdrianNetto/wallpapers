// Measures wallpapers that are missing from data/catalog.json: pixel size, five
// dominant colors and a tiny blurred preview. The GitHub API reports none of these.
// Usage: node scripts/update-catalog.mjs
// Uses the copy of sharp that ships with Next.js, so nothing needs installing.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const sharp = createRequire(require.resolve('next/package.json'))('sharp')

const OUTPUT = new URL('../data/catalog.json', import.meta.url)
const LIST_URL =
  'https://api.github.com/repos/kitsunebishi/Wallpapers/contents/images'
const CONCURRENCY = 6
const COLORS = 5

const distance = (a, b) =>
  (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2

/** Plain k-means, seeded with the pixels farthest apart so accents survive. */
function dominantColors(pixels) {
  let centers = [pixels[pixels.length >> 1]]
  while (centers.length < COLORS) {
    let best = pixels[0]
    let bestScore = -1
    for (const pixel of pixels) {
      const score = Math.min(...centers.map((center) => distance(pixel, center)))
      if (score > bestScore) [best, bestScore] = [pixel, score]
    }
    centers.push(best)
  }

  let groups = []
  for (let step = 0; step < 12; step++) {
    groups = centers.map(() => [])
    for (const pixel of pixels) {
      let nearest = 0
      centers.forEach((center, i) => {
        if (distance(pixel, center) < distance(pixel, centers[nearest])) nearest = i
      })
      groups[nearest].push(pixel)
    }
    centers = centers.map((center, i) =>
      groups[i].length
        ? [0, 1, 2].map((c) => groups[i].reduce((sum, p) => sum + p[c], 0) / groups[i].length)
        : center
    )
  }

  return centers
    .map((center, i) => ({ center, count: groups[i].length }))
    .sort((a, b) => b.count - a.count)
    .map(
      ({ center }) =>
        '#' + center.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')
    )
}

async function measure(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const image = sharp(Buffer.from(await response.arrayBuffer())).rotate()
  const small = await image
    .resize(64, 64, { fit: 'inside' })
    .flatten({ background: '#000' })
    .toColourspace('srgb')
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const pixels = []
  for (let i = 0; i < small.data.length; i += small.info.channels) {
    pixels.push([small.data[i], small.data[i + 1], small.data[i + 2]])
  }
  const blur = await sharp(small.data, { raw: small.info })
    .resize(16, 16, { fit: 'inside' })
    .webp({ quality: 40 })
    .toBuffer()
  const { width, height, orientation = 1 } = await image.metadata()
  return {
    size: orientation >= 5 ? [height, width] : [width, height],
    colors: dominantColors(pixels),
    blur: blur.toString('base64'),
  }
}

const token = process.env.GITHUB_TOKEN
const response = await fetch(LIST_URL, {
  headers: token ? { Authorization: `Bearer ${token}` } : {},
})
if (!response.ok) throw new Error(`Failed to list wallpapers (${response.status})`)
const files = (await response.json()).filter((file) => /\.(png|jpe?g)$/i.test(file.name))

const catalog = existsSync(OUTPUT) ? JSON.parse(readFileSync(OUTPUT, 'utf8')) : {}
const pending = files.filter((file) => !catalog[file.name])
console.log(`${files.length} wallpapers, ${pending.length} to measure`)

await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    for (let file = pending.shift(); file; file = pending.shift()) {
      try {
        catalog[file.name] = await measure(file.download_url)
      } catch (error) {
        console.error(`${file.name}: ${error.message}`)
        process.exitCode = 1
      }
    }
  })
)

const lines = files
  .filter((file) => catalog[file.name])
  .map((file) => `  ${JSON.stringify(file.name)}: ${JSON.stringify(catalog[file.name])}`)
writeFileSync(OUTPUT, `{\n${lines.join(',\n')}\n}\n`)
console.log(`Saved ${lines.length} entries`)
