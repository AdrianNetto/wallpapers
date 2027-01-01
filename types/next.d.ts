declare module 'next' {
  interface PageProps {
    params: Record<string, string>
    searchParams: Record<string, string | string[] | undefined>
  }
}

export interface Wallpaper {
  id: string
  /** The original file, only for downloads */
  url: string
  /** WebP, 600 pixels wide */
  thumbnail: string
  /** WebP, 1600 pixels wide */
  preview: string
  /** File size in bytes */
  bytes: number
  /** File format, e.g. "PNG" */
  format: string
  // The rest comes from data/catalog.json and is missing for images not measured yet.
  width?: number
  height?: number
  /** Dominant colors as hex, most common first */
  colors?: string[]
  /** Tiny preview as a data URL, shown while the image loads */
  blur?: string
}
