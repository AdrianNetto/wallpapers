import { ViewTransition } from 'react'
import Link from 'next/link'
import FilterBar from '@/components/FilterBar'
import Gallery from '@/components/Gallery'
import Header from '@/components/Header'
import Hero from '@/components/Hero'
import Pagination from '@/components/Pagination'
import { getWallpapers } from '@/data/wallpapers'
import { ITEMS_PER_PAGE, galleryHref, pickOfTheDay } from '@/lib/catalog'
import { applyFilters, parseFilters } from '@/lib/filters'

type Param = string | string[] | undefined

const first = (value: Param) => (Array.isArray(value) ? value[0] : value) ?? ''

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, Param>>
}) {
  const params = await searchParams
  const search = first(params.search).trim()
  // Accept the number as printed in the captions, e.g. "No. 0042"
  const query = search.replace(/^no\.?\s*/i, '')
  // A search by number looks through everything, so it ignores the filters
  const filters = search ? {} : parseFilters(params)
  const filtered = Object.keys(filters).length > 0

  const wallpapers = await getWallpapers()
  const matches = query
    ? wallpapers.filter((wallpaper) => wallpaper.id.includes(query))
    : applyFilters(wallpapers, filters)

  const totalPages = Math.max(1, Math.ceil(matches.length / ITEMS_PER_PAGE))
  const requested = Math.trunc(Number(first(params.page))) || 1
  const page = Math.min(Math.max(requested, 1), totalPages)
  const visible = matches.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)
  const last = String(wallpapers.length - 1).padStart(4, '0')

  return (
    <>
      <Header search={search} />
      <ViewTransition key={galleryHref(page, { search, ...filters })} enter="page" exit="page" default="none">
        <main>
          {page === 1 && !search && !filtered ? (
            <Hero wallpaper={pickOfTheDay(wallpapers)} total={wallpapers.length} />
          ) : (
            <div className="wrap flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 pt-10 pb-8 sm:pt-14">
              <h1 className="title text-4xl sm:text-5xl">
                {search ? `Results for “${search}”` : 'Wallpaper Collection'}
              </h1>
              <p className="text-muted">
                {matches.length} {matches.length === 1 ? 'wallpaper' : 'wallpapers'}
                {search && (
                  <Link href="/" className="ml-5 text-accent hover:underline">
                    Show all
                  </Link>
                )}
              </p>
            </div>
          )}
          <div className="wrap pt-3">
            {!search && (
              <div className="pb-5">
                <FilterBar filters={filters} href={(next) => galleryHref(1, next)} />
              </div>
            )}
            {matches.length > 0 ? (
              <Gallery wallpapers={visible} />
            ) : (
              <p className="border-t border-line py-10 text-base text-muted">
                {filtered
                  ? 'No wallpaper matches these filters. Remove one to see more.'
                  : `No wallpaper has that number. Try one from 0000 to ${last}.`}
              </p>
            )}
            {totalPages > 1 ? (
              <Pagination
                page={page}
                totalPages={totalPages}
                href={(target) => galleryHref(target, { search, ...filters })}
              />
            ) : (
              <div className="h-20" />
            )}
          </div>
        </main>
      </ViewTransition>
    </>
  )
}
