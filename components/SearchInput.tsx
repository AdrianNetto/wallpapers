'use client'

import Form from 'next/form'
import { useEffect, useRef } from 'react'
import { SearchIcon } from '@/components/icons'
import { isShortcut } from '@/lib/shortcuts'

export default function SearchInput({ search }: { search: string }) {
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== '/' || !isShortcut(event)) return
      event.preventDefault()
      input.current?.focus()
      input.current?.select()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <Form action="/" role="search" className="search">
      <SearchIcon />
      <label htmlFor="search" className="sr-only">
        Search by number
      </label>
      {/* 16px on phones, so iOS does not zoom in on focus */}
      <input
        key={search}
        ref={input}
        id="search"
        type="search"
        name="search"
        enterKeyHint="search"
        autoComplete="off"
        aria-keyshortcuts="/"
        placeholder="Search by number"
        defaultValue={search}
        onKeyDown={(event) => event.key === 'Escape' && event.currentTarget.blur()}
        className="w-full min-w-0 appearance-none bg-transparent text-base text-ink outline-none placeholder:text-sm placeholder:text-muted sm:text-sm"
      />
      <kbd aria-hidden="true">/</kbd>
    </Form>
  )
}
