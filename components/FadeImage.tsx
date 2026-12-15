'use client'

import Image, { type ImageProps } from 'next/image'
import { useState } from 'react'

/** next/image that fades in once loaded. Priority images appear straight away. */
export default function FadeImage({ alt, className = '', ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false)

  return (
    <Image
      {...props}
      alt={alt}
      className={props.priority ? className : `fade-in ${className}`}
      data-loaded={loaded}
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
    />
  )
}
