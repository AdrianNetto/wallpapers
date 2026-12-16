import type { Wallpaper } from '@/types/next';
import catalog from './catalog.json';

// Details the GitHub API does not report, by filename.
// Run `node scripts/update-catalog.mjs` when images are added upstream.
const CATALOG: Record<
  string,
  { size: number[]; colors: string[]; blur: string } | undefined
> = catalog;

const GITHUB_API_URL = 'https://api.github.com/repos/kitsunebishi/Wallpapers/contents/images';
const RAW_BASE_URL = 'https://raw.githubusercontent.com/kitsunebishi/Wallpapers/main/images/';

async function fetchWallpapers(): Promise<Wallpaper[]> {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(GITHUB_API_URL, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    next: { revalidate: 3600 },
  });
  if (!response.ok) throw new Error(`Failed to fetch wallpapers (${response.status})`);
  
  const files: { name: string; size: number }[] = await response.json();

  return files
    .filter((file) => /\.(png|jpe?g)$/i.test(file.name))
    .map((file, index) => {
      const details = CATALOG[file.name];
      const extension = file.name.split('.').pop()!.toUpperCase();
      return {
        id: index.toString().padStart(5, '0'),
        url: `${RAW_BASE_URL}${file.name}`,
        bytes: file.size,
        format: extension === 'JPG' ? 'JPEG' : extension,
        width: details?.size[0],
        height: details?.size[1],
        colors: details?.colors,
        blur: details && `data:image/webp;base64,${details.blur}`,
      };
    });
}

export const wallpapersPromise = fetchWallpapers();
export default fetchWallpapers;