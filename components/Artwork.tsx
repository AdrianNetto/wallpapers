import type { ImageProps } from 'next/image'
import FadeImage from '@/components/FadeImage'
import { altText, aspectRatio } from '@/lib/catalog'
import type { Wallpaper } from '@/types/next'

type Props = {
  wallpaper: Wallpaper
  className?: string
  /** Fill the box given by CSS instead of keeping the wallpaper's proportions */
  crop?: boolean
} & Pick<ImageProps, 'sizes' | 'preload'>

/** A wallpaper over its blurred preview, in a box that reserves its space. */
export default function Artwork({
  wallpaper,
  className = '',
  crop = false,
  ...image
}: Props) {
  return (
    <div
      className={`artwork ${className}`}
      style={{
        aspectRatio: crop ? undefined : aspectRatio(wallpaper),
        backgroundImage: wallpaper.blur && `url(${wallpaper.blur})`,
      }}
    >
      <FadeImage
        key={wallpaper.id}
        src={wallpaper.url}
        alt={altText(wallpaper.id)}
        fill
        className="object-cover"
        {...image}
      />
    </div>
  )
}
