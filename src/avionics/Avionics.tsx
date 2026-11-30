import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Attitude, Dial, Heading } from './Instruments'
import { EQUIPMENT, INDICATION, READOUTS } from './avionicsData'
import { prefersReducedMotion } from '../hero/heroState'

gsap.registerPlugin(ScrollTrigger)

/**
 * Avionics as a power-on sequence.
 *
 * Deliberately not scroll-scrubbed. The hero, the specification ring and the
 * airframe wipe are all tied to scroll position; this one runs once on its own
 * clock when the section arrives, which is the only place on the page with that
 * rhythm — and it is what a panel actually does when you switch the master on.
 *
 * Nothing here pins either. Four scroll-driven panels would be too long a page.
 */
export function Avionics() {
  const [still] = useState(prefersReducedMotion)
  const root = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return

    const ctx = gsap.context(() => {
      const needles = gsap.utils.toArray<SVGGElement>('[data-av="needle"]', el)
      const readouts = gsap.utils.toArray<HTMLElement>('[data-av="readout"]', el)

      // Final state, applied either as the end of the sequence or immediately.
      const settle = () => {
        needles.forEach((n) => {
          gsap.set(n, { rotation: Number(n.dataset.angle), svgOrigin: '100 100' })
        })
        gsap.set('[data-av="card"]', { rotation: -INDICATION.heading, svgOrigin: '100 100' })
        gsap.set('[data-av="horizon"]', {
          rotation: INDICATION.bank,
          y: INDICATION.pitch * 2.2,
          svgOrigin: '100 100',
        })
        gsap.set('[data-av="glow"]', { opacity: 1 })
        gsap.set('[data-av="face"]', { opacity: 1 })
        readouts.forEach((r) => {
          r.textContent = Number(r.dataset.value).toFixed(Number(r.dataset.decimals))
        })
        const status = el.querySelector('[data-av="status"]')
        if (status) status.textContent = 'Ready'
      }

      if (still) {
        settle()
        return
      }

      // Powered down.
      gsap.set(needles, { rotation: (_i, t: SVGGElement) => Number(t.dataset.from ?? -135), svgOrigin: '100 100' })
      gsap.set('[data-av="card"]', { rotation: 0, svgOrigin: '100 100' })
      gsap.set('[data-av="horizon"]', { rotation: 24, y: -46, svgOrigin: '100 100' })
      gsap.set('[data-av="glow"]', { opacity: 0 })
      gsap.set('[data-av="face"]', { opacity: 0.25 })
      readouts.forEach((r) => (r.textContent = '— — —'))

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'power2.out' },
      })

      // Backlight, then the faces, then the indications settle. Needles
      // overshoot slightly because a real one does — it is driven to position,
      // not placed there.
      tl.to('[data-av="glow"]', { opacity: 1, duration: 0.5 }, 0)
        .to('[data-av="face"]', { opacity: 1, duration: 0.7, stagger: 0.08 }, 0.1)
        .to(
          needles,
          {
            rotation: (_i, t: SVGGElement) => Number(t.dataset.angle),
            svgOrigin: '100 100',
            duration: 1.9,
            ease: 'elastic.out(1, 0.68)',
            stagger: 0.14,
          },
          0.45,
        )
        .to(
          '[data-av="card"]',
          { rotation: -INDICATION.heading, svgOrigin: '100 100', duration: 2.1, ease: 'power3.out' },
          0.55,
        )
        .to(
          '[data-av="horizon"]',
          {
            rotation: INDICATION.bank,
            y: INDICATION.pitch * 2.2,
            svgOrigin: '100 100',
            duration: 2.2,
            ease: 'power3.out',
          },
          0.5,
        )

      // Frequencies count rather than appear, so the strip reads as a tuner
      // settling rather than text swapping in.
      readouts.forEach((r, i) => {
        const target = Number(r.dataset.value)
        const decimals = Number(r.dataset.decimals)
        const counter = { v: decimals ? target * 0.955 : 0 }
        tl.to(
          counter,
          {
            v: target,
            duration: 1.1,
            ease: 'power2.out',
            onUpdate: () => (r.textContent = counter.v.toFixed(decimals)),
          },
          0.7 + i * 0.12,
        )
      })

      tl.call(() => {
        const status = el.querySelector('[data-av="status"]')
        if (status) status.textContent = 'Ready'
      }, undefined, 2.3)

      /**
       * Once the panel is up, all four instruments stay alive rather than
       * freezing on their indications.
       *
       * This is a live panel, not a repeating boot: cycling the whole power-on
       * would read as an avionics stack rebooting every few seconds. Each
       * instrument instead wanders a little either side of what it already
       * reads, which is what they actually do in the air.
       *
       * The periods are deliberately mismatched and non-multiples, so the four
       * never line up into a single visible pulse.
       */
      const goLive = () => {
        needles.forEach((n, i) => {
          const base = Number(n.dataset.angle)
          const amp = Number(n.dataset.drift ?? 6)
          gsap.fromTo(
            n,
            { rotation: base - amp, svgOrigin: '100 100' },
            {
              rotation: base + amp,
              svgOrigin: '100 100',
              duration: 3.1 + i * 1.3,
              ease: 'sine.inOut',
              repeat: -1,
              yoyo: true,
            },
          )
        })

        gsap.fromTo(
          '[data-av="card"]',
          { rotation: -INDICATION.heading - 5, svgOrigin: '100 100' },
          {
            rotation: -INDICATION.heading + 5,
            svgOrigin: '100 100',
            duration: 7.4,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
          },
        )

        gsap.fromTo(
          '[data-av="horizon"]',
          {
            rotation: INDICATION.bank - 3.5,
            y: INDICATION.pitch * 2.2 - 4,
            svgOrigin: '100 100',
          },
          {
            rotation: INDICATION.bank + 3.5,
            y: INDICATION.pitch * 2.2 + 4,
            svgOrigin: '100 100',
            duration: 5.3,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
          },
        )
      }

      tl.call(goLive, undefined, 2.5)

      ScrollTrigger.create({
        trigger: el,
        // The instruments sit well below the heading, so the section's top
        // crossing the fold is far too early — the whole 2.4s sequence would
        // play out before a single gauge was on screen. Wait until the panel
        // itself is in view.
        start: 'top 45%',
        once: true,
        onEnter: () => tl.play(),
      })
    }, el)

    return () => ctx.revert()
  }, [still])

  return (
    <section
      ref={root}
      id="avionics"
      className="relative border-t border-white/8 bg-void py-[clamp(4rem,11vh,7.5rem)]"
    >
      {/* Panel backlight. Comes up first, so the faces read as being lit
          rather than simply becoming visible. */}
      <div
        data-av="glow"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/4 h-1/2 opacity-0"
        style={{
          background:
            'radial-gradient(55% 60% at 50% 45%, rgba(225,29,42,0.16) 0%, rgba(225,29,42,0) 70%)',
        }}
      />

      <div className="content relative">
        <p className="font-mono text-[0.62rem] tracking-[0.26em] text-ember-400 uppercase">
          Avionics
        </p>

        <div className="mt-3 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <h2 className="max-w-[16ch] font-display text-[clamp(2.1rem,5.4vw,4.2rem)] leading-[0.88] font-extrabold tracking-[-0.02em] text-bone uppercase">
            Everything comes up
          </h2>
          <p className="max-w-[42ch] text-[0.88rem] leading-[1.55] text-muted md:text-[0.95rem] lg:text-right">
            Master on, and the panel runs its own self test before it tells you anything. These
            are the indications it settles at.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 md:mt-16 lg:grid-cols-4 lg:gap-x-10">
          <div data-av="face" className="opacity-25">
            <Dial
              caption="Airspeed"
              unit="Knots"
              min={40}
              max={200}
              value={INDICATION.airspeed}
              majorStep={20}
              minorStep={10}
              // About six knots either side.
              drift={10}
            />
          </div>
          <div data-av="face" className="opacity-25">
            <Attitude caption="Attitude" unit="Pitch and bank" />
          </div>
          <div data-av="face" className="opacity-25">
            <Dial
              caption="Altimeter"
              unit="Feet × 1000"
              min={0}
              max={10}
              value={INDICATION.altitude / 1000}
              majorStep={1}
              minorStep={0.5}
              startAngle={0}
              sweep={360}
              // Roughly a hundred feet either side.
              drift={4}
            />
          </div>
          <div data-av="face" className="opacity-25">
            <Heading caption="Heading" unit="Degrees magnetic" />
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-x-10 gap-y-5 border-t border-white/10 pt-6 md:mt-16">
          {READOUTS.map((r) => (
            <div key={r.label}>
              <p className="font-mono text-[0.52rem] tracking-[0.2em] text-muted/70 uppercase">
                {r.label}
              </p>
              <p
                data-av="readout"
                data-value={r.value}
                data-decimals={r.decimals}
                className="mt-1 font-mono text-[1.15rem] tracking-[0.08em] text-ember-400 tabular-nums md:text-[1.35rem]"
              >
                — — —
              </p>
            </div>
          ))}
          <div className="ml-auto text-right">
            <p className="font-mono text-[0.52rem] tracking-[0.2em] text-muted/70 uppercase">
              Status
            </p>
            <p
              data-av="status"
              className="mt-1 font-mono text-[0.72rem] tracking-[0.2em] text-bone uppercase"
            >
              Self test
            </p>
          </div>
        </div>

        <dl className="mt-12 grid grid-cols-1 gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          {EQUIPMENT.map(({ label, value }) => (
            <div key={label} className="border-t border-white/8 pt-4">
              <dt className="font-mono text-[0.54rem] tracking-[0.2em] text-muted/70 uppercase">
                {label}
              </dt>
              <dd className="mt-1.5 font-mono text-[0.68rem] leading-[1.5] tracking-[0.06em] text-bone uppercase">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
