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
    <nav aria-label="Pages" className="flex items-baseline gap-6 py-10 sm:py-14">
      {page > 1 && (
        <Link href={galleryHref(page - 1, search)} rel="prev" className="text-link py-2">
          Previous
        </Link>
      )}
      <span>
        Page {page} of {totalPages}
      </span>
      {page < totalPages && (
        <Link href={galleryHref(page + 1, search)} rel="next" className="text-link py-2">
          Next
        </Link>
      )}
    </nav>
  )
}
