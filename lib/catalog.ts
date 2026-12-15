import type { Metadata } from 'next'
import type { Wallpaper } from '@/types/next'

export const ITEMS_PER_PAGE = 24

const DEFAULT_RATIO = 16 / 9
const OG_WIDTH = 1200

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

export function galleryHref(page: number, search = '') {
  const params = new URLSearchParams()
  if (page > 1) params.set('page', String(page))
  if (search) params.set('search', search)
  const query = params.toString()
  return query ? `/?${query}` : '/'
}

/**
 * Share of the row each image takes when `columns` images sit side by side at
 * equal height. A short last row keeps normal-sized images instead of stretching.
 */
export function rowShares(ratios: number[], columns: number) {
  return ratios.map((ratio, i) => {
    const start = i - (i % columns)
    const row = ratios.slice(start, start + columns)
    const missing = columns - row.length
    const total = row.reduce((sum, r) => sum + r, missing * DEFAULT_RATIO)
    // Rounded down so a full row never overflows and wraps.
    return Math.floor((ratio / total) * 10000) / 10000
  })
}

/** Open Graph and Twitter tags, using a resized copy of the wallpaper. */
export function socialMetadata(
  title: string,
  description: string,
  wallpaper: Wallpaper
): Pick<Metadata, 'openGraph' | 'twitter'> {
  const image = {
    url: `/_next/image?url=${encodeURIComponent(wallpaper.url)}&w=${OG_WIDTH}&q=75`,
    width: OG_WIDTH,
    height: Math.round(OG_WIDTH / aspectRatio(wallpaper)),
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
