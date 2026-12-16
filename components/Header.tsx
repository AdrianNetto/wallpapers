import Link from 'next/link'
import SearchInput from '@/components/SearchInput'
import StickyHeader from '@/components/StickyHeader'

export default function Header({ search = '' }: { search?: string }) {
  return (
    <StickyHeader>
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <Link href="/" className="wordmark">
          Wallpapers
        </Link>
        <SearchInput search={search} />
      </div>
    </StickyHeader>
  )
}
