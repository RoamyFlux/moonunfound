# moonunfound — a personal observatory

Roamy's personal website. V0.7: a fully English, non-linear constellation with six interactive orbits, using Astro, TypeScript, HTML, and CSS.

## Open and develop the site

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:4322/. Press Ctrl+C to stop the development server.

## Vercel

Import this repository with the Astro preset and keep the repository root as the project root. Run `npm run build` and serve `dist/`. The site is static and requires no environment variables.

## Project structure

- `src/pages/index.astro`: the six orbits, their content, and the interactive map. Update the project list and personal introduction here.
- `src/components/Header.astro`: the header and brand identity.
- `src/layouts/Base.astro`: the shared HTML and the Mexico and Tokyo clocks.
- `src/components/Sky.astro`: procedural stars, parallax and motion controls.
- `src/styles/orbit.css`: planets, eclipse, atmosphere and responsive typography.
- `src/styles/global.css`: the visual identity, orbital map, responsive layout, and animations.
- `src/pages/journal/`: journal entries written in Markdown.
- `public/brand/`: original moonunfound logos (essential, micro, and signature variants).
- `public/favicon.svg`: the official moonunfound favicon.

The official logos are the only visual asset files included. The sky and eclipse are drawn with code. The artwork archive is reserved for Roamy's own Krita illustrations.

## Add your Krita artwork later

1. Export your illustrations from Krita (for example, PNG or WebP).
2. Create a `public/art/` directory and place your art there.
3. In the `id="archive"` section of `index.astro`, add your gallery alongside the sketch canvas, including descriptive alternative text and titles.

You don't need to draw to predetermined dimensions. The layout can be adapted to your illustrations when they are ready.

## Navigation and atmosphere

The orbits are ordinary anchor links. The script switches the active panel, updates the URL, controls Previous/Next, and respects browser history. Without JavaScript, all six sections remain accessible. The sky uses Canvas 2D and CSS, with optional Three.js planets on larger displays. The stars render once per resize. Move between planets with the left and right arrow keys or select one directly. Select the central logo to see the story behind the symbol. Pause motion from the header. Reduced-motion preferences are respected.

## Add a journal entry

Create a Markdown file in `src/pages/journal/` with this header:

```md
---
layout: ../../layouts/Journal.astro
title: My journal entry
---

Write your entry here.
```

Astro creates the page automatically. Add its link to the Journal orbit in `index.astro`.

## Preview and validation

```sh
npm run check
npm run build
npm run preview
```

For an offline preview without a local server, run:

```sh
npm run preview:file
open preview/index.html
```

`preview/` and `dist/` are generated output; edit the source files in `src/` instead. Do not commit these generated folders or `node_modules/`.

The website has not been published. Review the draft personal and journal text before publication. No personal photographs, precise location, or private email address have been included.

## Exploring a planet

Choose a planet to enter its scene. Use Star map or Escape to see the other destinations. The left and right keys change scenes, except when the railway slider or workshop model has focus.

- About and Projects use hand-coded constellation paths in `src/lib/landings.ts`.
- Archive keeps strokes in memory until reload. Save PNG exports a local copy.
- Journal splits the first entry into pages by paragraph.
- Horizon uses `src/lib/railway.ts` for a looping landscape. The slider still works with motion paused.

## V0.6 camera travel

On screens wider than 850 CSS pixels with WebGL 2 and motion enabled, the map loads Three.js on demand. Sky settings → 3D planets controls the rotating worlds and camera travel. The fallback uses a 112-pixel grid for ringed planets and a 72-pixel grid for the smaller worlds. Selecting a planet from the map starts a camera approach. Star map flies back out. Escape during a flight skips to its end. Direct links still open immediately.

The planet shader and camera are in `src/lib/voyage.ts`. The renderer projects the link centers into world space so the HTML controls remain usable. The star map falls back to CSS and Canvas when motion is paused, WebGL is unavailable or the screen is narrow. The offline build embeds the 3D module in the homepage.

## V0.7 — Room and workshop

- About opens a 240 × 160 pixel scene in `src/lib/studio.ts`. Select the moon for rain, the lamp for light, or Pixel for a small discovery. Rain stops animating when hidden, paused, or reduced motion is enabled.
- In Projects, drag the model or focus it and use the arrow keys. The four procedural studies in `src/lib/workshop.ts` follow the project order in `src/pages/index.astro`.
- Choose Stars to revisit the constellation view. Both views share the selection. No new image files are required.

The home sky uses the orbital horizon in `src/lib/cosmos.ts`. The room in `src/lib/studio.ts` uses a 240 × 160 pixel grid. Match the object locations in `src/components/Landings.astro` when moving furniture.
