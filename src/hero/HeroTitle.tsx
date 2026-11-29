const LINES = ['Built for', 'where roads', 'end']

/**
 * Layer 0 — renders *behind* the transparent canvas, so the wing physically
 * occludes it.
 *
 * Occlusion is the strongest depth cue human vision has, and it is what stops
 * the canvas reading as an embedded video. This is why the display face has to
 * be heavy: a light face would break into nonsense under the same cut.
 *
 * Kept as real DOM rather than Drei's <Text> so it stays crisp, selectable,
 * reachable by screen readers, and indexable.
 */
export function HeroTitle() {
  return (
    // Phones: sits below the canvas band, in normal flow order.
    // Desktop: owns the left column. The sell lives in the right column, so the
    // two can never collide and the vertical centring needs no padding fudge —
    // only enough to clear the drag control beneath it.
    <div className="pointer-events-none absolute inset-x-0 top-[41dvh] z-10 md:inset-0 md:top-0 md:flex md:items-center md:pb-[9rem]">
      <div className="content">
        <p
          data-hero="eyebrow"
          className="mb-4 font-mono text-[0.58rem] tracking-[0.19em] text-ember-400 uppercase sm:text-[0.74rem] sm:tracking-[0.26em] md:mb-7"
        >
          1998 Maule M-7-235 Super Rocket
          <span className="mx-2.5 text-muted">/</span>
          <span className="text-muted">N-NYGS</span>
        </p>

        <h1
          data-hero="title"
          className="font-display text-[clamp(3.2rem,10.5vw,9.5rem)] leading-[0.84] font-extrabold tracking-[-0.02em] text-bone uppercase md:max-w-[62%]"
        >
          {LINES.map((line) => (
            <span key={line} data-hero="title-line" className="title-line">
              <span>{line}</span>
            </span>
          ))}
        </h1>
      </div>
    </div>
  )
}
