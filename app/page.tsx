import Link from 'next/link'
import ContactSheet from '@/components/ContactSheet'
import Header from '@/components/Header'
import Pagination from '@/components/Pagination'
import { wallpapersPromise } from '@/data/wallpapers'
import { ITEMS_PER_PAGE } from '@/lib/catalog'

type Param = string | string[] | undefined

const first = (value: Param) => (Array.isArray(value) ? value[0] : value) ?? ''

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ page?: Param; search?: Param }>
}) {
  const params = await searchParams
  const search = first(params.search).trim()
  // Accept the number as printed in the captions, e.g. "No. 0042"
  const query = search.replace(/^no\.?\s*/i, '')

  const wallpapers = await wallpapersPromise
  const matches = query
    ? wallpapers.filter((wallpaper) => wallpaper.id.includes(query))
    : wallpapers

  const totalPages = Math.max(1, Math.ceil(matches.length / ITEMS_PER_PAGE))
  const requested = Math.trunc(Number(first(params.page))) || 1
  const page = Math.min(Math.max(requested, 1), totalPages)
  const visible = matches.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  return (
    <>
      <Header isHome search={search} />
      <main>
        {search && (
          <p className="pb-5">
            {matches.length === 0
              ? `No wallpaper matches “${search}”. Numbers run from 0000 to ${String(wallpapers.length - 1).padStart(4, '0')}.`
              : `${matches.length} ${matches.length === 1 ? 'match' : 'matches'} for “${search}”.`}{' '}
            <Link href="/" className="text-link">
              Show all
            </Link>
          </p>
        )}
        <ContactSheet key={`${page}-${search}`} wallpapers={visible} />
        {totalPages > 1 && (
          <Pagination page={page} totalPages={totalPages} search={search} />
        )}
      </main>
    </>
  )
}
