import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Center, useGLTF } from '@react-three/drei'
import type { Group } from 'three'
import { heroMotion, prefersReducedMotion, totalSpin } from './heroState'

const MODEL_URL = '/models/maule.glb'

/**
 * The model ships ~395 units across with its pivot at a bounding-box corner.
 * `<Center>` fixes the pivot; this scale brings the longest axis to 2 world units.
 */
const SCALE = 2 / 395

/** Per-frame multiplier applied to leftover spin after release. */
const INERTIA_DECAY = 0.94

export function Aircraft() {
  const group = useRef<Group>(null)
  // Local decoder, so the page makes no third-party request for the WASM.
  const { scene } = useGLTF(MODEL_URL, '/draco/')
  const still = prefersReducedMotion()

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return

    // Yaw is user-driven only. There is no idle spin — a slow automatic turn
    // reads as drift rather than control, and it fights the drag.
    if (!heroMotion.dragging) {
      heroMotion.spin += heroMotion.spinVelocity
      // Frame-rate independent decay, so the throw feels the same at 120Hz.
      heroMotion.spinVelocity *= Math.pow(INERTIA_DECAY, delta * 60)
      if (Math.abs(heroMotion.spinVelocity) < 1e-5) heroMotion.spinVelocity = 0
    }

    // Dragged angle plus scrolled angle. Summing them means scrolling never
    // discards a rotation the visitor set by hand.
    g.rotation.y = totalSpin()

    if (still) {
      g.position.y = 0
      g.rotation.z = 0
      return
    }

    // Keeps the aircraft alive while it is sitting untouched.
    const t = state.clock.elapsedTime
    g.position.y = Math.sin(t * 0.45) * 0.018
    g.rotation.z = Math.sin(t * 0.17) * 0.012
  })

  return (
    <group ref={group} scale={SCALE}>
      <Center>
        <primitive object={scene} />
      </Center>
    </group>
  )
}

useGLTF.preload(MODEL_URL, '/draco/')
