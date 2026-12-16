'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { isShortcut } from '@/lib/shortcuts'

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
      const href = targets[event.key]
      if (href && !event.shiftKey && isShortcut(event)) router.push(href)
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [router, previous, next, back])

  return null
}
