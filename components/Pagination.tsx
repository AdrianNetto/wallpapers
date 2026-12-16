import Link from 'next/link'

export default function Pagination({
  page,
  totalPages,
  href,
}: {
  page: number
  totalPages: number
  href: (page: number) => string
}) {
  return (
    <nav aria-label="Pages" className="grid grid-cols-3 items-center py-14 sm:py-20">
      {page > 1 && (
        <Link
          href={href(page - 1)}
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
          href={href(page + 1)}
          rel="next"
          className="button-line col-start-3 justify-self-end"
        >
          Next
        </Link>
      )}
    </nav>
  )
}
