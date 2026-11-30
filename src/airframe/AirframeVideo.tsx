import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '../hero/heroState'

/**
 * Full-bleed clip under the before/after comparison.
 *
 * Plays once and holds on its last frame — no `loop`, and the observer
 * disconnects after the first run so it never restarts. A reload starts it
 * over, because nothing about "already played" is persisted.
 *
 * It starts on scroll rather than on page load. The clip sits roughly nine
 * viewports down; autoplaying at load would mean it had finished long before
 * anyone reached it, and they would only ever meet a frozen last frame.
 */
export function AirframeVideo() {
  const video = useRef<HTMLVideoElement>(null)
  const [still] = useState(prefersReducedMotion)

  // Belt and braces for the layout shift above: even with the size declared,
  // tell ScrollTrigger to re-measure once the media is really in. Anything
  // below this element depends on those positions being right.
  useEffect(() => {
    const el = video.current
    if (!el) return
    const remeasure = () => ScrollTrigger.refresh()
    el.addEventListener('loadedmetadata', remeasure)
    return () => el.removeEventListener('loadedmetadata', remeasure)
  }, [])

  useEffect(() => {
    const el = video.current
    // Under reduced motion nothing plays by itself; the element gets controls
    // instead so it stays the visitor's choice.
    if (!el || still) return

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          io.disconnect()
          // Autoplay can still be refused even when muted. Falling back to
          // controls is better than a clip that silently never plays.
          el.play().catch(() => {
            el.controls = true
          })
        }
      },
      { threshold: 0.4 },
    )

    io.observe(el)
    return () => io.disconnect()
  }, [still])

  return (
    <section className="relative w-full bg-void">
      <video
        ref={video}
        className="block h-auto w-full"
        src="/airframe/airframe.mp4"
        // Not decorative. Without intrinsic dimensions the element occupies
        // ~150px until metadata arrives, then jumps to its real height — and
        // everything below it shifts down by the difference. ScrollTrigger
        // caches its positions before that happens, so the avionics sequence
        // fired several hundred pixels early, while still below the fold.
        // Declaring the size reserves the space from the first paint.
        width={1280}
        height={720}
        // `muted` is not decoration — browsers refuse autoplay without it.
        muted
        playsInline
        preload="auto"
        controls={still}
        aria-label="Clip of the airframe being built up from the bare steel tube structure"
      />
    </section>
  )
}
