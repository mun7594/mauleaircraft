# Maule Hero Section — Design Spec

Date: 2026-11-29
Status: Awaiting review
Scope: Hero section only. Sections 2–4 are out of scope and stubbed.

## Goal

A single-page landing site presenting one aircraft — a Maule M-7 high-wing bush plane — to prospective buyers. This spec covers the hero section: the full-viewport opening that establishes the aircraft, the tone, and the scroll.

The site is a concept/portfolio piece. Specification figures are invented but plausible, and are marked as placeholders so they can be swapped for real data later.

## The asset

`maule_-_aircraft_realtime.glb`, 9.18 MB. Sourced from Sketchfab, authored by ismael.tharin, licensed CC-BY-4.0.

Findings from loading the file into three.js and rendering it headlessly:

| Property | Value |
|---|---|
| Subject | Maule M-series high-wing taildragger, 3-blade propeller, wing struts, tundra tyres. Registration `NYGS` on the tail. |
| Livery | Red and white over black. Already matches the intended theme. |
| Triangles | 60,641 across 5 meshes |
| Meshes | `fixe` (airframe, 14,938), `interior` (cockpit, 28,873), `mobile` (prop + gear + flaps + doors, 15,444), `glass` (1,034), `glass2` (352) |
| Animations | None. No skins, no cameras. |
| Dimensions | Span 395 (X) × length 285 (Z) × height 97 (Y). Nose along **+Z** (corrected during implementation — an earlier draft of this spec said −Z). |
| Pivot | At a bounding-box corner, not the centre |

### Blocking defect

The file declares `KHR_materials_pbrSpecularGlossiness` in `extensionsRequired`. three.js removed support for this extension. `GLTFLoader` does not throw — it logs `Unknown extension` and falls back to an untextured `MeshStandardMaterial`.

The aircraft therefore renders flat grey, which is easy to misdiagnose as a lighting problem. This was reproduced and then fixed before writing this spec.

### Asset pipeline

Two commands, in this order. The second depends on the first.

```sh
npx @gltf-transform/cli metalrough maule_-_aircraft_realtime.glb /tmp/maule-mr.glb

npx @gltf-transform/cli optimize /tmp/maule-mr.glb public/models/maule.glb \
  --compress draco --texture-compress webp --texture-size 1024
```

Result: 9.18 MB → 1.08 MB, visually identical in a side-by-side render. The optimize pass also reduces geometry to 44,520 triangles and merges `glass2` into `glass`, leaving four named meshes. Both effects are acceptable here.

The source file is left untouched. The converted copy is committed at `public/models/maule.glb`.

Consequences for the app:

- `DRACOLoader` must be wired into `useGLTF`.
- `EXT_texture_webp` is handled natively by three.js; no extra loader.
- Pivot and scale are corrected at runtime with Drei's `<Center>` and a `scale` prop. No file edit needed.
- The CC-BY-4.0 credit must appear in the footer.

### Known constraint

`mobile` is a single merged mesh containing the propeller, landing gear, flaps and doors. The propeller cannot be rotated independently without splitting the mesh by connected components in Blender. The hero design does not depend on a spinning propeller, so no split is required for this scope.

## Concept: Hangar Reveal

The aircraft sits centred in black, three-quarter front, slightly nose-up, lit by a hard red key light raking across the fuselage from camera-left-high, with a cool blue fill from below to separate the belly from the background. A soft contact shadow anchors the tyres.

The defining move is that the headline renders **behind** the aircraft. The wings physically occlude the middle line of the title.

Occlusion is the strongest depth cue in human vision — stronger than shading, perspective, or parallax, and unambiguous. Letting the wing cut through the headline is what stops the canvas reading as an embedded video and makes the aircraft feel like it occupies the page. This was chosen over volumetric god-rays, which improve the scene but do nothing to connect the 3D to the DOM, and which would require an opaque canvas and a postprocessing pass that forecloses the effect entirely.

## Layout

A three-layer z-stack. The canvas is transparent and sits between two DOM layers.

