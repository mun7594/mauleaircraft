# Maule M-7 — 3D landing page

A single-aircraft sales landing page built around a real-time 3D model of a Maule M-7 bush plane.
Dark theme with a red accent taken from the aircraft's own livery.

Concept piece. All specification figures are placeholders.

## Stack

Vite · React · TypeScript · Tailwind v4 · three.js · React Three Fiber · Drei · GSAP + ScrollTrigger

## Running it

```sh
npm install
npm run dev
```

This is a Vite app, so it will not open from the filesystem — `index.html` is a shell that Vite
fills in. Use the URL the dev server prints.

```sh
npm run build     # outputs to dist/
npm run preview   # serves the built output
```

## The hero

- The headline renders *behind* a transparent canvas, so the wing physically occludes it.
- Drag anywhere over the stage, or the track in the bottom-left, to rotate the aircraft.
- Scrolling turns the aircraft through a full 360° before handing off to the next section.
- The hero is held by `position: sticky`, not by ScrollTrigger's `pin` — see the design spec for why.

Design decisions and the reasoning behind them are recorded in
[`docs/superpowers/specs/2026-11-29-maule-hero-design.md`](docs/superpowers/specs/2026-11-29-maule-hero-design.md).

## Regenerating the model asset

`public/models/maule.glb` is generated from the source file in the repo root. Do not skip the first
step: the source declares `KHR_materials_pbrSpecularGlossiness`, which three.js no longer supports.
Without the conversion the loader does not throw — it logs `Unknown extension` and renders the
aircraft untextured grey.

```sh
npx @gltf-transform/cli metalrough maule_-_aircraft_realtime.glb /tmp/maule-mr.glb

npx @gltf-transform/cli optimize /tmp/maule-mr.glb public/models/maule.glb \
  --compress draco --texture-compress webp --texture-size 1024
```

9.18 MB → 1.08 MB. The Draco decoder is vendored at `public/draco/` so the page makes no
third-party request for it.

## Deploying

Vercel detects Vite automatically — build command `npm run build`, output directory `dist`.

## Credits

Aircraft model "Maule - Aircraft RealTime" by
[ismael.tharin](https://sketchfab.com/ismael.tharin), licensed
[CC BY 4.0](http://creativecommons.org/licenses/by/4.0/). Attribution is required and is included
in the site footer.
