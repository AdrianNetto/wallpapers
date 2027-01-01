<div align="center">

<a href="https://wallpapers.nettodev.com">
  <img src="public/preview.jpg" alt="Home page: a red fantasy landscape fills the screen behind the title Wallpaper Collection" width="100%">
</a>

# Wallpaper Collection

390 anime and illustration wallpapers in a dark, quiet gallery.<br>
Find one you like, press <kbd>D</kbd>, and it's yours in full resolution.

### [Open the gallery](https://wallpapers.nettodev.com)

</div>

## Find it by color

Every wallpaper has been measured for size and its five dominant colors. Pick a color, a shape and a minimum size, and combine them however you like. Filters live in the URL, so any view can be bookmarked or shared.

<img src=".github/readme/filters.jpg" alt="Gallery filtered to teal widescreen wallpapers, showing 25 results" width="100%">

## Then give it the whole screen

Each wallpaper gets its own page, lit by its own colors. Click one of the color swatches to see more wallpapers like it.

<img src=".github/readme/detail.jpg" alt="Page for No. 0016: a castle at dusk beside its resolution, color swatches and download button" width="100%">

You can browse without touching the mouse:

| Key | What it does |
| :-: | :-- |
| <kbd>/</kbd> | Search by number |
| <kbd>←</kbd> <kbd>→</kbd> | Previous or next wallpaper |
| <kbd>D</kbd> | Download in full resolution |
| <kbd>Esc</kbd> | Back to the gallery |

## On your phone, too

<p align="center">
  <img src=".github/readme/phone-home.jpg" alt="Home page on a phone" width="31%">
  &nbsp;
  <img src=".github/readme/phone-filters.jpg" alt="Teal wallpapers on a phone" width="31%">
  &nbsp;
  <img src=".github/readme/phone-detail.jpg" alt="Wallpaper page on a phone" width="31%">
</p>

And come back tomorrow: the home page opens with a different pick every day.

## Run it yourself

You need Node.js 24 and [pnpm](https://pnpm.io/installation).

```bash
git clone https://github.com/AdrianNetto/wallpapers.git
cd wallpapers
pnpm install
pnpm dev
```

Then open [localhost:3000](http://localhost:3000).

The wallpaper list comes from the GitHub API, which allows 60 requests an hour without a token. If you hit that limit, copy `.env.example` to `.env.local` and add a `GITHUB_TOKEN`. A token with no extra permissions is enough.

<details>
<summary><b>How it works</b></summary>

<br>

Built with Next.js, React, Tailwind CSS and TypeScript, and hosted on Vercel.

- **The wallpapers are not in this repo.** They stay in the source repository. The site refreshes the list every hour and links to the originals for downloads.
- **Thumbnails and previews** are WebP files generated ahead of time in `public/wallpapers`, so Vercel Image Optimization is not used. Sizes, colors and blurred previews are saved in `data/catalog.json`. New wallpapers show up on the site after you run this and commit the result:

  ```bash
  node scripts/update-catalog.mjs
  ```

- **Before opening a pull request**, run the same checks as CI:

  ```bash
  pnpm lint && pnpm test && pnpm build
  ```

</details>

## Credits

The wallpapers come from [kitsunebishi/Wallpapers](https://github.com/kitsunebishi/Wallpapers), and the artwork belongs to its original artists. If you love a piece, look up who made it.

Gallery designed and built by [Adrian Netto](https://github.com/AdrianNetto).