```
layer 0   title                              DOM
layer 1   <Canvas>, alpha: true              aircraft renders here
layer 2   nav, subtitle, CTAs, stat strip    DOM
```

Because the canvas is transparent and the aircraft renders opaque, the occlusion is real rather than simulated. Keeping the title as DOM rather than Drei's `<Text>` preserves crisp text rendering, selectability, screen-reader access, and SEO.

Desktop splits the hero into two columns. The headline owns the left; the subtitle, CTAs and specification strip sit bottom-right, where the composition would otherwise be empty. Because the two occupy different columns they cannot collide, which removes the padding guesswork between layer 0 and layer 2 — the headline only has to clear the drag control beneath it. The bottom-left holds the drag affordance and the scroll cue sits centred between the two columns.

The title breaks across three lines at tight leading:

```
BUILT FOR
WHERE ROADS
END
```

The wing crosses line two. Lines one and three remain fully legible, so the headline still parses when partially occluded. This is why the display face must be heavy — a light or thin face would break into nonsense under the same occlusion.

### Atmosphere

Three layers, no postprocessing:

1. **CSS behind the canvas** — base red wash, vignette, film grain.
2. **An additive glow plane inside the canvas**, positioned behind the aircraft. A soft radial texture on a billboarded quad with `AdditiveBlending` and `depthWrite: false`. Because it lives in 3D space, the fuselage occludes it correctly and it parallaxes with the camera — neither of which a CSS gradient can do.
3. **CSS in front of the canvas** — a low-opacity haze overlay.

This reads as volumetric while costing one transparent quad. Hard-edged light shafts are the only thing given up.

## Design tokens

Defined as CSS custom properties in Tailwind v4's `@theme` block.

| Token | Value | Use |
|---|---|---|
| `--color-void` | `#08080A` | Page background |
| `--color-surface` | `#0E0E12` | Raised panels |
| `--color-ember-500` | `#E11D2A` | Primary red, sampled from the livery |
| `--color-ember-400` | `#FF3B45` | Hover, glow |
| `--color-ember-900` | `#4A0A0F` | Deep red, gradient floor |
| `--color-bone` | `#F5F3F0` | Primary text, matches the livery white |
| `--color-muted` | `#8A8A93` | Secondary text |

## Typography

Three faces, self-hosted via `@fontsource`. No Google CDN request — the page already streams a 1 MB GLB and a third-party DNS round trip on top is not worth it. Only the display weight is preloaded; the rest use `font-display: swap`. All subset to Latin.

| Role | Face | Specification |
|---|---|---|
| Title | Big Shoulders Display 800 | uppercase, `clamp(4.5rem, 13vw, 12rem)`, `line-height: 0.85`, `letter-spacing: -0.02em` |
| Eyebrow, stat strip | Roboto Mono 500 | uppercase, `0.8rem`, `letter-spacing: 0.18em` |
| Subtitle, UI | Inter 400/500 | `1.05rem`, `line-height: 1.6` |

Big Shoulders Display is a condensed industrial face in the Chicago-signage lineage. It reads as airfield signage and stencilled crate rather than airline glamour, which suits a backcountry taildragger. Monospace on the eyebrow and statistics evokes an instrument placard or weight-and-balance card.

## Copy

All figures are placeholders.

- **Eyebrow** — `1998 MAULE M-7-235 SUPER ROCKET · N-NYGS`
- **Title** — `BUILT FOR WHERE ROADS END`
- **Subtitle** — `235 hp Lycoming. 1,180 ft takeoff roll. Lands on gravel, grass, and whatever else you find.`
- **Primary CTA** — `View Full Spec`, solid red with a red box-shadow glow, scrolls to section 2
- **Secondary CTA** — `Request a Viewing`, ghost outline, anchors to contact
- **Stat strip** — `2,340 TTAF` · `Factory reman 2019` · `Boise, ID`

The word "jet" appears nowhere in user-facing copy. The aircraft is a piston-engine propeller taildragger, and in a sales context the distinction is a credibility matter. The project folder name is unaffected.

