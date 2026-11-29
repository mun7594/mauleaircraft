import { useCallback, useEffect, useRef, useState } from 'react'
import { spinProgress } from './heroState'
import { useDragRotate } from './useDragRotate'

/**
 * The visible drag affordance.
 *
 * Not decoration — the track is a real control, and the handle reports the
 * aircraft's current yaw. Dragging the track and dragging the aircraft itself
 * run through the same state, so the two can never disagree.
 */
export function DragControl() {
  const track = useRef<HTMLDivElement>(null)
  const handle = useRef<HTMLSpanElement>(null)
  const [engaged, setEngaged] = useState(false)

  const onEngage = useCallback(() => setEngaged(true), [])
  // The track is far narrower than the stage, so it needs more turn per pixel.
  useDragRotate(track, { scale: 3.2, onEngage })

  useEffect(() => {
    let raf = 0
    const tick = () => {
      const el = handle.current
      if (el) el.style.transform = `translateX(${spinProgress() * 100}cqw)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div data-hero="drag" className="select-none">
      <p className="mb-3 flex items-center gap-2.5 font-mono text-[0.68rem] font-medium tracking-[0.22em] text-ember-400 uppercase">
        <svg aria-hidden="true" width="20" height="10" viewBox="0 0 18 9" fill="none">
          <path
            d="M4 1 1 4.5 4 8M14 1l3 3.5L14 8M1.5 4.5h15"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="square"
          />
        </svg>
        Drag to rotate
      </p>

      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label="Rotate the aircraft"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuetext="Drag horizontally to rotate the aircraft"
        className="group relative h-9 w-[clamp(10rem,18vw,16rem)] cursor-grab touch-pan-y data-[dragging]:cursor-grabbing"
      >
        <span className="absolute inset-x-0 top-1/2 block h-px -translate-y-1/2 bg-gradient-to-r from-ember-500/70 via-white/25 to-transparent" />
        {/* cqw units resolve against this container, so the handle travels its
            full width without JavaScript measuring anything. */}
        <span className="absolute inset-y-0 left-0 block w-[calc(100%-2rem)] [container-type:inline-size]">
          <span
            ref={handle}
            className={[
              'absolute top-1/2 left-0 block h-8 w-8 -translate-y-1/2 bg-ember-500',
              'shadow-[0_0_20px_rgba(225,29,42,0.65)] transition-colors group-hover:bg-ember-400',
              // Pulses until first use, then stops — a hint that keeps
              // pulsing after you have taken the point is just noise.
              engaged ? '' : 'drag-hint',
            ].join(' ')}
          >
            <span className="absolute top-1/2 left-1/2 block h-3 w-3 -translate-x-1/2 -translate-y-1/2 border border-bone/80" />
          </span>
        </span>
      </div>

      {!engaged && (
        <p
          aria-hidden="true"
          className="mt-3 font-mono text-[0.58rem] tracking-[0.2em] text-muted uppercase"
        >
          or drag the aircraft
        </p>
      )}
    </div>
  )
}
