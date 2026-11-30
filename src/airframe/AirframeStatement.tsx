import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AirframeVideo } from './AirframeVideo'
import { prefersReducedMotion } from '../hero/heroState'

gsap.registerPlugin(ScrollTrigger)

const STATEMENT =
  'Every tube cut, mitred and welded by hand, then wrapped in fabric drawn tight enough to ring under a knuckle.'

/** How many words are mid-transition at once. Higher reads softer. */
const SPREAD = 4

const DIM = 0.16

/**
 * Extra scroll the reveal is spread over, on top of the sticky viewport.
 * This is the slowness dial — raise it and the same words take longer.
 *
 * It exists because an unpinned reveal has a hard ceiling: the text scrolls
 * with the page, so the travel cannot exceed the span over which the sentence
 * is on screen at all. Pushing past that put the final words below the fold —
 * genuinely slower, but you could no longer watch it finish. Holding the
 * column still removes the ceiling.
 */
const TRAVEL_DVH = 95

export function AirframeStatement() {
  const [still] = useState(prefersReducedMotion)
  const root = useRef<HTMLElement>(null)
  const words = STATEMENT.split(' ')

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return

    const spans = gsap.utils.toArray<HTMLElement>('[data-word]', el)

    if (still) {
      for (const s of spans) s.style.opacity = '1'
      return
    }

    const progress = { p: 0 }

    // Each word's brightness is computed straight from scroll progress rather
    // than staggered through a tween. Same reasoning as the hero and the
    // specification ring: arithmetic reverses identically in both directions
    // and has no start value to mis-sample.
    const apply = (p: number) => {
      const reach = p * (spans.length + SPREAD)
      spans.forEach((span, i) => {
        const t = Math.max(0, Math.min(1, reach - i))
        span.style.opacity = String(DIM + (1 - DIM) * t)
      })
    }

    apply(0)

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        // The runway is the whole trigger now. The column inside is sticky, so
        // every pixel of this range is spent revealing with the sentence held
        // in view — none of it is lost to the text travelling off screen.
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
        animation: gsap.to(progress, {
          p: 1,
          ease: 'none',
          onUpdate: () => apply(progress.p),
        }),
      })
    }, el)

    return () => {
      ctx.revert()
      for (const s of spans) s.style.removeProperty('opacity')
    }
  }, [still])

  return (
    <section
      ref={root}
      className="relative border-t border-white/8 bg-void"
      // Reduced motion needs no runway: there is no reveal to scroll through,
      // so the section collapses to its content.
      style={still ? undefined : { height: `calc(100dvh + ${TRAVEL_DVH}dvh)` }}
    >
      <div
        className={
          still
            ? 'py-[clamp(4rem,11vh,7.5rem)]'
            : 'sticky top-0 flex h-[100dvh] items-center overflow-hidden'
        }
      >
        <span className="glow-statement" aria-hidden="true" />

        <div className="content relative z-10 grid w-full items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <p className="max-w-[20ch] text-[clamp(1.7rem,3.6vw,3rem)] leading-[1.2] font-bold tracking-[-0.015em] text-bone lg:max-w-none">
            {words.map((word, i) => (
              <span key={`${word}-${i}`} data-word>
                {word}
                {i < words.length - 1 ? ' ' : ''}
              </span>
            ))}
          </p>

          <div className="lg:order-last">
            <AirframeVideo />
          </div>
        </div>
      </div>
    </section>
  )
}
