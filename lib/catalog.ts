import type { Metadata } from 'next'
import type { Filters } from '@/lib/filters'
import type { Wallpaper } from '@/types/next'

export const ITEMS_PER_PAGE = 24

const DEFAULT_RATIO = 16 / 9
const PREVIEW_WIDTH = 1600

/** "00042" becomes "No. 0042" */
export function catalogNumber(id: string) {
  return `No. ${String(Number(id)).padStart(4, '0')}`
}

export function altText(id: string) {
  return `Wallpaper ${catalogNumber(id)}`
}

export function aspectRatio({ width, height }: Wallpaper) {
  return width && height ? width / height : DEFAULT_RATIO
}

export function galleryHref(page: number, options: Filters & { search?: string } = {}) {
  const params = new URLSearchParams()
  if (page > 1) params.set('page', String(page))
  for (const [name, value] of Object.entries(options)) {
    if (value) params.set(name, value)
  }
  const query = params.toString()
  return query ? `/?${query}` : '/'
}

const COMMON_RATIOS = [
  [1, 1], [5, 4], [4, 3], [3, 2], [16, 10], [16, 9], [2, 1], [21, 9], [32, 9],
]

/** "16:9" when close to a common format, otherwise "1.43:1" */
export function ratioLabel(wallpaper: Wallpaper) {
  const ratio = aspectRatio(wallpaper)
  const common = COMMON_RATIOS.find(([w, h]) => Math.abs(ratio / (w / h) - 1) < 0.025)
  return common ? common.join(':') : `${ratio.toFixed(2)}:1`
}

export function resolutionLabel({ width, height }: Wallpaper) {
  return width && height ? `${width} × ${height}` : undefined
}

export function sizeLabel(bytes: number) {
  return bytes < 1e6 ? `${Math.round(bytes / 1e3)} KB` : `${(bytes / 1e6).toFixed(1)} MB`
}

/** Large, wide and colorful enough to open the home page. */
function suitsHero(wallpaper: Wallpaper) {
  const { width = 0, colors = [] } = wallpaper
  const ratio = aspectRatio(wallpaper)
  if (width < 2560 || ratio < 1.7 || ratio > 2.5 || colors.length < 3) return false

  const main = colors
    .slice(0, 3)
    .map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)))
  const average = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length
  const colorfulness = average(main.map((rgb) => Math.max(...rgb) - Math.min(...rgb)))
  const lightness = average(main.flat())
  return colorfulness >= 40 && lightness >= 60 && lightness <= 150
}

/** The same wallpaper for everyone all day (UTC). */
export function pickOfTheDay(wallpapers: Wallpaper[]) {
  const suitable = wallpapers.filter(suitsHero)
  const candidates = suitable.length ? suitable : wallpapers
  const day = Math.floor(Date.now() / 86_400_000)
  // Steps by a prime so that neighbors in the catalog do not follow each other.
  return candidates[(day * 97) % candidates.length]
}

/**
 * Splits images into rows of equal height, cycling through `pattern` for the
 * number of images per row. Returns each image's share of its row's width. A short
 * last row keeps normal-sized images instead of stretching.
 */
export function justify(ratios: number[], pattern: number[]) {
  const cells: { count: number; share: number }[] = []
  for (let row = 0; cells.length < ratios.length; row++) {
    const count = pattern[row % pattern.length]
    const images = ratios.slice(cells.length, cells.length + count)
    const missing = count - images.length
    const total = images.reduce((sum, ratio) => sum + ratio, missing * DEFAULT_RATIO)
    for (const ratio of images) {
      // Rounded down so a full row never overflows and wraps.
      cells.push({ count, share: Math.floor((ratio / total) * 10000) / 10000 })
    }
  }
  return cells
}

/** Open Graph and Twitter tags, using the preview of the wallpaper. */
export function socialMetadata(
  title: string,
  description: string,
  wallpaper: Wallpaper
): Pick<Metadata, 'openGraph' | 'twitter'> {
  const width = Math.min(wallpaper.width ?? PREVIEW_WIDTH, PREVIEW_WIDTH)
  const image = {
    url: wallpaper.preview,
    width,
    height: Math.round(width / aspectRatio(wallpaper)),
    alt: altText(wallpaper.id),
  }
  return {
    openGraph: {
      title,
      description,
      siteName: 'Wallpapers',
      type: 'website',
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}
