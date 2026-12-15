import type { Wallpaper } from '@/types/next';
import dimensions from './dimensions.json';

// The GitHub API does not report image sizes, so they are stored by filename.
const SIZES: Record<string, number[] | undefined> = dimensions;

const GITHUB_API_URL = 'https://api.github.com/repos/kitsunebishi/Wallpapers/contents/images';
const RAW_BASE_URL = 'https://raw.githubusercontent.com/kitsunebishi/Wallpapers/main/images/';

async function fetchWallpapers(): Promise<Wallpaper[]> {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(GITHUB_API_URL, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    next: { revalidate: 3600 },
  });
  if (!response.ok) throw new Error(`Failed to fetch wallpapers (${response.status})`);
  
  const files: { name: string }[] = await response.json();

  return files
    .filter((file) => /\.(png|jpe?g)$/i.test(file.name))
    .map((file, index) => ({
      id: index.toString().padStart(5, '0'),
      url: `${RAW_BASE_URL}${file.name}`,
      width: SIZES[file.name]?.[0],
      height: SIZES[file.name]?.[1],
    }));
}

export const wallpapersPromise = fetchWallpapers();
export default fetchWallpapers;