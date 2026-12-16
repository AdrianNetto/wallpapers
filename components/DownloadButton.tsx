'use client'

import { useEffect, useRef, useState } from 'react'
import { DownloadIcon } from '@/components/icons'
import { catalogNumber } from '@/lib/catalog'
import { isShortcut } from '@/lib/shortcuts'

type Status = 'idle' | 'downloading' | 'failed'

const LABELS: Record<Status, string> = {
  idle: 'Download HD',
  downloading: 'Downloading…',
  failed: 'Failed, try again',
}

type Props = {
  wallpaper: { id: string; url: string }
  /** Small icon-only version, for the gallery */
  compact?: boolean
}

export default function DownloadButton({ wallpaper, compact = false }: Props) {
  const button = useRef<HTMLButtonElement>(null)
  const [status, setStatus] = useState<Status>('idle')

  useEffect(() => {
    if (compact) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === 'd' && isShortcut(event)) button.current?.click()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [compact])

  async function handleDownload() {
    if (status === 'downloading') return
    setStatus('downloading')
    try {
      const response = await fetch(wallpaper.url)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const url = window.URL.createObjectURL(await response.blob())
      const a = document.createElement('a')
      a.href = url
      a.download = `wallpaper-${wallpaper.id}.${wallpaper.url.split('.').pop()}`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)
      setStatus('idle')
    } catch (error) {
      console.error('Download failed:', error)
      setStatus('failed')
    }
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleDownload}
        aria-label={`${LABELS[status]}: ${catalogNumber(wallpaper.id)}`}
        title={LABELS[status]}
        data-status={status}
        className="icon-button"
      >
        <DownloadIcon />
      </button>
    )
  }

  return (
    <button
      ref={button}
      type="button"
      onClick={handleDownload}
      aria-keyshortcuts="D"
      className="button-solid"
    >
      <DownloadIcon />
      <span aria-live="polite">{LABELS[status]}</span>
    </button>
  )
}
