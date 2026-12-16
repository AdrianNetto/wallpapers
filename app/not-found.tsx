import Link from 'next/link'
import Header from '@/components/Header'

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="wrap py-20">
        <h1 className="title text-4xl sm:text-5xl">
          This page does not exist
        </h1>
        <p className="mt-5 mb-8 text-base text-muted">
          Check the number, or look through the whole collection.
        </p>
        <Link href="/" className="button-line">
          Browse wallpapers
        </Link>
      </main>
    </>
  )
}
