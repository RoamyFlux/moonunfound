# moonunfound — a personal observatory

Roamy's personal website. Explore six interactive worlds in English and run particle simulations in MoonCore Playground. Astro builds static pages. TypeScript coordinates the sky, pixel art, Canvas 2D and optional Three.js scenes.

## Open and develop the site

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:4322/. Press Ctrl+C to stop the development server.

## Vercel

Import this repository with the Astro preset and keep the repository root as the project root. Run `npm run build` and serve `dist/`. The site is static and requires no environment variables.

Keep both precompiled WASM files under `public/lab/` in Git. The Vercel build needs neither a Rust nor a Blood compiler. Only the contents of `dist/` should be served. Never use `preview/` as the output directory.

## MoonCore Playground

Open **Worlds → Lab / MoonCore Playground** or go to `/lab/`. TypeScript runs by default. Selecting Rust or Blood loads the corresponding WebAssembly module on demand. Compare engines loads both. The main map does not import the simulation. If a module cannot load, the playground can still run TypeScript.

- `src/pages/lab.astro` contains the standalone English interface.
- `src/lab/` contains the reference kernel, shared memory adapter and animation loop.
- `lab/particles.rs` and `lab/blood/` contain the native source code.
- [MoonCore guide](docs/MoonCore.md) covers local compilers and exercises in Spanish.
- [Performance report](docs/Rendimiento.md) explains measurements and limitations in Spanish.

## Pre-push checks

Use Node 26 for the test and benchmark scripts that import TypeScript directly. Run these commands from the repository root.

```sh
npm run check
npm test
npm run build
npm run verify:build
npm run bench
npm run preview
```

The build check verifies the lab binaries, scans the production output for accidental test files and checks that the home page stays independent of MoonCore. For browser regression tests, see the performance report. After any future preview deployment, verify that both `/lab/rust.wasm` and `/lab/blood.wasm` return HTTP 200 and `application/wasm`, then use Compare engines.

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

### Studio and Moon Passport

Export artwork from Krita as PNG, JPEG or WebP into `src/sketchbook/`. Use
`src/sketchbook/photos/` for photographs and `src/sketchbook/notes/` for scanned notes.
Files in these folders are published on the next build. Use descriptive filenames
with hyphens for alt text and remove private metadata before adding photos.
The two built-in sketches are drawn inline in `src/components/Extras.astro`.

Open Worlds → Moon Passport. The optional nickname, route and discoveries stay
in this browser. All six visits unlock a 960 × 1080 PNG. The hidden moon is a bonus.
The terminal accepts only the built-in fictional commands and runs no shell commands.
Sky colors follow local time. Rain is simulated and a manual change takes priority
until the page is reloaded.

### Memory Update

Open the camera beside the map, press C, or choose Orbit camera in Worlds.
The camera composes a print from the planet canvases, the current studio or
Horizon. Sky events remain available as illustrations for 45 seconds.
The 12-frame JPEG roll and visit log use local browser storage. Orbit coordinates
are fictional. The site never requests camera or location access. Clearing site
data removes these memories, so download favorite frames first.

The 23:48 ticket in Horizon opens The Last Train. Sky settings → Battery saver
pauses motion and 3D until switched off. Turning Battery saver off restores the previous motion setting. Turning Motion
on directly exits Battery saver. The system reduced-motion preference is the
default unless a visitor explicitly enables Motion on this site.
The social card is generated at build time from the original signature. Update
the absolute image URL in Base.astro when moving to a custom domain.

### Somewhere Beyond

Sky settings → Sound starts muted on every load. Music, atmosphere and effects
have independent levels saved in this browser. The two public-domain loops are
Night Lab and Quiet Library from [Puzzle Loops Vol. 1 by yema7582](https://yema7582.itch.io/puzzle-loops-vol1).
See public/audio/LICENSE.txt for the original CC0 1.0 dedication. The site uses
the original Ogg files and a mono 22.05 kHz WAV fallback converted from the
author's stereo WAVs. Audio starts only on request.

Season follows the Northern Hemisphere calendar by default. Use Sky settings
to preview any season or watch the eclipse. The automatic eclipse counts five
minutes of visible map time with motion enabled. Fragments is an optional
planet, also accessible from Worlds and Archive.

#### Krita export guide

Keep layered .kra files outside the public website. Export transparent sRGB PNGs
to src/art/roamy/ on a square 512 × 512 canvas. Keep the two antenna tips at
roughly (187, 74) and (351, 74) for the reactive cyan and yellow lights.

| File | Pose | Placement |
| --- | --- | --- |
| orbit.png | Sitting, legs dangling | Home planet |
| skate.png | Skating through space | Star map |
| sleep.png | Asleep beside Pixel | Home greeting |
| train.png | Looking out the window | Last Train carriage |

Export 1200 × 900 PNGs to src/art/fragments/ for the four blank prints.
Use coffee.png for the late-night desk, signal.png for the learning log,
room.png for MoonRoom and station.png for the commute. Extra PNG, JPG, JPEG
or WebP files with lowercase extensions become additional pages, with their
filenames as titles. Strip personal metadata before publishing. To change
the draft captions or eclipse line, edit src/components/Beyond.astro.
