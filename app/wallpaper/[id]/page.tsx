import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import DownloadButton from '@/components/DownloadButton'
import FadeImage from '@/components/FadeImage'
import Header from '@/components/Header'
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
  const ratio = aspectRatio(wallpaper)
  const previous = wallpaperHref(wallpapers[index - 1])
  const next = wallpaperHref(wallpapers[index + 1])
  const back = galleryHref(Math.floor(index / ITEMS_PER_PAGE) + 1)

  return (
    <>
      <KeyboardNav previous={previous} next={next} back={back} />
      <Header />
      <main className="pb-10" style={{ '--ratio': ratio } as CSSProperties}>
        <div className="print print-large relative" style={{ aspectRatio: ratio }}>
          <FadeImage
            key={id}
            src={wallpaper.url}
            alt={altText(id)}
            fill
            priority
            className="object-contain"
            sizes={`min(100vw, ${Math.ceil(ratio * 100)}vh)`}
          />
        </div>
        <div className="print-caption flex flex-col gap-x-10 gap-y-2 pt-3 sm:flex-row sm:items-baseline">
          <div className="flex items-baseline gap-x-6">
            <h1 className="font-mono text-base">{catalogNumber(id)}</h1>
            {wallpaper.width && wallpaper.height && (
              <p className="text-muted">
                {wallpaper.width} × {wallpaper.height}
              </p>
            )}
          </div>
          <DownloadButton wallpaper={wallpaper} />
          <nav aria-label="Wallpapers" className="flex gap-x-6 sm:ml-auto">
            {previous && (
              <Link href={previous} rel="prev" aria-keyshortcuts="ArrowLeft" className="text-link py-2">
                Previous
              </Link>
            )}
            {next && (
              <Link href={next} rel="next" aria-keyshortcuts="ArrowRight" className="text-link py-2">
                Next
              </Link>
            )}
            <Link href={back} aria-keyshortcuts="Escape" className="text-link py-2">
              Back to gallery
            </Link>
          </nav>
        </div>
      </main>
    </>
  )
}
