interface Wallpaper {
  id: string;
  url: string;
}

export type Wallpapers = Wallpaper;

const GITHUB_API_URL = 'https://api.github.com/repos/kitsunebishi/Wallpapers/contents/images';
const RAW_BASE_URL = 'https://raw.githubusercontent.com/kitsunebishi/Wallpapers/main/images/';

async function fetchWallpapers(): Promise<Wallpaper[]> {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(GITHUB_API_URL, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    next: { revalidate: 3600 },
  });
  if (!response.ok) throw new Error(`Failed to fetch wallpapers (${response.status})`);
  
  const files = await response.json();

  return files
    .filter((file: any) => /\.(png|jpe?g)$/i.test(file.name))
    .map((file: any, index: number) => ({
      id: index.toString().padStart(5, '0'),
      url: `${RAW_BASE_URL}${file.name}`,
    }));
}

export const wallpapersPromise = fetchWallpapers();
export default fetchWallpapers;