import { useEffect, useRef, useState } from 'react'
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
        className="block w-full"
        src="/airframe/airframe.mp4"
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
