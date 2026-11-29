/**
 * The single mutable object shared between GSAP, the pointer handlers and the
 * render loop.
 *
 * GSAP and the drag handlers write to it. `useFrame` reads from it. React never
 * sees it. Setting React state per frame would re-render the tree sixty times a
 * second, so every animated value in the hero lives here instead.
 */
export type HeroMotion = {
  /** Camera distance multiplier. 1 is the resting framing. */
  dolly: number
  /** Extra camera height, in world units. Scroll pushes the camera up over the wing. */
  lift: number
  /** Normalised pointer position, -1..1 on each axis. Zero on touch devices. */
  pointerX: number
  pointerY: number
  /** Aircraft yaw in radians contributed by dragging. */
  spin: number
  /** Radians per frame carried after the pointer is released. */
  spinVelocity: number
  /** True while a drag is in progress, which suspends inertia. */
  dragging: boolean
  /**
   * Aircraft yaw in radians contributed by scrolling, 0 to 2π across the first
   * phase of the pin.
   *
   * Kept separate from `spin` rather than scrubbing one shared value: if scroll
   * wrote to `spin`, any rotation the visitor had already dragged would be
   * yanked back the moment they scrolled. The two are summed instead, so a
   * dragged angle survives the scroll and the scroll still guarantees a full turn.
   */
  scrollSpin: number
}

export const heroMotion: HeroMotion = {
  // 1 is the resting framing. The entrance tweens *from* 1.32 down to this, so
  // the resting value has to be the one that lives here — starting at 1.32 made
  // `.from(dolly: 1.32)` a no-op that animated 1.32 to 1.32.
  dolly: 1,
  lift: 0,
  pointerX: 0,
  pointerY: 0,
  spin: 0,
  spinVelocity: 0,
  dragging: false,
  scrollSpin: 0,
}

/** Total aircraft yaw: what was dragged plus what was scrolled. */
export const totalSpin = () => heroMotion.spin + heroMotion.scrollSpin

/** Resting camera framing, in spherical terms. Tuned against the model's ¾ front view. */
export const CAMERA = {
  azimuth: 38 * (Math.PI / 180),
  elevation: 10 * (Math.PI / 180),
  radius: 2.55,
  fov: 34,
  /**
   * Offset left of and level with the model centre, which pushes the aircraft
   * right and down on screen.
   *
   * At this size a centred aircraft buries the second headline line entirely.
   * The wing has to cut the type, not erase it — the cut should land around
   * the lower half of the letters, where the shapes stay legible.
   */
  target: [-0.16, 0.02, 0] as const,
}

/** Screen pixels to radians. One full turn is roughly a 900px drag. */
export const DRAG_SENSITIVITY = 0.007

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export const isCoarsePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

/** Normalised 0..1 position of the current yaw within one full turn. */
export const spinProgress = () => {
  const turn = Math.PI * 2
  return ((totalSpin() % turn) + turn) % turn / turn
}
