import type { Spec } from './specData'

/**
 * One face of the carousel.
 *
 * `--i` positions it on the ring; the ring supplies `--ring-r`. Keeping the
 * geometry in CSS custom properties means the breakpoint change is a media
 * query rather than a resize listener.
 */
export function SpecCard({
  spec,
  i,
  step,
  flat,
}: {
  spec: Spec
  i: number
  /** Degrees between neighbouring cards on the ring. */
  step?: number
  flat?: boolean
}) {
  return (
    <article
      data-spec-card={flat ? undefined : i}
      // Set inline rather than as a Tailwind arbitrary utility. A nested
      // `[transform:...rotateY(calc(var(--i)*72deg))...]` silently failed to
      // generate, leaving every card at transform:none and stacked on top of
      // each other. Inline is deterministic.
      //
      // Only the radius stays a CSS variable, so the breakpoint change remains
      // a media query rather than a resize listener. Centring is left to
      // Tailwind's `translate` property, which the spec applies before
      // `transform` — exactly the order this needs.
      style={
        flat
          ? undefined
          : {
              transform: `rotateY(${i * (step ?? 72)}deg) translateZ(var(--ring-r))`,
              backfaceVisibility: 'hidden',
            }
      }
      className={[
        'flex flex-col border border-white/10 bg-surface/80 p-5 backdrop-blur-sm md:p-6',
        flat
          ? 'w-full'
          : // Phone width stays as it was; large screens get a wider face.
            'absolute top-1/2 left-1/2 w-[clamp(13rem,64vw,17rem)] -translate-x-1/2 -translate-y-1/2 lg:w-[22rem]',
      ].join(' ')}
    >
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[0.6rem] tracking-[0.22em] text-ember-400">
          {spec.index}
        </span>
        <span className="font-mono text-[0.6rem] tracking-[0.22em] text-muted/70 uppercase">
          {spec.label}
        </span>
      </div>

      <div className="relative mt-4 aspect-[4/3] overflow-hidden bg-gradient-to-b from-white/[0.04] to-transparent">
        <img
          src={spec.image}
          alt={spec.alt}
          width={900}
          height={675}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>

      <p className="mt-5 flex items-baseline gap-2">
        <span className="font-display text-[2.9rem] leading-[0.85] font-extrabold tracking-[-0.02em] text-bone">
          {spec.value}
        </span>
        {spec.unit && (
          <span className="font-mono text-[0.64rem] tracking-[0.14em] text-ember-400 uppercase">
            {spec.unit}
          </span>
        )}
      </p>

      <p className="mt-3 text-[0.82rem] leading-[1.6] text-muted">{spec.body}</p>
    </article>
  )
}
