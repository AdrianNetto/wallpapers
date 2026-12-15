import Link from 'next/link'

export default function Header({
  isHome = false,
  search = '',
}: {
  isHome?: boolean
  search?: string
}) {
  const Wordmark = isHome ? 'h1' : 'p'

  return (
    <header className="flex items-baseline justify-between gap-6 py-5 sm:py-7">
      <Wordmark className="font-serif text-2xl leading-none first-letter:-mr-[0.07em] sm:text-3xl">
        <Link href="/">Wallpapers</Link>
      </Wordmark>
      <form action="/" method="get" role="search" className="w-40 sm:w-56">
        <label htmlFor="search" className="sr-only">
          Search by number
        </label>
        {/* 16px on phones, so iOS does not zoom in on focus */}
        <input
          key={search}
          id="search"
          type="search"
          name="search"
          enterKeyHint="search"
          autoComplete="off"
          placeholder="Search by number"
          defaultValue={search}
          className="w-full appearance-none rounded-none border-b border-muted bg-transparent py-1 text-base placeholder:text-sm placeholder:text-muted focus-visible:border-accent sm:text-sm"
        />
      </form>
    </header>
  )
}
