// Prepares wallpapers that are new upstream, so that nothing is resized on demand:
// - a WebP thumbnail and a WebP preview in public/wallpapers/<width>/
// - pixel size, five dominant colors and a tiny blurred preview in data/catalog.json
// Everything is keyed by the Git hash of the original, which survives renames and
// changes with the content. Wallpapers that are already done are skipped.
// Usage: node scripts/update-catalog.mjs
// Uses the copy of sharp that ships with Next.js, so nothing needs installing.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const sharp = createRequire(require.resolve('next/package.json'))('sharp')

const OUTPUT = new URL('../data/catalog.json', import.meta.url)
const IMAGES = new URL('../public/wallpapers/', import.meta.url)
// The widths are also in data/wallpapers.ts
const VARIANTS = [
  { width: 600, quality: 75 },
  { width: 1600, quality: 80 },
]
const LIST_URL =
  'https://api.github.com/repos/kitsunebishi/Wallpapers/contents/images'
const CONCURRENCY = 6
const COLORS = 5
const ATTEMPTS = 3

const variantFile = (sha, width) => new URL(`${width}/${sha}.webp`, IMAGES)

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

async function download(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      return Buffer.from(await response.arrayBuffer())
    } catch (error) {
      if (attempt === ATTEMPTS) throw error
      await new Promise((resolve) => setTimeout(resolve, 2000 * attempt))
    }
  }
}

async function resize(original, sha) {
  for (const { width, quality } of VARIANTS) {
    const file = variantFile(sha, width)
    if (existsSync(file)) continue
    const resized = await sharp(original)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality })
      .toBuffer()
    writeFileSync(file, resized)
  }
}

async function measure(original) {
  const image = sharp(original).rotate()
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
const isDone = ({ sha }) =>
  catalog[sha] && VARIANTS.every(({ width }) => existsSync(variantFile(sha, width)))
const pending = files.filter((file) => !isDone(file))
console.log(`${files.length} wallpapers, ${pending.length} to prepare`)

for (const { width } of VARIANTS) {
  mkdirSync(new URL(`${width}/`, IMAGES), { recursive: true })
}

/** Called after every wallpaper, so an interrupted run continues where it stopped. */
function save() {
  // Some wallpapers are listed twice under different names
  const lines = [...new Set(files.map((file) => file.sha))]
    .filter((sha) => catalog[sha])
    .map((sha) => `  ${JSON.stringify(sha)}: ${JSON.stringify(catalog[sha])}`)
  writeFileSync(OUTPUT, `{\n${lines.join(',\n')}\n}\n`)
  return lines.length
}

await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    for (let file = pending.shift(); file; file = pending.shift()) {
      try {
        const original = await download(file.download_url)
        await resize(original, file.sha)
        catalog[file.sha] ??= await measure(original)
        save()
      } catch (error) {
        console.error(`${file.name}: ${error.message}`)
        process.exitCode = 1
      }
    }
  })
)

console.log(`Saved ${save()} entries`)
