import type { CSSProperties } from 'react'
import Link from 'next/link'
import FadeImage from '@/components/FadeImage'
import { altText, aspectRatio, catalogNumber, rowShares } from '@/lib/catalog'
import type { Wallpaper } from '@/types/next'

const FIRST_ROW = 4

const vw = (share: number) => `${Math.ceil(share * 100)}vw`

export default function ContactSheet({ wallpapers }: { wallpapers: Wallpaper[] }) {
  const ratios = wallpapers.map(aspectRatio)
  const two = rowShares(ratios, 2)
  const three = rowShares(ratios, 3)
  const four = rowShares(ratios, 4)

  return (
    <ul className="sheet">
      {wallpapers.map((wallpaper, i) => (
        <li
          key={wallpaper.id}
          style={
            {
              '--share-2': two[i],
              '--share-3': three[i],
              '--share-4': four[i],
            } as CSSProperties
          }
        >
          <Link href={`/wallpaper/${wallpaper.id}`} className="group block">
            <div className="print relative" style={{ aspectRatio: ratios[i] }}>
              <FadeImage
                src={wallpaper.url}
                alt={altText(wallpaper.id)}
                fill
                priority={i < FIRST_ROW}
                className="object-cover"
                sizes={`(min-width: 1200px) ${vw(four[i])}, (min-width: 900px) ${vw(three[i])}, (min-width: 600px) ${vw(two[i])}, 100vw`}
              />
            </div>
            <span
              aria-hidden="true"
              className="mt-1.5 inline-block text-[0.8125rem] text-muted group-hover:text-accent group-hover:underline group-focus-visible:text-accent"
            >
              {catalogNumber(wallpaper.id)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
