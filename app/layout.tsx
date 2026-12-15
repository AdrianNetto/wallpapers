import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'
import { Analytics } from '@vercel/analytics/next'
import { wallpapersPromise } from '@/data/wallpapers'
import { socialMetadata } from '@/lib/catalog'

const mincho = localFont({
  src: './fonts/shippori-mincho-b1-latin-500.woff2',
  weight: '500',
  variable: '--font-mincho',
  fallback: ['Georgia', 'serif'],
  adjustFontFallback: 'Times New Roman',
})

const code = localFont({
  src: './fonts/mplus-1-code-latin-400.woff2',
  weight: '400',
  variable: '--font-code',
  fallback: ['ui-monospace', 'monospace'],
  adjustFontFallback: false,
})

export const viewport: Viewport = { themeColor: '#e9e7e2' }

export async function generateMetadata(): Promise<Metadata> {
  const wallpapers = await wallpapersPromise
  const title = 'Wallpapers'
  const description = `${wallpapers.length} anime and illustration wallpapers, numbered and ready to download in full resolution.`

  return {
    title: { default: title, template: `%s | ${title}` },
    description,
    ...socialMetadata(title, description, wallpapers[0]),
  }
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${mincho.variable} ${code.variable}`}>
      <body className="antialiased">
        <div className="mx-auto max-w-[120rem] px-4 sm:px-6 lg:px-8">
          {children}
        </div>
        <Analytics />
      </body>
    </html>
  )
}
