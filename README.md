# Hakan Duran · [hakanduran.me](https://www.hakanduran.me/)

My portfolio runs on Astro, MDX and Tailwind CSS. Vercel builds and deploys the static site from `main`. Pages start in dark mode and remember the visitor’s theme choice when browser storage is available.

## Run locally

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm preview --host 127.0.0.1 --port 4321
```

Open http://127.0.0.1:4321. For live edits while the preview is running, use `pnpm dev --host 127.0.0.1 --port 4322`. Run `pnpm test` again to update the static build in `dist/`.

## Content

- `src/pages/index.astro` contains the introduction and selected work. Set `featured: true` for a project with a direct destination in `url`. Use `architecture: true` with a public `repo` and a direct link to the diagram or configuration in `url`. Set `hackathon: true` for an event entry. Leave `repo` empty for private work. Each section sorts independently by `order`.
- `src/content/` also supplies employment, education, skills, letters and blog posts.
- `src/components/Munich.astro` combines a custom skyline illustration and the portrait from `public/profile.jpg`. The portrait mask is specific to this pose.
- `src/components/FeaturedArt.astro` contains the main project illustrations. `src/components/WorkArt.astro` covers open source and hackathons. Fonts are served locally.
- The thesis, five-minute slides, CV, and reference letters are under `public/files/`. The PDF reader is at `/thesis/`.

## Updating documents

- Replace `public/files/cv.pdf` with the latest CV. Its stable URL preserves existing links. Update the version query in the CV links when replacing it to avoid serving a cached copy.
- Replace `public/files/hakan-duran-masters-thesis.pdf` with the approved public thesis. Update the metadata and `public/files/thesis-cover.png` if its cover or page count changes.
- Keep only publication-ready documents here. Company datasets, private evaluation records, credentials, and implementation archives do not belong in this repository.

The older thesis announcement remains at its original URL with an update pointing readers to the completed work. The `/v1` rewrites in `vercel.json` retain access to the first portfolio.
