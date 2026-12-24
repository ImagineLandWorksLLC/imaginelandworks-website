# Service Images

Photos for each service page, organized by service and type. They live in `src/assets/` so Astro optimizes them at build time. Paths in `serviceSections.ts` are relative to this folder.

## Folder Structure

```
services/
  <service-slug>/
    gallery/       ← general job photos shown in the "Our Work" grid
    before-after/  ← before/after pairs shown in the "Before & After" section
```

Service slugs match the URL: `land-clearing`, `site-preparation`, `demolition`,
`bush-hogging`, `excavation`, `mulching`, `tree-work`, `pond-cleaning`, `lawn-care`.

## File Naming

| Folder | Convention | Example |
|---|---|---|
| `gallery/` | `job-1.jpg`, `job-2.jpg`, … | `land-clearing/gallery/job-1.jpg` |
| `before-after/` | `before-1.jpg`, `after-1.jpg`, `before-2.jpg`, `after-2.jpg` | `demolition/before-after/before-1.jpg` |

Add as many before/after pairs as you have. Both photos in a pair must show the same place, cropped to 4:3 with the
horizon at about the same height so the slider lines up.

## Recommended Format

- **Format:** JPG or WebP
- **Dimensions:** 800×600 px minimum (4:3 ratio matches the gallery grid cells)
- **File size:** Originals up to a few MB are fine: Astro resizes and converts them to WebP at build time

## Videos

Short clips go in `src/assets/videos/<service>/` with a still frame in `<service-slug>/video-posters/`, listed under
`videos` in `serviceSections.ts`. iPhone clips must be converted first: H.264 `.mp4`, 720 px wide, standard color
(not HDR), no sound, `+faststart`, metadata removed, ideally under 4 MB. Nothing downloads until a visitor presses play.

## Wiring Up Photos

After adding files, update `src/data/serviceSections.ts` for the relevant service:

```ts
// Any number of general photos
galleryPhotos: [
  { src: "land-clearing/gallery/job-1.jpg", alt: "Land clearing on a 2-acre lot in Lakeland" },
  { src: "land-clearing/gallery/job-2.jpg", alt: "Stump removal and brush clearing" },
],

// One entry per pair
beforeAfterPhotos: [
  {
    before: { src: "land-clearing/before-after/before-1.jpg", alt: "Overgrown lot before clearing" },
    after: { src: "land-clearing/before-after/after-1.jpg", alt: "The same lot after clearing" },
  },
],
```

The gallery section only appears once `galleryPhotos` is populated for that service, and the photos also
show on `/gallery/`. Paths have no leading slash; one with a slash will not be found.
The before/after section only appears once `beforeAfterPhotos` is populated for that service.
