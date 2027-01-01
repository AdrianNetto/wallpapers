import { cache } from 'react';
import type { Wallpaper } from '@/types/next';
import catalog from './catalog.json';

// Details the GitHub API does not report, by the Git hash of the original.
// Run `node scripts/update-catalog.mjs` when images are added upstream: until then
// they are left out, because they have no thumbnail or preview.
const CATALOG: Record<
  string,
  { size: number[]; colors: string[]; blur: string } | undefined
> = catalog;

const GITHUB_API_URL = 'https://api.github.com/repos/kitsunebishi/Wallpapers/contents/images';
const RAW_BASE_URL = 'https://raw.githubusercontent.com/kitsunebishi/Wallpapers/main/images/';

export const getWallpapers = cache(async (): Promise<Wallpaper[]> => {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(GITHUB_API_URL, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    next: { revalidate: 3600 },
  });
  if (!response.ok) throw new Error(`Failed to fetch wallpapers (${response.status})`);
  
  const files: { name: string; size: number; sha: string }[] = await response.json();

  const wallpapers = files
    .filter((file) => CATALOG[file.sha])
    .map((file, index) => {
      const details = CATALOG[file.sha]!;
      const extension = file.name.split('.').pop()!.toUpperCase();
      return {
        id: index.toString().padStart(5, '0'),
        url: `${RAW_BASE_URL}${file.name}`,
        thumbnail: `/wallpapers/600/${file.sha}.webp`,
        preview: `/wallpapers/1600/${file.sha}.webp`,
        bytes: file.size,
        format: extension === 'JPG' ? 'JPEG' : extension,
        width: details.size[0],
        height: details.size[1],
        colors: details.colors,
        blur: `data:image/webp;base64,${details.blur}`,
      };
    });
  if (!wallpapers.length) throw new Error('No wallpaper is in data/catalog.json');
  return wallpapers;
});
