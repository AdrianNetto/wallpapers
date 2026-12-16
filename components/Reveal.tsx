'use client'

import { useEffect, useRef, type ReactNode } from 'react'

const STAGGER = 70

/**
 * List whose items fade up as they scroll into view. Only items below the fold are
 * hidden, and only once this runs, so nothing depends on JavaScript to be visible.
 */
export default function Reveal({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const items = [...(list.current?.children ?? [])] as HTMLElement[]
    const observer = new IntersectionObserver((entries) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach(({ target }, i) => {
          const item = target as HTMLElement
          item.style.transitionDelay = `${i * STAGGER}ms`
          item.dataset.reveal = 'shown'
          observer.unobserve(item)
        })
    })

    for (const item of items) {
      if (item.getBoundingClientRect().top < window.innerHeight) continue
      item.dataset.reveal = 'waiting'
      observer.observe(item)
    }
    return () => {
      observer.disconnect()
      items.forEach((item) => delete item.dataset.reveal)
    }
  }, [])

  return (
    <ul ref={list} className={className}>
      {children}
    </ul>
  )
}
