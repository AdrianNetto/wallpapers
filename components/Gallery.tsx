import { ViewTransition, type CSSProperties } from 'react'
import Link from 'next/link'
import Artwork from '@/components/Artwork'
import DownloadButton from '@/components/DownloadButton'
import Reveal from '@/components/Reveal'
import { aspectRatio, catalogNumber, justify, resolutionLabel } from '@/lib/catalog'
import type { Wallpaper } from '@/types/next'

// Images per row at each width. All of them add up to a full page of 24.
const TABLET = [2]
const LAPTOP = [3]
const DESKTOP = [3, 4]

const vw = (share: number) => `${Math.ceil(share * 100)}vw`

export default function Gallery({ wallpapers }: { wallpapers: Wallpaper[] }) {
  const ratios = wallpapers.map(aspectRatio)
  const tablet = justify(ratios, TABLET)
  const laptop = justify(ratios, LAPTOP)
  const desktop = justify(ratios, DESKTOP)

  return (
    <Reveal className="gallery">
      {wallpapers.map((wallpaper, i) => (
        <li
          key={wallpaper.id}
          className="tile"
          style={
            {
              '--tablet': tablet[i].share,
              '--tablet-n': tablet[i].count,
              '--laptop': laptop[i].share,
              '--laptop-n': laptop[i].count,
              '--desktop': desktop[i].share,
              '--desktop-n': desktop[i].count,
            } as CSSProperties
          }
        >
          <Link href={`/wallpaper/${wallpaper.id}`} className="block">
            <ViewTransition name={`wallpaper-${wallpaper.id}`} share="morph" default="none">
              <Artwork
                wallpaper={wallpaper}
                sizes={`(min-width: 1200px) ${vw(desktop[i].share)}, (min-width: 900px) ${vw(laptop[i].share)}, (min-width: 600px) ${vw(tablet[i].share)}, 100vw`}
              />
            </ViewTransition>
          </Link>
          <div className="tile-caption">
            <p className="font-mono text-[0.8125rem] leading-5">
              <span aria-hidden="true">{catalogNumber(wallpaper.id)}</span>
              <span className="block text-ink/70">{resolutionLabel(wallpaper)}</span>
            </p>
            <DownloadButton wallpaper={{ id: wallpaper.id, url: wallpaper.url }} compact />
          </div>
        </li>
      ))}
    </Reveal>
  )
}
