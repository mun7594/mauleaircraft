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
        // Measured against the section's *top* at both ends rather than its
        // bottom. Ending on `bottom` tied the travel to the section's height,
        // and since this section is shorter than the viewport that gave only a
        // few hundred pixels — the sentence was finished before the section was
        // even fully on screen.
        //
        // Starts past halfway up, so the section is already well on screen
        // before the first word lights, and runs on past the top so most of
        // the sentence is read while it sits in the middle of the view.
        start: 'top 55%',
        end: 'top -20%',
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
      className="relative border-t border-white/8 bg-void py-[clamp(4rem,11vh,7.5rem)]"
    >
      <div className="content grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <p className="max-w-[20ch] text-[clamp(1.7rem,3.6vw,3rem)] leading-[1.25] text-bone lg:max-w-none">
          {words.map((word, i) => (
            <span key={`${word}-${i}`} data-word className="transition-none">
              {word}
              {i < words.length - 1 ? ' ' : ''}
            </span>
          ))}
        </p>

        <div className="lg:order-last">
          <AirframeVideo />
        </div>
      </div>
    </section>
  )
}
