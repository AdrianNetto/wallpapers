import type { Metadata, Viewport } from 'next'
import { Bodoni_Moda, Geist_Mono, Hanken_Grotesk } from 'next/font/google'
import './globals.css'
import { Analytics } from '@vercel/analytics/next'
import Footer from '@/components/Footer'
import { wallpapersPromise } from '@/data/wallpapers'
import { socialMetadata } from '@/lib/catalog'

const bodoni = Bodoni_Moda({
  subsets: ['latin'],
  axes: ['opsz'],
  variable: '--font-bodoni',
})

const hanken = Hanken_Grotesk({ subsets: ['latin'], variable: '--font-hanken' })

const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const viewport: Viewport = { themeColor: '#0b0a0a', colorScheme: 'dark' }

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
    <html lang="en" className={`${bodoni.variable} ${hanken.variable} ${geistMono.variable}`}>
      <body className="flex min-h-svh flex-col antialiased">
        {children}
        <Footer />
        <Analytics />
      </body>
    </html>
  )
}
