import Link from 'next/link'
import { galleryHref } from '@/lib/catalog'

export default function Pagination({
  page,
  totalPages,
  search,
}: {
  page: number
  totalPages: number
  search: string
}) {
  return (
    <nav aria-label="Pages" className="grid grid-cols-3 items-center py-14 sm:py-20">
      {page > 1 && (
        <Link
          href={galleryHref(page - 1, search)}
          rel="prev"
          className="button-line justify-self-start"
        >
          Previous
        </Link>
      )}
      <p className="col-start-2 text-center font-mono text-muted">
        Page <span className="text-accent">{page}</span> of {totalPages}
      </p>
      {page < totalPages && (
        <Link
          href={galleryHref(page + 1, search)}
          rel="next"
          className="button-line col-start-3 justify-self-end"
        >
          Next
        </Link>
      )}
    </nav>
  )
}
