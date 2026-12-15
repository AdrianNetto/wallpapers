'use client'

import { useState } from 'react'

type Status = 'idle' | 'downloading' | 'failed'

const LABELS: Record<Status, string> = {
  idle: 'Download HD',
  downloading: 'Downloading…',
  failed: 'Download failed, try again',
}

export default function DownloadButton({
  wallpaper,
}: {
  wallpaper: { id: string; url: string }
}) {
  const [status, setStatus] = useState<Status>('idle')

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

  return (
    <button type="button" onClick={handleDownload} className="text-link self-start py-2 sm:self-auto">
      <span aria-live="polite">{LABELS[status]}</span>
    </button>
  )
}