## Components

```
<Hero>                    section wrapper, z-layer stack, CSS atmosphere
  <HeroNav>               logo left, anchor links right, transparent
  <HeroTitle>             layer 0
  <HeroCanvas>            layer 1, R3F Canvas with alpha
    <Rig>                 camera, pointer parallax, reads the GSAP proxy
    <Lights>              red key, blue fill, ambient
    <Aircraft>            useGLTF + Center, idle motion
    <GlowPlane>           additive billboard behind the aircraft
    <ContactShadows>      Drei
  <HeroActions>           layer 2, subtitle, CTAs, stat strip
  <ScrollCue>
```

Supporting modules:

- `usePointerParallax()` — damped pointer tracking. Returns a ref, never state.
- `heroTimeline.ts` — the GSAP load timeline, isolated from the components it animates.

## Motion

### Load

A single GSAP timeline: the colour grade lifts from black; the camera dollies from z 6 to 4.2; the title lines reveal by `clip-path` on a stagger; the subtitle and CTAs fade up; the scroll cue begins its pulse loop.

### Idle and drag

The aircraft's yaw is **user-driven only**. An earlier version applied a continuous slow yaw; it read as aimless drift rather than control, and it fought against direct manipulation. It was removed.

Dragging horizontally anywhere over the stage rotates the aircraft, with momentum carrying after release and decaying frame-rate independently. A sine bob on Y remains, so the aircraft stays alive while untouched. Both run in `useFrame` rather than GSAP — a raw animation frame is cheaper than a tween for a value that never stops changing.

The affordance is a labelled track in the bottom-left. It is a real control, not decoration: dragging the track rotates the aircraft, and the handle reports the aircraft's current yaw. Both the track and the stage write to the same `heroMotion.spin`, so the two can never disagree. Phones get the stage drag plus a text hint; there is no room for the track.

The drag surface wraps the canvas at layer 1. The canvas itself is `pointer-events: none`, the wrapper takes the drag, and it sits beneath the controls in layer 2 so CTAs stay clickable. `touch-action: pan-y` leaves vertical page scrolling to the browser while horizontal movement turns the aircraft.

### Parallax

Pointer position is lerped into a camera offset inside `useFrame`, damped. Disabled on touch devices, which have no pointer. Gyroscope is deliberately not used — it requires a permission prompt on iOS 13+, which is not acceptable in a hero.

### Scroll

The hero is held in place by native `position: sticky` inside a 300dvh runway element. ScrollTrigger does **not** pin it; it only reports progress.

This matters for smoothness. ScrollTrigger's pin writes a counter-translate to the pinned section on every scroll tick, and because browser scrolling is async-composited there are frames where the page has scrolled but that transform has not landed — the nav and headline visibly shift and snap back. Dragging never showed the problem because it moves only the camera, never the DOM. Sticky is resolved by the compositor with no per-frame JavaScript, so the hero does not move at all. Verified by measuring the nav's viewport position across the whole scroll range: identical at every point, with no transform on the hero and no pin-spacer in the document.

One dependency worth recording: `body` must use `overflow-x: clip`, not `overflow-x: hidden`. The latter turns the body into a scroll container and silently breaks sticky.

The scroll runs in two phases across the runway.

**Phase one (to 62% of the pin)** scrubs the aircraft through a complete 360°, so nobody reaches section 2 without having seen every side of it. The copy stays up throughout, so the aircraft is read in context rather than in isolation.

**Phase two (the remaining 38%)** pulls the camera out and up over the wing, clears the copy, and lets section 2 rise underneath. The headline clears last so it reads through most of the handoff.

Scroll rotation is accumulated in `scrollSpin`, which is summed with the drag-driven `spin` rather than sharing one value. If scroll wrote to `spin`, any rotation the visitor had already dragged would be yanked back the moment they scrolled.

Under `prefers-reduced-motion` the runway collapses to one viewport and no ScrollTrigger is created — holding someone in place to play an animation at them is precisely what the preference asks us not to do. The page scrolls normally and the hero is static.

