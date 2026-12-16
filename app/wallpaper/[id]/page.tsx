import { ViewTransition, type CSSProperties } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Artwork from '@/components/Artwork'
import Header from '@/components/Header'
import InfoPanel from '@/components/InfoPanel'
import KeyboardNav from '@/components/KeyboardNav'
import { wallpapersPromise } from '@/data/wallpapers'
import {
  ITEMS_PER_PAGE,
  altText,
  aspectRatio,
  catalogNumber,
  galleryHref,
  socialMetadata,
} from '@/lib/catalog'

type Props = { params: Promise<{ id: string }> }

const wallpaperHref = (wallpaper?: { id: string }) =>
  wallpaper && `/wallpaper/${wallpaper.id}`

export async function generateStaticParams() {
  const wallpapers = await wallpapersPromise
  return wallpapers.map((wallpaper) => ({
    id: wallpaper.id,
  }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const wallpaper = (await wallpapersPromise).find((wp) => wp.id === id)
  if (!wallpaper) return { title: 'Not found' }

  const title = catalogNumber(id)
  const size =
    wallpaper.width && wallpaper.height
      ? ` at ${wallpaper.width} × ${wallpaper.height} pixels`
      : ''
  const description = `${altText(id)}, ready to download${size}.`
  return { title, description, ...socialMetadata(title, description, wallpaper) }
}

export default async function WallpaperDetail({ params }: Props) {
  const { id } = await params
  const wallpapers = await wallpapersPromise
  const index = wallpapers.findIndex((wp) => wp.id === id)
  if (index === -1) notFound()

  const wallpaper = wallpapers[index]
  const previous = wallpapers[index - 1]
  const next = wallpapers[index + 1]
  const ratio = aspectRatio(wallpaper)
  const back = galleryHref(Math.floor(index / ITEMS_PER_PAGE) + 1)

  return (
    <>
      <KeyboardNav
        previous={wallpaperHref(previous)}
        next={wallpaperHref(next)}
        back={back}
      />
      <Header />
      <ViewTransition key={id} enter="page" exit="page" default="none">
        <main className="detail" style={{ '--ratio': ratio } as CSSProperties}>
          {wallpaper.blur && (
            <div aria-hidden="true" className="ambient">
              <div style={{ backgroundImage: `url(${wallpaper.blur})` }} />
            </div>
          )}
          <div className="stage">
            <ViewTransition name={`wallpaper-${id}`} share="morph" default="none">
              <Artwork
                wallpaper={wallpaper}
                preload
                className="stage-art"
                sizes={`(min-width: 1024px) min(calc(100vw - 28rem), ${Math.ceil(ratio * 100)}vh), 100vw`}
              />
            </ViewTransition>
          </div>
          <InfoPanel wallpaper={wallpaper} previous={previous} next={next} back={back} />
        </main>
      </ViewTransition>
    </>
  )
}
