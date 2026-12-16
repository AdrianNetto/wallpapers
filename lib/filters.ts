import type { Wallpaper } from '@/types/next'

export const COLORS = [
  { id: 'red', label: 'Red', hex: '#b23a3a' },
  { id: 'orange', label: 'Orange', hex: '#c9783a' },
  { id: 'yellow', label: 'Yellow', hex: '#cdb04a' },
  { id: 'green', label: 'Green', hex: '#5b8a55' },
  { id: 'teal', label: 'Teal', hex: '#3f8f8f' },
  { id: 'blue', label: 'Blue', hex: '#3f6fae' },
  { id: 'purple', label: 'Purple', hex: '#7a58a6' },
  { id: 'pink', label: 'Pink', hex: '#c4658f' },
] as const

export const SHAPES = [
  { id: 'ultrawide', label: 'Ultrawide' },
  { id: 'widescreen', label: 'Widescreen' },
] as const

export const SIZES = [
  { id: '4k', label: '4K and up' },
  { id: '1440p', label: '1440p and up' },
] as const

export type Color = (typeof COLORS)[number]['id']
export type Shape = (typeof SHAPES)[number]['id']
export type Size = (typeof SIZES)[number]['id']
export type Filters = { color?: Color; shape?: Shape; size?: Size }

const has = (list: readonly { id: string }[], value: unknown) =>
  typeof value === 'string' && list.some((item) => item.id === value)

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

/** Reads filters from query parameters, ignoring unknown values. */
export function parseFilters(
  params: Record<string, string | string[] | undefined>
): Filters {
  const filters: Filters = {}
  const get = (key: string) =>
    Object.hasOwn(params, key) ? first(params[key]) : undefined
  const color = get('color')
  const shape = get('shape')
  const size = get('size')
  if (has(COLORS, color)) filters.color = color as Color
  if (has(SHAPES, shape)) filters.shape = shape as Shape
  if (has(SIZES, size)) filters.size = size as Size
  return filters
}

// Hue ranges in degrees; each family owns the hues up to the next boundary.
const HUE_BOUNDS: [number, Color][] = [
  [15, 'red'],
  [45, 'orange'],
  [70, 'yellow'],
  [165, 'green'],
  [195, 'teal'],
  [255, 'blue'],
  [295, 'purple'],
  [340, 'pink'],
  [360, 'red'],
]

/** Color family of a hex color, or undefined when it is too gray, dark or light. */
export function colorFamily(hex: string): Color | undefined {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return undefined
  const n = parseInt(m[1], 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min
  const l = (max + min) / 2
  if (l < 0.15 || l > 0.9) return undefined
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  if (s < MIN_SATURATION) return undefined

  let h: number
  if (max === r) h = ((g - b) / d + 6) % 6
  else if (max === g) h = (b - r) / d + 2
  else h = (r - g) / d + 4
  h *= 60

  // Skin tones, browns and beiges sit in the warm hues with muted color.
  if (
    h >= 10 &&
    h < 60 &&
    (s < WARM_SATURATION || l < WARM_LIGHTNESS || l > WARM_MAX_LIGHTNESS)
  )
    return undefined

  return HUE_BOUNDS.find(([max]) => h < max)?.[1]
}

const MIN_SATURATION = 0.2
const WARM_SATURATION = 0.5
const WARM_LIGHTNESS = 0.3
const WARM_MAX_LIGHTNESS = 0.8

const SHAPE_TESTS: Record<Shape, (ratio: number) => boolean> = {
  ultrawide: (r) => r >= 2,
  widescreen: (r) => r >= 1.7 && r < 2,
}

const SIZE_MIN: Record<Size, number> = { '4k': 3840, '1440p': 2560 }

function matches(w: Wallpaper, filters: Filters) {
  const { width, height } = w
  if (filters.color) {
    const family = filters.color
    if (!w.colors?.some((c) => colorFamily(c) === family)) return false
  }
  if (filters.shape) {
    if (!width || !height) return false
    if (!SHAPE_TESTS[filters.shape](width / height)) return false
  }
  if (filters.size) {
    if (!width || !height) return false
    if (Math.max(width, height) < SIZE_MIN[filters.size]) return false
  }
  return true
}

/** Wallpapers that match every filter, in their original order. */
export function applyFilters(
  wallpapers: Wallpaper[],
  filters: Filters
): Wallpaper[] {
  return wallpapers.filter((w) => matches(w, filters))
}
