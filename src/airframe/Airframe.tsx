import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CompareSlider } from './CompareSlider'
import { prefersReducedMotion } from '../hero/heroState'

gsap.registerPlugin(ScrollTrigger)

// Written against what the two photographs actually show. Note the wing is a
// built-up spar-and-rib structure under fabric, not a metal skin — an earlier
// draft claimed metal skinning, which the bare-frame image plainly contradicts.
const FACTS = [
  { label: 'Fuselage', value: 'Welded 4130 steel tube' },
  { label: 'Wing', value: 'Aluminium spar and ribs' },
  { label: 'Covering', value: 'Fabric, doped and painted' },
  { label: 'Gear', value: 'Spring steel, oversized tyres' },
  { label: 'Inspection', value: 'Structure open at recover' },
]

/**
 * Scroll distance the reveal is spread over, on top of the sticky viewport.
 * 80dvh is roughly five wheel notches end to end — raise it to slow the
 * reveal down, lower it to make it snappier.
 */
const TRAVEL_DVH = 80

export function Airframe() {
  const [still] = useState(prefersReducedMotion)
  const runway = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const hint = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const runwayEl = runway.current
    const stageEl = stage.current
    if (still || !runwayEl || !stageEl) return

    const progress = { p: 0 }

    // Opens fully on the bare frame and wipes left to reveal the finished
    // aircraft. Scrolling back up runs it the other way, so the frame is
    // restored before the section hands back.
    const apply = (p: number) => {
      stageEl.style.setProperty('--split', (100 - p * 100) + '%')
      if (hint.current) hint.current.style.opacity = String(Math.max(0, 1 - p * 8))
    }

    apply(0)

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: runwayEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
        animation: gsap.to(progress, {
          p: 1,
          ease: 'none',
          onUpdate: () => apply(progress.p),
        }),
      })
    }, runwayEl)

    return () => {
      ctx.revert()
      stageEl.style.removeProperty('--split')
      hint.current?.style.removeProperty('opacity')
    }
  }, [still])

  const header = (
    <>
      <p className="font-mono text-[0.62rem] tracking-[0.26em] text-ember-400 uppercase">
        Airframe
      </p>
      <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <h2 className="max-w-[16ch] font-display text-[clamp(2.1rem,5vw,4rem)] leading-[0.88] font-extrabold tracking-[-0.02em] text-bone uppercase">
          Down to the frame
        </h2>
        <p className="airframe-intro max-w-[44ch] text-[0.85rem] leading-[1.55] text-muted md:text-[0.95rem] lg:text-right">
          Welded tube, aluminium ribs, fabric over the top — the way a backcountry aeroplane
          has always been built. Keep scrolling to see the same airframe finished.
        </p>
      </div>
    </>
  )

  const facts = (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-white/10 pt-4 sm:grid-cols-3 lg:grid-cols-5">
      {FACTS.map(({ label, value }) => (
        <div key={label}>
          <dt className="font-mono text-[0.52rem] tracking-[0.2em] text-muted/70 uppercase md:text-[0.56rem]">
            {label}
          </dt>
          <dd className="mt-1 font-mono text-[0.62rem] leading-[1.45] tracking-[0.06em] text-bone uppercase md:text-[0.68rem]">
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )

  // Reduced motion gets no runway and no scroll-driven wipe — just the
  // comparison parked halfway so both states are visible at once.
  if (still) {
    return (
      <section
        id="airframe"
        className="relative border-t border-white/8 bg-void py-[clamp(4rem,10vh,7rem)]"
      >
        <div className="content">
          {header}
          <div className="mt-10">
            <CompareSlider
              before={{ src: '/airframe/before.webp', alt: BEFORE_ALT }}
              after={{ src: '/airframe/after.webp', alt: AFTER_ALT }}
              beforeLabel="Bare frame"
              afterLabel="Finished"
              hint=""
              start={50}
              interactive={false}
              className="compare--responsive compare--static"
            />
          </div>
          <div className="mt-10">{facts}</div>
        </div>
      </section>
    )
  }

  return (
    <div
      ref={runway}
      id="airframe"
      className="relative border-t border-white/8"
      style={{ height: `calc(100dvh + ${TRAVEL_DVH}dvh)` }}
    >
      {/* One viewport, top to bottom: header, the comparison filling whatever
          is left, then the construction notes. The stage flexes rather than
          holding an aspect ratio, so this fits at any window height. */}
      <section className="sticky top-0 flex h-[100dvh] flex-col overflow-hidden bg-void">
        <div className="content pt-[clamp(2.5rem,7vh,4.5rem)]">{header}</div>

        <div className="content flex min-h-0 flex-1 flex-col py-[clamp(1rem,3vh,2rem)]">
          <CompareSlider
            before={{ src: '/airframe/before.webp', alt: BEFORE_ALT }}
            after={{ src: '/airframe/after.webp', alt: AFTER_ALT }}
            beforeLabel="Bare frame"
            afterLabel="Finished"
            hint=""
            start={100}
            interactive={false}
            stageRef={stage}
            className="compare--fill compare--static"
          />
        </div>

        <div className="content pb-[clamp(1.5rem,5vh,3rem)]">
          <div className="mb-4 flex items-center justify-end">
            <span
              ref={hint}
              aria-hidden="true"
              className="font-mono text-[0.56rem] tracking-[0.24em] text-muted/70 uppercase"
            >
              Scroll to reveal
            </span>
          </div>
          {facts}
        </div>
      </section>
    </div>
  )
}

const BEFORE_ALT =
  'A bare welded steel tube airframe in a hangar, uncovered, with engine, propeller and landing gear fitted'
const AFTER_ALT =
  'The same aircraft photographed from the same position once covered and painted, finished in yellow with green trim'
