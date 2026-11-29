import { useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CAMERA, heroMotion, isCoarsePointer, prefersReducedMotion } from './heroState'

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * Owns the camera. Reads `heroMotion` every frame and composes three inputs:
 * the resting framing, whatever GSAP is currently tweening (load reveal and
 * scroll handoff), and pointer parallax.
 */
export function Rig() {
  const camera = useThree((s) => s.camera)
  const canvasWidth = useThree((s) => s.size.width)

  useEffect(() => {
    // Touch devices have no pointer, so parallax simply does not exist there.
    // Gyroscope is deliberately not used: iOS 13+ requires a permission prompt,
    // which is not acceptable in a hero.
    if (isCoarsePointer() || prefersReducedMotion()) return

    const onMove = (e: PointerEvent) => {
      heroMotion.pointerX = (e.clientX / window.innerWidth) * 2 - 1
      heroMotion.pointerY = (e.clientY / window.innerHeight) * 2 - 1
    }
    const onLeave = () => {
      heroMotion.pointerX = 0
      heroMotion.pointerY = 0
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  useFrame((_, delta) => {
    const { azimuth, elevation, radius, target } = CAMERA
    const narrow = canvasWidth < 768
    // The phone canvas is a short band, so the aircraft has to come closer to
    // fill it. Keyed off canvas width, which matches the CSS breakpoint.
    const r = radius * heroMotion.dolly * (narrow ? 0.9 : 1)
    // The horizontal offset exists to clear the desktop headline. On a phone
    // there is no headline beside the aircraft, so it just throws the band
    // off-centre.
    const targetX = narrow ? 0 : target[0]

    const baseX = r * Math.cos(elevation) * Math.sin(azimuth)
    const baseY = r * Math.sin(elevation) + heroMotion.lift
    const baseZ = r * Math.cos(elevation) * Math.cos(azimuth)

    // Parallax is an offset on the resting position, not a replacement for it,
    // so the scroll and load tweens stay authoritative.
    const wantX = baseX + heroMotion.pointerX * 0.34
    const wantY = baseY - heroMotion.pointerY * 0.2
    const wantZ = baseZ

    // Frame-rate independent damping. 120Hz displays must not move twice as fast.
    const t = 1 - Math.pow(0.0015, delta)

    camera.position.x = lerp(camera.position.x, wantX, t)
    camera.position.y = lerp(camera.position.y, wantY, t)
    camera.position.z = lerp(camera.position.z, wantZ, t)
    camera.lookAt(targetX, target[1] + heroMotion.lift * 0.35, target[2])
  })

  return null
}
