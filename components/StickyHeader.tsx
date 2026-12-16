'use client'

import { useEffect, useState, type ReactNode } from 'react'

/** Transparent at the top of the page, with a backdrop and hairline once scrolled. */
export default function StickyHeader({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <header className="site-header" data-scrolled={scrolled}>
      {children}
    </header>
  )
}
