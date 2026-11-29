import { Suspense, lazy, useCallback, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { HeroNav } from './HeroNav'
import { HeroTitle } from './HeroTitle'
import { HeroActions } from './HeroActions'
import { ScrollCue } from './ScrollCue'
import { heroMotion, prefersReducedMotion } from './heroState'
import { useDragRotate } from './useDragRotate'

// Keeps three.js, R3F and Drei out of the initial bundle.
const HeroCanvas = lazy(() =>
  import('./HeroCanvas').then((m) => ({ default: m.HeroCanvas })),
)

gsap.registerPlugin(ScrollTrigger)

const CHROME = '[data-hero="eyebrow"], [data-hero="subtitle"], [data-hero="cta"], [data-hero="stats"], [data-hero="drag"]'

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const runway = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [modelReady, setModelReady] = useState(false)
  const onReady = useCallback(() => setModelReady(true), [])

  // Dragging anywhere over the stage turns the aircraft.
  useDragRotate(stage)

  useLayoutEffect(() => {
    const el = root.current
    const runwayEl = runway.current
    if (!el || !runwayEl) return

    const still = prefersReducedMotion()

    // Scoped explicitly rather than by selector string, so the same element
    // lists can be reused in the completion handler and the cleanup below.
    const lines = gsap.utils.toArray<HTMLElement>('[data-hero="title-line"] > span', el)
    const chromeEls = gsap.utils.toArray<HTMLElement>(CHROME, el)
    const titleEl = el.querySelector<HTMLElement>('[data-hero="title"]')
    const cueEl = el.querySelector<HTMLElement>('[data-hero="cue"]')

    const ctx = gsap.context(() => {

      // ---- Entrance ------------------------------------------------------
      // Deliberately NOT gated on the model loading. Gating it meant a slow or
      // failed GLB left the headline, copy and CTAs stuck at opacity 0 with no
      // way back. `.from()` keeps the resting DOM state visible, so if this
      // never runs the content is simply there.
      if (!still) {
        const tl = gsap.timeline({
          defaults: { ease: 'power3.out' },
          onComplete: () => {
            // Hand opacity and transform back to CSS, then retire.
            //
            // Two timelines animating one property is why the CTAs previously
            // failed to reappear on scroll-up: the finished entrance still held
            // a claim on opacity and fought the scrubbed tween. The headline
            // restored correctly only because nothing but the scroll timeline
            // ever touched its opacity.
            gsap.set([...lines, ...chromeEls], { clearProps: 'all' })
            tl.kill()
          },
        })

        tl.from(lines, { yPercent: 110, duration: 1.05, stagger: 0.085 }, 0.1)
          .from('[data-hero="eyebrow"]', { opacity: 0, y: 18, duration: 0.7 }, 0)
          .from(
            '[data-hero="subtitle"], [data-hero="cta"], [data-hero="stats"], [data-hero="drag"]',
            { opacity: 0, y: 18, duration: 0.8, stagger: 0.09 },
            0.55,
          )
          .from(heroMotion, { dolly: 1.32, duration: 2.1, ease: 'power2.inOut' }, 0)
      }

      heroMotion.dolly = 1

      // Reduced motion gets no pin and no scrub at all. Holding someone in
      // place to play an animation at them is exactly what the preference is
      // asking us not to do.
      if (still) return

      // ---- Scroll: a full turn, then the handoff --------------------------
      // Phase one scrubs the aircraft through a complete 360°, so nobody
      // reaches section two without having seen every side of it. Phase two
      // pulls the camera out and clears the copy, letting section two rise.
      const progress = { p: 0 }
      const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n)

      /** Fraction of the pin spent completing the turn. The rest is handoff. */
      const TURN = 0.62

      /**
       * Maps scroll progress to every scroll-linked value, explicitly.
       *
       * This deliberately does NOT use a tween per property. Scrubbed tweens
       * sample their own start values and defer their first write, and getting
       * them to reverse reliably alongside an entrance animation cost two
       * rounds of subtle, intermittent bugs where the copy never reappeared.
       * One proxy tweened 0 -> 1 has nothing to mis-sample, and plain arithmetic
       * is exactly as reversible going up as going down.
       */
      const applyScroll = (p: number) => {
        heroMotion.scrollSpin = clamp01(p / TURN) * Math.PI * 2

        const hand = clamp01((p - TURN) / (1 - TURN))
        heroMotion.dolly = 1 + hand * 0.5
        heroMotion.lift = hand * 0.5

        const fade = String(1 - clamp01(hand / 0.58))
        for (const node of chromeEls) node.style.opacity = fade

        if (cueEl) cueEl.style.opacity = String(1 - clamp01(p / 0.15))
        if (titleEl) {
          titleEl.style.transform = `translateY(${-22 * hand}%)`
          // Clears last, so the headline reads through most of the handoff.
          titleEl.style.opacity = String(1 - clamp01((hand - 0.5) / 0.5))
        }
      }

      // No `pin`. The hero is held in place by native `position: sticky` on the
      // runway element instead.
      //
      // ScrollTrigger's pin writes a counter-translate to the pinned section on
      // every scroll tick. Browser scrolling is async-composited, so there are
      // frames where the page has scrolled but that counter-transform has not
      // landed yet — the nav and headline visibly shift and snap back. Dragging
      // never showed this because it only moves the camera, never the DOM.
      //
      // Sticky is handled by the compositor with no per-frame JavaScript, so
      // the hero simply does not move. ScrollTrigger is left to do the one
      // thing it is good at here: report progress.
      ScrollTrigger.create({
        trigger: runwayEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.6,
        // One proxy, 0 -> 1, carrying the scrub smoothing. Everything else is
        // derived from it in applyScroll.
        //
        // Note the title is moved via its own transform here rather than the
        // spans inside .title-line — those sit in an overflow:hidden box for
        // the entrance, and translating them would shear the letters in half.
        animation: gsap.to(progress, {
          p: 1,
          ease: 'none',
          onUpdate: () => applyScroll(progress.p),
        }),
      })
    }, el)

    return () => {
      ctx.revert()
      // applyScroll writes inline styles directly, which gsap.context does not
      // own and therefore will not revert.
      for (const node of [...chromeEls, titleEl, cueEl]) node?.removeAttribute('style')
    }
  }, [])

  return (
    // The runway supplies the scroll distance the hero animates across; the
    // hero sticks to the top of it. Under reduced motion the runway collapses
    // to one viewport, so there is nothing to scroll through and the hero
    // behaves like any ordinary section.
    <div ref={runway} className="relative h-[300dvh] motion-reduce:h-[100dvh]">
      <section
        ref={root}
        id="top"
        // dvh, never vh: the mobile address bar collapsing mid-scroll changes
        // vh and would drag the layout with it.
        className="sticky top-0 h-[100dvh] w-full overflow-hidden bg-void"
      >
        <div className="atmosphere" aria-hidden="true">
          <span className="grain" />
        </div>

        <HeroNav />
        <HeroTitle />

      {/*
        Layer 1 — the drag stage, holding the transparent canvas.

        The canvas itself is pointer-events:none; this wrapper takes the drag.
        It sits under the controls in layer 2, so CTAs stay clickable, and
        touch-pan-y leaves vertical page scrolling to the browser while
        horizontal movement turns the aircraft.

        On phones it is a band across the top rather than the full viewport.
        Full height at a 0.46 aspect means the fixed vertical FOV blows the
        aircraft up horizontally until it swallows the headline, and there is
        no room for the occlusion to read anyway.
      */}
      <div
        ref={stage}
        className={[
          'absolute inset-x-0 top-[7dvh] z-20 h-[31dvh] touch-pan-y md:inset-0 md:h-full',
          'cursor-grab data-[dragging]:cursor-grabbing',
          'transition-opacity duration-700',
          modelReady ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      >
        <Suspense fallback={null}>
          <HeroCanvas onReady={onReady} />
        </Suspense>

        {/* Phones have no room for the slider, but drag still works on the
            band — so it needs saying, or nobody finds it. */}
        <p
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 font-mono text-[0.55rem] tracking-[0.2em] text-muted/50 uppercase md:hidden"
        >
          <svg width="16" height="8" viewBox="0 0 18 9" fill="none">
            <path
              d="M4 1 1 4.5 4 8M14 1l3 3.5L14 8M1.5 4.5h15"
              stroke="currentColor"
              strokeWidth="1.1"
              strokeLinecap="square"
            />
          </svg>
          Drag to rotate
        </p>
      </div>

        <div className="haze" aria-hidden="true" />

        <HeroActions />
        <ScrollCue />
      </section>
    </div>
  )
}
