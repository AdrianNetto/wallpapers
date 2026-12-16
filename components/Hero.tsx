import Link from 'next/link'
import Artwork from '@/components/Artwork'
import { catalogNumber } from '@/lib/catalog'
import type { Wallpaper } from '@/types/next'

export default function Hero({ wallpaper, total }: { wallpaper: Wallpaper; total: number }) {
  return (
    <section className="hero">
      <Artwork wallpaper={wallpaper} crop preload sizes="100vw" className="hero-art" />
      <div className="hero-shade" />
      <div className="wrap relative flex flex-wrap items-end justify-between gap-x-12 gap-y-6 pb-10 sm:pb-14">
        <div>
          <h1 className="display">Wallpaper Collection</h1>
          <p className="mt-4 text-base text-ink/80">{total} wallpapers</p>
        </div>
        <Link href={`/wallpaper/${wallpaper.id}`} className="group block py-1">
          <span className="label block text-ink/80">Pick of the day</span>
          <span className="mt-1 block font-mono text-accent underline decoration-transparent transition-colors group-hover:decoration-accent">
            {catalogNumber(wallpaper.id)}
          </span>
        </Link>
      </div>
    </section>
  )
}
