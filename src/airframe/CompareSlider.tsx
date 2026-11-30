import { useEffect, useRef } from 'react'

/**
 * Before / after comparison slider.
 *
 * Ported from the standalone `before-after-slider.html` component. The
 * behaviour is unchanged — pointer drag anywhere on the image, keyboard on the
 * handle, and one slow sweep on first view so people realise it is draggable.
 *
 * What changed in the port:
 *  - the chips, bar, handle and hint are authored in JSX rather than injected,
 *    so React owns the DOM it renders
 *  - the split lives in a CSS custom property written imperatively, never in
 *    React state; dragging must not re-render the tree
 *  - themed to the site tokens instead of the original's blue
 */
type Props = {
  before: { src: string; alt: string }
  after: { src: string; alt: string }
  beforeLabel?: string
  afterLabel?: string
  hint?: string
  /** Opening split position, 0-100. */
  start?: number
  /**
   * CSS aspect-ratio for the stage. Leave unset to drive `--cmp-ratio` from a
   * class instead — an inline style would beat any responsive utility, and the
   * stage needs a different shape on a phone than on a desktop.
   */
  ratio?: string
  className?: string
  ariaLabel?: string
  /**
   * False when something else owns the split — the airframe section drives it
   * from scroll position. Pointer dragging and scroll control cannot coexist:
   * the divider would snap back to the scroll position the instant you moved
   * the page after a drag.
   */
  interactive?: boolean
  /** Lets a parent reach the stage to write `--split` itself. */
  stageRef?: React.RefObject<HTMLDivElement | null>
}

export function CompareSlider({
  before,
  after,
  beforeLabel = 'Before',
  afterLabel = 'After',
  hint = 'Drag',
  start = 52,
  ratio,
  className = '',
  ariaLabel = 'Drag to compare the before and after images',
  interactive = true,
  stageRef,
}: Props) {
  const internalStage = useRef<HTMLDivElement>(null)
  const stage = stageRef ?? internalStage
  const handle = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = stage.current
    if (!el) return
    // Whoever owns the split still needs the opening position set once.
    el.style.setProperty('--split', start + '%')
  }, [stage, start])

  useEffect(() => {
    if (!interactive) return
    const el = stage.current
    const knob = handle.current
    if (!el || !knob) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let split = start
    let dragging = false
    let touched = false

    const set = (v: number) => {
      split = Math.max(0, Math.min(100, v))
      el.style.setProperty('--split', split + '%')
      knob.setAttribute('aria-valuenow', String(Math.round(split)))
      knob.setAttribute('aria-valuetext', Math.round(split) + '% before')
    }

    const fromEvent = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      set(((e.clientX - r.left) / r.width) * 100)
    }

    const markTouched = () => {
      if (touched) return
      touched = true
      el.classList.add('is-touched')
    }

    set(split)

    const down = (e: PointerEvent) => {
      dragging = true
      markTouched()
      el.classList.add('is-dragging')
      try {
        el.setPointerCapture(e.pointerId)
      } catch {
        /* capture is a nicety, not a requirement */
      }
      fromEvent(e)
    }
    const move = (e: PointerEvent) => {
      if (dragging) fromEvent(e)
    }
    const up = () => {
      dragging = false
      el.classList.remove('is-dragging')
    }

    const keydown = (e: KeyboardEvent) => {
      const step = e.shiftKey ? 12 : 4
      if (e.key === 'ArrowLeft') { set(split - step); markTouched(); e.preventDefault() }
      if (e.key === 'ArrowRight') { set(split + step); markTouched(); e.preventDefault() }
      if (e.key === 'Home') { set(0); markTouched(); e.preventDefault() }
      if (e.key === 'End') { set(100); markTouched(); e.preventDefault() }
    }

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('pointerleave', up)
    knob.addEventListener('focus', markTouched)
    knob.addEventListener('keydown', keydown)

    // Discoverability: one slow sweep the first time it comes into view.
    // Without it most visitors never realise the image is draggable at all.
    let raf = 0
    let timer = 0
    let io: IntersectionObserver | undefined

    const sweep = () => {
      if (touched) return
      const from = Math.min(100, start + 24)
      let t0: number | null = null
      const DUR = 1400
      set(from)
      timer = window.setTimeout(() => {
        const step = (ts: number) => {
          if (touched) return set(start)
          if (t0 === null) t0 = ts
          const p = Math.min((ts - t0) / DUR, 1)
          set(from + (start - from) * (1 - Math.pow(1 - p, 3)))
          if (p < 1) raf = requestAnimationFrame(step)
        }
        raf = requestAnimationFrame(step)
      }, 700)
    }

    if (!reduced) {
      io = new IntersectionObserver(
        (entries) => {
          for (const en of entries) {
            if (en.isIntersecting) {
              sweep()
              io?.disconnect()
            }
          }
        },
        { threshold: 0.35 },
      )
      io.observe(el)
    }

    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('pointerleave', up)
      knob.removeEventListener('focus', markTouched)
      knob.removeEventListener('keydown', keydown)
      io?.disconnect()
      cancelAnimationFrame(raf)
      clearTimeout(timer)
    }
  }, [interactive, stage, start])

  return (
    <div
      ref={stage}
      className={`compare ${className}`.trim()}
      style={ratio ? ({ '--cmp-ratio': ratio } as React.CSSProperties) : undefined}
    >
      {/* AFTER is the base layer, fully visible underneath. */}
      <div className="compare__layer">
        <img src={after.src} alt={after.alt} loading="lazy" decoding="async" />
      </div>

      {/* BEFORE sits on top, clipped to the split. aria-hidden because it is
          the same subject as the after image and would only repeat it. */}
      <div className="compare__layer compare__before" aria-hidden="true">
        <img src={before.src} alt="" loading="lazy" decoding="async" />
      </div>

      {beforeLabel && <span className="compare__chip compare__chip--before">{beforeLabel}</span>}
      {afterLabel && <span className="compare__chip compare__chip--after">{afterLabel}</span>}

      <div className="compare__bar" />

      <div
        ref={handle}
        className="compare__handle"
        // Only a control when it can actually be operated. Scroll-driven, it
        // is an indicator, and announcing a slider nobody can move is worse
        // than announcing nothing — both images carry alt text regardless.
        {...(interactive
          ? {
              role: 'slider' as const,
              tabIndex: 0,
              'aria-label': ariaLabel,
              'aria-valuemin': 0,
              'aria-valuemax': 100,
            }
          : { 'aria-hidden': true })}
      >
        <svg viewBox="0 0 30 30" aria-hidden="true">
          <path d="M12 9 L6 15 L12 21" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M18 9 L24 15 L18 21" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </div>

      {hint && (
        <span className="compare__hint" aria-hidden="true">
          {hint}
        </span>
      )}
    </div>
  )
}
