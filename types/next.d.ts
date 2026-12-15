declare module 'next' {
  interface PageProps {
    params: Record<string, string>
    searchParams: Record<string, string | string[] | undefined>
  }
}

export interface Wallpaper {
  id: string
  url: string
}
