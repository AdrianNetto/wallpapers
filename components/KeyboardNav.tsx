'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

/** Left and right arrows change wallpaper, Esc returns to the gallery. */
export default function KeyboardNav({
  previous,
  next,
  back,
}: {
  previous?: string
  next?: string
  back: string
}) {
  const router = useRouter()

  useEffect(() => {
    const targets: Record<string, string | undefined> = {
      ArrowLeft: previous,
      ArrowRight: next,
      Escape: back,
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) return
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.target instanceof HTMLInputElement) return

      const href = targets[event.key]
      if (href) router.push(href)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [router, previous, next, back])

  return null
}
