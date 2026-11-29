import { useEffect, type RefObject } from 'react'
import { DRAG_SENSITIVITY, heroMotion } from './heroState'

type Options = {
  /** Multiplier on the base sensitivity. The slider track is shorter than the
      stage, so it turns the aircraft faster per pixel. */
  scale?: number
  /** Called when a drag starts, so the affordance can stop hinting. */
  onEngage?: () => void
}

/**
 * Turns horizontal pointer movement on `ref` into aircraft yaw.
 *
 * Writes straight to `heroMotion`; nothing here touches React state, so a drag
 * never triggers a re-render.
 */
export function useDragRotate(
  ref: RefObject<HTMLElement | null>,
  { scale = 1, onEngage }: Options = {},
) {
  useEffect(() => {
    const el = ref.current
    if (!el) return

    let lastX = 0
    let activeId: number | null = null

    const down = (e: PointerEvent) => {
      // Ignore secondary buttons, and anything starting on a real control.
      if (e.button !== 0) return
      if ((e.target as HTMLElement).closest('a, button')) return

      activeId = e.pointerId
      lastX = e.clientX
      heroMotion.dragging = true
      heroMotion.spinVelocity = 0
      el.setPointerCapture(e.pointerId)
      el.dataset.dragging = 'true'
      onEngage?.()
    }

    const move = (e: PointerEvent) => {
      if (activeId !== e.pointerId || !heroMotion.dragging) return
      const dx = e.clientX - lastX
      lastX = e.clientX
      const delta = dx * DRAG_SENSITIVITY * scale
      heroMotion.spin += delta
      // Feeds the throw. Smoothed so a single jittery frame cannot fling it.
      heroMotion.spinVelocity = heroMotion.spinVelocity * 0.6 + delta * 0.4
    }

    const up = (e: PointerEvent) => {
      if (activeId !== e.pointerId) return
      activeId = null
      heroMotion.dragging = false
      delete el.dataset.dragging
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
    }

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)

    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      heroMotion.dragging = false
    }
  }, [ref, scale, onEngage])
}
