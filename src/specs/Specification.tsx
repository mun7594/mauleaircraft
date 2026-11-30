import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SPECS } from './specData'
import { SpecCard } from './SpecCard'
import { prefersReducedMotion } from '../hero/heroState'

gsap.registerPlugin(ScrollTrigger)

const STEP = 360 / SPECS.length // degrees between neighbouring cards
const TURNS = SPECS.length - 1 // transitions needed to visit every card

export function Specification() {
  // Read once on mount rather than per frame. The preference changing
  // mid-session is not worth a listener here.
  const [still] = useState(prefersReducedMotion)

  const runway = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const dots = useRef<HTMLDivElement>(null)
  const bigIndex = useRef<HTMLParagraphElement>(null)
  const bigLabel = useRef<HTMLParagraphElement>(null)

  useLayoutEffect(() => {
    const runwayEl = runway.current
    const ringEl = ring.current
    if (still || !runwayEl || !ringEl) return

    const cards = Array.from(
      ringEl.querySelectorAll<HTMLElement>('[data-spec-card]'),
    )
    const dotEls = Array.from(
      dots.current?.querySelectorAll<HTMLElement>('[data-dot]') ?? [],
    )

    let lastIndex = -1
    const progress = { p: 0 }

    const apply = (p: number) => {
      const rot = -p * STEP * TURNS
      ringEl.style.transform = `rotateY(${rot}deg)`

      // Fade each card by how far its face has turned from the viewer.
      cards.forEach((card, i) => {
        const facing = Math.cos(((i * STEP + rot) * Math.PI) / 180)
        const t = Math.max(0, facing)
        card.style.opacity = String(0.1 + 0.9 * Math.pow(t, 1.3))
      })

      // Text and dots only change when the facing card does, not every frame.
      const index = Math.round(p * TURNS)
      if (index !== lastIndex) {
        lastIndex = index
        dotEls.forEach((dot, i) => {
          dot.dataset.on = i === index ? 'true' : 'false'
        })
        if (bigIndex.current) bigIndex.current.textContent = SPECS[index].index
        if (bigLabel.current) bigLabel.current.textContent = SPECS[index].label
      }
    }

    apply(0)

    // Same approach as the hero: native sticky holds the panel, ScrollTrigger
    // only reports progress, and a single 0 -> 1 proxy carries the scrub.
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: runwayEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        // Settles each card square to the viewer instead of leaving the ring
        // parked at an angle.
        //
        // `inertia: false` matters: by default ScrollTrigger projects where the
        // scroll was heading and snaps there. A fast flick, an anchor jump or a
        // PageDown then reads as enormous velocity and throws the ring several
        // cards past the one you were looking at. Nearest-point snapping is the
        // right behaviour for a discrete carousel.
        snap: {
          snapTo: 1 / TURNS,
          duration: 0.35,
          delay: 0.06,
          inertia: false,
          ease: 'power2.inOut',
        },
        animation: gsap.to(progress, { p: 1, ease: 'none', onUpdate: () => apply(progress.p) }),
      })
    }, runwayEl)

    return () => {
      ctx.revert()
      ringEl.removeAttribute('style')
      // Only the opacity is ours; the transform is React-owned.
      for (const card of cards) card.style.opacity = ''
    }
  }, [still])

  const heading = (
    <div className="content">
      <p className="font-mono text-[0.62rem] tracking-[0.26em] text-ember-400 uppercase">
        Specification
      </p>
      <h2 className="mt-4 max-w-[18ch] font-display text-[clamp(2.4rem,6vw,4.6rem)] leading-[0.88] font-extrabold tracking-[-0.02em] text-bone uppercase">
        Five numbers that matter
      </h2>
    </div>
  )

  // Reduced motion gets the same content as a plain stack. No ring, no pinning,
  // no scroll-driven rotation to sit through.
  if (still) {
    return (
      <section id="specification" className="relative border-t border-white/8 bg-void py-24">
        {heading}
        <div className="content mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SPECS.map((spec, i) => (
            <SpecCard key={spec.id} spec={spec} i={i} flat />
          ))}
        </div>
      </section>
    )
  }

  return (
    // Runway supplies the scroll distance; the panel inside sticks to the top.
    <div ref={runway} id="specification" className="relative h-[420dvh] border-t border-white/8">
      <section className="sticky top-0 flex h-[100dvh] flex-col overflow-hidden bg-void">
        <span className="glow-spec" aria-hidden="true" />

        <div className="relative z-10 pt-[clamp(3.5rem,9vh,6rem)]">{heading}</div>

        <div className="relative z-10 flex-1">
          {/*
            Readout for the card currently facing the viewer. Fills the column
            the headline leaves empty, and gives the rotation somewhere to
            register other than the ring itself.
          */}
          {/*
            `inset-0`, not `inset-y-0 left-0`. Without a right edge the box
            shrink-wraps its contents, and the `.content` container inside then
            resolves its padding against that narrow box instead of the
            viewport — putting the readout outside the shared content edge that
            every other section lines up to.
          */}
          <div className="pointer-events-none absolute inset-0 hidden items-center lg:flex">
            <div className="content">
              <p
                ref={bigIndex}
                className="font-display text-[7rem] leading-none font-extrabold tracking-[-0.03em] text-transparent [-webkit-text-stroke:1px_rgba(245,243,240,0.22)]"
              >
                01
              </p>
              <p
                ref={bigLabel}
                className="mt-4 font-mono text-[0.72rem] tracking-[0.24em] text-ember-400 uppercase"
              >
                Powerplant
              </p>
            </div>
          </div>

          {/*
            The stage. `perspective` lives here and `preserve-3d` on the ring,
            so the cards keep real depth instead of being flattened.

            The perspective is deliberately long and the radius short. Pulled
            closer, the off-axis angle stacks on top of each card's own 72°
            rotation and the neighbours collapse to four-pixel slivers — the
            ring stops reading as a ring at all.
          */}
          <div className="absolute inset-0 [perspective:2200px]">
            <div
              ref={ring}
              // Radius opens up with the card, so the wider faces do not crowd
              // their neighbours on the ring.
              className="absolute inset-0 [--ring-r:13rem] [transform-style:preserve-3d] md:[--ring-r:20rem] lg:[--ring-r:24rem]"
            >
              {SPECS.map((spec, i) => (
                <SpecCard key={spec.id} spec={spec} i={i} step={STEP} />
              ))}
            </div>
          </div>
        </div>

        <div className="content relative z-10 pb-[clamp(2rem,6vh,3.5rem)]">
          <div className="flex items-center justify-between gap-6">
            <div ref={dots} className="flex items-center gap-2.5">
              {SPECS.map((spec, i) => (
                <span
                  key={spec.id}
                  data-dot
                  data-on={i === 0 ? 'true' : 'false'}
                  className="h-[3px] w-5 bg-white/15 transition-colors duration-300 md:w-8 data-[on=true]:bg-ember-500"
                />
              ))}
            </div>
            <p className="font-mono text-[0.58rem] whitespace-nowrap tracking-[0.22em] text-muted/70 uppercase">
              Scroll<span className="hidden sm:inline"> to rotate</span>
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
