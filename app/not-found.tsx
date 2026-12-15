import Link from 'next/link'
import Header from '@/components/Header'

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="py-10">
        <h1 className="text-3xl">This page does not exist</h1>
        <p className="mt-3">
          Check the number, or{' '}
          <Link href="/" className="text-link underline">
            browse all wallpapers
          </Link>
          .
        </p>
      </main>
    </>
  )
}