### Scroll values are computed, not tweened

Every scroll-linked value is derived from one proxy tweened 0 → 1, with plain arithmetic mapping progress to rotation, camera distance and opacity.

This is deliberate, and was arrived at the hard way. Per-property scrubbed tweens sample their own start values and defer their first write, which produced two rounds of subtle, intermittent bugs where the copy faded out on scroll and never came back — including one case where elements sharing a single tween reversed at visibly different rates. A single proxy has no start value to mis-sample, and arithmetic is exactly as reversible going up as it is going down.

The consequence is that these inline styles are written outside GSAP's ownership, so the effect's cleanup clears them manually; `gsap.context().revert()` will not.

### Rules

GSAP and the pointer handlers write to a plain proxy object; `useFrame` reads from it. State is never set per frame — doing so re-renders React sixty times a second and destroys performance. This applies to every animated value in the section.

**The entrance is never gated on the model loading.** An earlier build ran it only once the GLB had decoded, which meant a slow or failed model left the headline, copy and CTAs stuck at `opacity: 0` with no way back. The entrance now runs on mount and uses `.from()`, so the resting DOM state is the visible one — if the animation never runs at all, the content is simply there. The canvas fades itself in separately when the model arrives.

**Every scroll-scrubbed tween is an explicit `fromTo` with `immediateRender: false`.** A plain `.to()` samples its start value when ScrollTrigger is constructed. The entrance has those elements at `opacity: 0` at that exact moment, so the scroll tween records start = 0 and animates 0 → 0 — leaving the copy invisible at every scroll position and never restoring it on the way back up. Stating the start value explicitly removes the race.

GSAP has been fully free including all plugins since version 3.13, so SplitText is available.

## Performance

The scene is 44,520 triangles with no shadow map and no postprocessing. This runs at 60fps on a 2019 phone; geometry is not the constraint.

- `dpr={[1, isMobile ? 1.5 : 2]}`. Phones report a device pixel ratio of 3, and rendering at 3× is nine times the pixels of 1×. This, not triangle count, is where mobile GPUs fail.
- No shadow map. `<ContactShadows>` only.
- `useGLTF.preload` at module load.
- A Suspense boundary shows a red skeleton pulse while the GLB streams.
- The `interior` mesh is 28,873 triangles, roughly half the model, and is only glimpsed through tinted glass. It is kept because seats are visible through the windscreen at the hero camera angle, but it is the first thing to cut if frame rate suffers.

### Mobile

Live 3D runs on mobile. The genuine risk is not frame rate but ScrollTrigger's pinning against iOS Safari's collapsing address bar, which changes `100vh` mid-animation and causes the pinned section to jump.

Mitigations, in order of preference:

1. Use `dvh` and `svh` units. Never `vh`.
2. Set `pinType: "transform"` rather than `"fixed"`.
3. `ScrollTrigger.normalizeScroll(true)` only as a last resort — it hijacks native scrolling and can feel wrong on Android.

Mobile additionally gets reduced `dpr`, no pointer parallax, and a shorter scroll distance on the pin.

## Accessibility and fallback

A static rendered image replaces the canvas when:

- WebGL is unavailable
- `prefers-reduced-motion: reduce` is set
- the GLB fails to load

This is a capability fallback, not a mobile fallback.

Under reduced motion the idle rotation and parallax stop and a single static frame renders. The headline is real DOM text and remains available to screen readers regardless of canvas state. The canvas carries `aria-hidden` with the aircraft described in adjacent text.

## Out of scope

Sections 2–4. Section 2 is stubbed as an empty full-viewport block so the primary CTA has a scroll target. Propeller animation, the cabin interior view, and any inquiry form are deferred.

## Stack

Vite, React, TypeScript, Tailwind v4, `@react-three/fiber`, `@react-three/drei`, `gsap` with ScrollTrigger, `@fontsource`.

## Open items

None. All design decisions are resolved.
