'use client'

import Image, { type ImageProps } from 'next/image'
import { useEffect, useState } from 'react'

const MAX_RETRIES = 3
const RETRY_DELAY = 2000

/**
 * next/image that fades in once loaded. Preloaded images appear straight away.
 *
 * Some originals are over 20 MB, and the image optimizer gives up when one is
 * slow to download. That is usually temporary, so failed images are retried.
 */
export default function FadeImage({ alt, className = '', ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const [retries, setRetries] = useState(0)
  const gaveUp = failed && retries === MAX_RETRIES

  useEffect(() => {
    if (!failed || retries === MAX_RETRIES) return
    const timer = setTimeout(
      () => {
        setFailed(false)
        setRetries(retries + 1)
      },
      RETRY_DELAY * (retries + 1)
    )
    return () => clearTimeout(timer)
  }, [failed, retries])

  return (
    <Image
      key={retries}
      {...props}
      alt={alt}
      fetchPriority={props.preload ? 'high' : undefined}
      className={props.preload ? className : `fade-in ${className}`}
      data-loaded={loaded || gaveUp}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
    />
  )
}
