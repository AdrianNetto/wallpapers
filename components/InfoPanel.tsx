import Link from 'next/link'
import Artwork from '@/components/Artwork'
import DownloadButton from '@/components/DownloadButton'
import {
  catalogNumber,
  ratioLabel,
  resolutionLabel,
  sizeLabel,
} from '@/lib/catalog'
import { COLORS, colorFamily } from '@/lib/filters'
import type { Wallpaper } from '@/types/next'

function Neighbor({
  wallpaper,
  rel,
}: {
  wallpaper?: Wallpaper
  rel: 'prev' | 'next'
}) {
  if (!wallpaper) return <div />
  const label = rel === 'prev' ? 'Previous' : 'Next'
  return (
    <Link
      href={`/wallpaper/${wallpaper.id}`}
      rel={rel}
      aria-keyshortcuts={rel === 'prev' ? 'ArrowLeft' : 'ArrowRight'}
      aria-label={`${label}: ${catalogNumber(wallpaper.id)}`}
      className="group block"
    >
      <Artwork
        wallpaper={wallpaper}
        crop
        sizes="(min-width: 1024px) 160px, 45vw"
        className="neighbor"
      />
      <span className="mt-2 block text-[0.8125rem] leading-5">
        <span className="block transition-colors group-hover:text-accent">
          {label}
        </span>
        <span className="block font-mono text-muted">
          {catalogNumber(wallpaper.id)}
        </span>
      </span>
    </Link>
  )
}

export default function InfoPanel({
  wallpaper,
  previous,
  next,
  back,
}: {
  wallpaper: Wallpaper
  previous?: Wallpaper
  next?: Wallpaper
  back: string
}) {
  const facts = [
    ['Resolution', resolutionLabel(wallpaper)],
    ['Aspect ratio', wallpaper.width && ratioLabel(wallpaper)],
    ['Format', wallpaper.format],
    ['File size', sizeLabel(wallpaper.bytes)],
  ].filter(([, value]) => value)

  return (
    <div className="panel">
      <div>
        <Link
          href={back}
          aria-keyshortcuts="Escape"
          className="-my-2 inline-block py-2 text-muted transition-colors hover:text-ink"
        >
          Back to gallery
        </Link>
        <h1 className="title mt-4 text-5xl leading-none">
          {catalogNumber(wallpaper.id)}
        </h1>
      </div>

      <dl className="divide-y divide-line border-y border-line">
        {facts.map(([name, value]) => (
          <div
            key={name}
            className="flex items-baseline justify-between gap-4 py-3"
          >
            <dt className="label">{name}</dt>
            <dd className="font-mono text-[0.8125rem]">{value}</dd>
          </div>
        ))}
      </dl>

      {wallpaper.colors && (
        <ul aria-label="Dominant colors" className="flex gap-1.5">
          {wallpaper.colors.map((color, i) => {
            const family = colorFamily(color)
            const label = COLORS.find(
              (c) => c.id === family
            )?.label.toLowerCase()
            if (!family) {
              return (
                <li
                  key={i}
                  title={color}
                  className="swatch"
                  style={{ backgroundColor: color }}
                >
                  <span className="sr-only">{color}</span>
                </li>
              )
            }
            return (
              <li key={i} className="flex flex-1">
                <Link
                  href={`/?color=${family}`}
                  title={`More ${label} wallpapers`}
                  aria-label={`More ${label} wallpapers`}
                  className="swatch swatch-link"
                  style={{ backgroundColor: color }}
                />
              </li>
            )
          })}
        </ul>
      )}

      <div className="flex flex-col gap-3">
        <DownloadButton wallpaper={{ id: wallpaper.id, url: wallpaper.url }} />
        <a
          href={wallpaper.url}
          target="_blank"
          rel="noopener"
          className="button-line"
        >
          Open original
        </a>
      </div>

      <nav aria-label="Wallpapers" className="grid grid-cols-2 gap-3">
        <Neighbor wallpaper={previous} rel="prev" />
        <Neighbor wallpaper={next} rel="next" />
      </nav>

      <p className="shortcuts">
        <span>
          <kbd>←</kbd> <kbd>→</kbd> Browse
        </span>
        <span>
          <kbd>D</kbd> Download
        </span>
        <span>
          <kbd>Esc</kbd> Gallery
        </span>
      </p>
    </div>
  )
}
